#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""茶掌柜 V16.1 本机桥接服务

一个进程同时提供：静态页面 + 接口。
  GET  /api/health                     版本、模型配置、能力验证状态（四种状态不混淆）
  POST /api/identify                   包装照文字识别（本地 OCR，低置信字段留给用户确认）
  POST /api/products                   新建 / 更新商品（人工修改另存版本）
  GET  /api/products?account=          按账号列商品
  POST /api/products/<id>/permissions  逐项授权（存档 / 图 / 视频 / 文案 / 发布）
  POST /api/workflow/image|video|copy  需 product_id，服务端逐项核验授权后再调用
  GET  /api/tasks?account=             任务中心
  GET  /api/tasks/<task_id>            任务详情（含结果）
  GET  /api/workflow/status/<task_id>  兼容旧前端

密钥只从环境变量读取，不下发浏览器。只监听 127.0.0.1。
"""
import base64, hashlib, json, os, re, sys, threading, time, urllib.error, urllib.request
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import v17_pipeline as pipe

APP_NAME = '茶掌柜 V17 套图与成片'
APP_VERSION = 'v17'
ROOT = Path(__file__).resolve().parent
DATA = ROOT / 'data'
UPLOADS = DATA / 'uploads'
PRODUCTS = DATA / 'products'
TASKS = DATA / 'tasks'
GEN = ROOT / 'assets' / 'generated'
STATE_FILE = DATA / 'service_state.json'
for d in (DATA, UPLOADS, PRODUCTS, TASKS, GEN):
    d.mkdir(parents=True, exist_ok=True)

API = 'https://api.minimaxi.com/v1'
KEY = os.environ.get('MINIMAX_API_KEY', '')
DEEPSEEK = os.environ.get('DEEPSEEK_API_KEY', '')
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))
LOCK = threading.RLock()
CAPS = ('image', 'video', 'copy')


def now():
    return time.strftime('%Y-%m-%d %H:%M:%S')


def rid(prefix):
    return prefix + '-' + time.strftime('%m%d%H%M%S') + '-' + hashlib.md5(str(time.time()).encode() + os.urandom(4)).hexdigest()[:4]


def read_json(path, default):
    try:
        if path.exists():
            return json.loads(path.read_text(encoding='utf-8'))
    except Exception:
        pass
    return default


def write_json(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + '.tmp')
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding='utf-8')
    tmp.replace(path)


# ---------------- 服务状态 ----------------
STATE = read_json(STATE_FILE, {c: {'last_success': '', 'last_error': '', 'last_error_at': ''} for c in CAPS})
for c in CAPS:
    STATE.setdefault(c, {'last_success': '', 'last_error': '', 'last_error_at': ''})


def mark_ok(cap):
    with LOCK:
        STATE[cap]['last_success'] = now()
        STATE[cap]['last_error'] = ''
        STATE[cap]['last_error_at'] = ''
        write_json(STATE_FILE, STATE)


def mark_err(cap, msg):
    with LOCK:
        STATE[cap]['last_error'] = str(msg)[:300]
        STATE[cap]['last_error_at'] = now()
        write_json(STATE_FILE, STATE)


def cap_state(cap):
    key = bool(KEY if cap in ('image', 'video') else DEEPSEEK)
    st = STATE.get(cap, {})
    last_ok = st.get('last_success') or ''
    last_err = st.get('last_error') or ''
    last_err_at = st.get('last_error_at') or ''
    if not key:
        state = 'unconfigured'
    elif last_err and (not last_ok or last_err_at >= last_ok):
        state = 'degraded'
    elif last_ok:
        state = 'ready'
    else:
        state = 'configured_unverified'
    return {'state': state, 'configured': key, 'reachable': True,
            'last_success': last_ok, 'last_error': last_err, 'last_error_at': last_err_at}


# ---------------- 商品档案 ----------------
PERM_KEYS = ('archive', 'image', 'video', 'copy', 'publish')
PERM_LABEL = {'archive': '存档', 'image': '用图', 'video': '图生视频', 'copy': '文案', 'publish': '对外发布'}


def clean_pid(pid):
    pid = re.sub(r'[^A-Za-z0-9_-]', '', pid or '')
    return pid[:48]


def load_product(pid):
    pid = clean_pid(pid)
    if not pid:
        return None
    return read_json(PRODUCTS / (pid + '.json'), None)


def save_product(p):
    write_json(PRODUCTS / (p['id'] + '.json'), p)
    return p


def list_products(account=''):
    out = []
    for f in sorted(PRODUCTS.glob('*.json')):
        d = read_json(f, None)
        if not d:
            continue
        if account and d.get('account') != account:
            continue
        out.append(d)
    out.sort(key=lambda x: x.get('updated_at', ''), reverse=True)
    return out


def new_product(payload):
    fields = {k: str(payload.get(k) or '').strip() for k in ('name', 'brand', 'category', 'spec', 'source_path', 'source_hash', 'note')}
    perms_in = payload.get('permissions') or {}
    perms = {k: bool(perms_in.get(k)) for k in PERM_KEYS}
    perms['archive'] = True  # 允许存为待授权草稿
    perms['publish'] = False  # 本机不做对外发布授权
    pid = clean_pid(payload.get('id') or '')
    if pid:
        old = load_product(pid)
        if old:
            return update_product(old, fields, perms, payload.get('account') or old.get('account') or '')
    else:
        seed = (payload.get('account') or '') + fields['name'] + fields['source_hash'] + str(time.time())
        pid = 'prd-' + hashlib.md5(seed.encode()).hexdigest()[:10]
    p = {'id': pid, 'account': payload.get('account') or '', 'name': fields['name'], 'brand': fields['brand'],
         'category': fields['category'], 'spec': fields['spec'], 'source_path': fields['source_path'],
         'source_hash': fields['source_hash'], 'note': fields.get('note') or '', 'permissions': perms,
         'version': 1, 'created_at': now(), 'updated_at': now(),
         'history': [{'version': 1, 'at': now(), 'by': 'user', 'fields': {k: fields[k] for k in ('name', 'brand', 'category', 'spec')},
                      'permissions': dict(perms)}]}
    save_product(p)
    return p


def update_product(old, fields, perms, account=''):
    cur = {k: old.get(k, '') for k in ('name', 'brand', 'category', 'spec')}
    newf = {k: (str(fields[k]).strip() if fields.get(k) is not None else cur[k]) for k in cur}
    changed = {k: newf[k] for k in cur if str(newf[k]) != str(cur[k])}
    ver = int(old.get('version') or 1)
    history = old.get('history') or []
    if changed:
        ver += 1
        old['version'] = ver
        history.append({'version': ver, 'at': now(), 'by': 'user_edit', 'fields': changed})
        old.update(newf)
    newperms = {k: bool(perms.get(k, old.get('permissions', {}).get(k))) for k in PERM_KEYS}
    newperms['archive'] = True
    newperms['publish'] = False
    if newperms != (old.get('permissions') or {}):
        old['permissions'] = newperms
        history.append({'version': ver, 'at': now(), 'by': 'permission_change', 'permissions': dict(newperms)})
    else:
        old['permissions'] = newperms
    old['history'] = history
    old['updated_at'] = now()
    if account:
        old['account'] = account
    save_product(old)
    return old


def set_permissions(pid, perms):
    p = load_product(pid)
    if not p:
        return None
    p['permissions'] = {k: bool(perms.get(k, p['permissions'].get(k))) for k in PERM_KEYS}
    p['permissions']['archive'] = True
    p['permissions']['publish'] = False
    p['updated_at'] = now()
    p.setdefault('history', []).append({'version': int(p.get('version') or 1), 'at': now(), 'by': 'permission_change', 'permissions': dict(p['permissions'])})
    save_product(p)
    return p


# ---------------- 任务记录 ----------------
def task_path(tid):
    tid = clean_pid(tid)
    return TASKS / (tid + '.json')


def load_task(tid):
    return read_json(task_path(tid), None)


def save_task(t):
    write_json(task_path(t['task_id']), t)
    return t


def list_tasks(account='', product_id=''):
    out = []
    for f in sorted(TASKS.glob('*.json')):
        d = read_json(f, None)
        if not d:
            continue
        if account and d.get('account') != account:
            continue
        if product_id and d.get('product_id') != product_id:
            continue
        out.append(d)
    out.sort(key=lambda x: x.get('created_at', ''), reverse=True)
    return out


def upd_task(tid, **kw):
    with LOCK:
        t = load_task(tid) or {'task_id': tid}
        t.update(kw)
        t['updated_at'] = now()
        save_task(t)
    return t


# ---------------- 接口调用 ----------------
def api_request(method, path, body=None, tries=4, timeout=90, host=None):
    last = None
    for i in range(tries):
        try:
            data = json.dumps(body).encode('utf-8') if body is not None else None
            headers = {'Content-Type': 'application/json'}
            if host == 'deepseek':
                headers['Authorization'] = 'Bearer ' + DEEPSEEK
                url = 'https://api.deepseek.com' + path
            else:
                headers['Authorization'] = 'Bearer ' + KEY
                url = API + path
            req = urllib.request.Request(url, data=data, method=method, headers=headers)
            with OPENER.open(req, timeout=timeout) as r:
                return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            detail = e.read().decode('utf-8', 'ignore')[:300]
            if e.code in (429, 500, 502, 503, 504) and i < tries - 1:
                last = RuntimeError('HTTP %s: %s' % (e.code, detail))
                time.sleep(2 * (i + 1))
                continue
            raise RuntimeError('接口返回 HTTP %s: %s' % (e.code, detail))
        except Exception as e:
            last = e
            if i < tries - 1:
                time.sleep(2 * (i + 1))
                continue
            raise RuntimeError('接口调用失败：%s' % (str(e)[:200],))
    raise RuntimeError(str(last)[:200])


def to_data_url(path):
    ext = 'png' if str(path).lower().endswith('.png') else 'jpeg'
    return 'data:image/%s;base64,%s' % (ext, base64.b64encode(Path(path).read_bytes()).decode())


def store_upload(payload):
    du = payload.get('image_data_url') or ''
    m = re.match(r'^data:([^;]+);base64,(.*)$', du, re.S)
    if not m:
        raise ValueError('没有收到图片数据')
    raw = base64.b64decode(m.group(2))
    sha = hashlib.sha256(raw).hexdigest()
    ext = 'png' if 'png' in m.group(1).lower() else 'jpg'
    dst = UPLOADS / (sha[:16] + '.' + ext)
    if not dst.exists():
        dst.write_bytes(raw)
    return {'path': dst.relative_to(ROOT).as_posix(), 'sha256': sha, 'bytes': len(raw)}


def ocr_texts(path):
    """本地 OCR；未安装或失败时返回 None（前端回退为手动补全）。"""
    try:
        from rapidocr_onnxruntime import RapidOCR
    except Exception:
        return None
    try:
        engine = RapidOCR()
        res, _ = engine(str(path))
        lines = [r[1].strip() for r in (res or []) if r and len(r) > 1 and r[1]]
        return lines
    except Exception:
        return None


def identify(payload):
    """识别品牌/品名/品类/规格：OCR 提取候选，低置信字段留空待确认；摘要只用于查重。"""
    saved = store_upload(payload)
    src = ROOT / saved['path'] if payload.get('image_data_url') else (ROOT / (payload.get('image_src') or '')).resolve()
    if payload.get('image_src') and not payload.get('image_data_url'):
        if not str(payload['image_src']).strip():
            raise ValueError('没有收到图片')
        if not src.exists():
            raise ValueError('找不到图片')
        saved = {'path': payload['image_src'], 'sha256': hashlib.sha256(src.read_bytes()).hexdigest(), 'bytes': src.stat().st_size}
    lines = ocr_texts(src)
    dup = None
    for p in list_products():
        if p.get('source_hash') == saved['sha256']:
            dup = {'id': p['id'], 'name': p.get('name', ''), 'account': p.get('account', '')}
            break
    fields = {'brand': '', 'name': '', 'category': '', 'spec': ''}
    confidence = {k: 'low' for k in fields}
    cats = ['固体饮品', '代用茶', '调味茶', '白茶', '红茶', '乌龙茶', '绿茶', '黑茶', '普洱茶', '花草茶', '外用养护礼盒', '礼盒', '喷雾']
    if lines:
        joined = '\n'.join(lines)
        # 规格：数字+单位
        m = re.search(r'([0-9]+(?:\.[0-9]+)?\s*(?:g|克|ml|毫升|kg|千克)(?:\s*[×xX*]\s*[0-9]+\s*(?:袋|罐|盒|瓶|支|包))?)', joined)
        if m:
            fields['spec'] = m.group(1).strip()
            confidence['spec'] = 'medium'
        for c in cats:
            if c in joined:
                fields['category'] = c
                confidence['category'] = 'medium'
                break
        # 名称/品牌：取最长的含中文/·的行作为候选，均标 low 待确认
        cand = [l for l in lines if len(l) >= 3 and re.search(r'[\u4e00-\u9fff]', l)]
        cand.sort(key=len, reverse=True)
        if cand:
            fields['name'] = cand[0][:30]
            if len(cand) > 1:
                fields['brand'] = cand[1][:20]
    return {'ok': True, 'method': 'ocr' if lines else 'manual',
            'fields': fields, 'confidence': confidence, 'lines': lines or [],
            'duplicate_of': dup, 'source_path': saved['path'], 'source_hash': saved['sha256'],
            'note': ('本机 OCR 只提取包装文字，低置信字段请人工确认' if lines else '本机 OCR 未安装或未识别出文字，请手动填写品牌 / 品名 / 品类 / 规格')}


IMAGE_STYLES = [
    '保持商品包装主体、品牌名、品名、规格与包装上的全部文字清晰不变；电商主图，干净暖白背景，柔和自然光，商品居中，高清摄影质感。',
    '保持商品包装主体、品牌名、品名、规格与包装上的全部文字清晰不变；电商场景图，干净茶桌与柔和窗边光，背景虚化，商品完整清晰，高清摄影质感。',
    '保持商品包装主体、品牌名、品名、规格与包装上的全部文字清晰不变；纯白背景电商白底图，商品居中，柔和接触阴影，高清摄影质感。',
    '保持商品包装主体、品牌名、品名、规格与包装上的全部文字清晰不变；礼赠场景图，克制高级的深色桌面与暖光，商品完整清晰，高清摄影质感。'
]

COPY_STYLE = {
    'moments': ('朋友圈', '120-180 字，口语化，像朋友分享；3-5 个短句分段，不堆形容词；结尾给话题标签。'),
    'xhs': ('小红书', '120-200 字，分点列出 3 个使用场景或拍摄角度，语气真诚不浮夸；结尾给话题标签。'),
    'live': ('直播话术', '分“开场 / 展示 / 讲品 / 互动”四段，口语化，每段 1-2 句，总长度 150-250 字。')
}
COPY_RULES = ('严禁疾病治疗、预防功能或保健功效表述（如降三高、降血脂、减肥、排毒、养胃、治失眠等）；'
              '严禁绝对化用语（最、第一、顶级、唯一、百分百、彻底、根治等）；'
              '严禁虚构产地、年份、山头、检测数据与获奖信息；普通食品不得宣称保健功能。')


def mm_image(src, prompt, out, aspect='1:1'):
    body = {'model': 'MiniMax-H3-Image', 'prompt': prompt, 'response_format': 'b64_json', 'n': 1,
            'aspect_ratio': aspect, 'area': '2K', 'images': [{'image_url': to_data_url(src)}]}
    d = api_request('POST', '/images/edits', body, tries=3, timeout=300)
    if d.get('base_resp', {}).get('status_code') not in (0, None):
        raise RuntimeError('图生图接口错误：' + str(d)[:250])
    items = d.get('data') or []
    if not items:
        raise RuntimeError('图生图未返回图片')
    it = items[0]
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    if it.get('b64_json'):
        out.write_bytes(base64.b64decode(it['b64_json']))
    elif it.get('url'):
        with OPENER.open(urllib.request.Request(it['url']), timeout=180) as rr:
            out.write_bytes(rr.read())
    else:
        raise RuntimeError('图生图返回格式异常')
    return out


def run_image(task):
    cap = 'image'
    try:
        tid = task['task_id']
        upd_task(tid, status='running', progress='正在读取商品源图')
        src = ROOT / task['source']
        count = int(task.get('count') or 2)
        images = []
        for i in range(count):
            upd_task(tid, progress='图生图生成中 %d/%d' % (i + 1, count))
            out = GEN / tid / ('%02d.png' % (i + 1))
            mm_image(src, IMAGE_STYLES[i % len(IMAGE_STYLES)], out)
            rel = out.relative_to(ROOT).as_posix()
            images.append({'src': rel, 'name': ['主图', '场景图', '白底图', '礼赠图'][i % 4],
                           'spec': '1:1 · 2K · 实时生成', 'note': 'MiniMax-H3-Image 输出 · 任务 ' + tid})
            upd_task(tid, result={'images': images}, progress='已完成 %d/%d' % (i + 1, count))
        mark_ok(cap)
        upd_task(tid, status='done', progress='图生图完成', result={'images': images}, model='MiniMax-H3-Image', finished_at=now())
    except Exception as e:
        mark_err(cap, str(e))
        upd_task(task['task_id'], status='error', progress='图生图失败', error=str(e)[:400], finished_at=now())


def run_video(task):
    cap = 'video'
    try:
        tid = task['task_id']
        upd_task(tid, status='running', progress='正在准备首帧')
        src = ROOT / task['source']
        duration = 6 if int(task.get('duration') or 6) <= 6 else 10
        prompt = task.get('prompt') or '商品包装保持清晰不变，自然光，镜头缓慢推近，干净桌面，无字幕，无水印'
        img = to_data_url(src)
        body = {'model': 'MiniMax-Hailuo-2.3', 'prompt': prompt, 'first_frame_image': img,
                'duration': duration, 'resolution': '1080P'}
        r = api_request('POST', '/video_generation', body, tries=2, timeout=120)
        cid = r.get('task_id')
        if not cid:
            raise RuntimeError('视频任务提交失败：' + str(r)[:250])
        upd_task(tid, cloud_task_id=cid, progress='云端生成中（任务 %s）' % cid)
        for _ in range(90):
            time.sleep(10)
            try:
                st = api_request('GET', '/query/video_generation?task_id=' + str(cid), tries=2, timeout=60)
            except Exception as e:
                upd_task(tid, progress='查询重试中：%s' % str(e)[:60])
                continue
            status = st.get('status')
            upd_task(tid, progress='云端状态：%s' % status)
            if status in ('Success', 'Fail', 'Failed'):
                if status != 'Success':
                    raise RuntimeError('视频生成失败：' + str(st)[:250])
                f = api_request('GET', '/files/retrieve?file_id=' + str(st.get('file_id')), tries=2)
                url = (f.get('file') or {}).get('download_url')
                if not url:
                    raise RuntimeError('未取到视频下载地址')
                out = GEN / tid / 'video_1.mp4'
                out.parent.mkdir(parents=True, exist_ok=True)
                with OPENER.open(urllib.request.Request(url), timeout=300) as rr:
                    out.write_bytes(rr.read())
                rel = out.relative_to(ROOT).as_posix()
                mark_ok(cap)
                upd_task(tid, status='done', progress='图生视频完成', model='MiniMax-Hailuo-2.3',
                         result={'video': {'src': rel, 'name': '图生视频 · %d 秒' % duration,
                                            'note': 'MiniMax-Hailuo-2.3 输出 · 任务 ' + tid}}, finished_at=now())
                return
        raise RuntimeError('视频生成超时（15 分钟未完成）')
    except Exception as e:
        mark_err(cap, str(e))
        upd_task(task['task_id'], status='error', progress='图生视频失败', error=str(e)[:400], finished_at=now())


def deepseek_copy(payload, product):
    cap = 'copy'
    if not DEEPSEEK:
        mark_err(cap, 'DEEPSEEK_API_KEY 未配置')
        raise RuntimeError('服务端未配置 DEEPSEEK_API_KEY')
    ch = payload.get('channel') or 'moments'
    label, spec = COPY_STYLE.get(ch, COPY_STYLE['moments'])
    lines = ['你是茶行业电商文案助手。为下面这一款商品写' + label + '文案。', '',
             '商品资料（只允许使用这些信息，不得杜撰）：',
             '- 商品名称：' + (product.get('name') or ''),
             '- 品牌：' + (product.get('brand') or '未提供'),
             '- 品类：' + (product.get('category') or '未提供'),
             '- 规格：' + (product.get('spec') or '未提供'), '',
             '写作要求：', '- ' + spec, '- 只写可核对的商品信息与使用场景，不承诺功效。', '- ' + COPY_RULES, '',
             '只输出文案正文本身，不要标题、不要解释、不要引号。']
    body = {'model': 'deepseek-chat', 'messages': [{'role': 'user', 'content': '\n'.join(lines)}],
            'temperature': 0.6, 'max_tokens': 700}
    d = api_request('POST', '/chat/completions', body, tries=3, timeout=90, host='deepseek')
    text = (d.get('choices') or [{}])[0].get('message', {}).get('content', '').strip()
    if not text:
        raise RuntimeError('文案模型返回为空')
    mark_ok(cap)
    return text


# ---------------- HTTP ----------------


# ---------------- V17：电商套图 / 15 秒成片 ----------------
def _cap(name):
    return cap_state(name)['state']


def _task_dirs(tid):
    d = GEN / tid
    d.mkdir(parents=True, exist_ok=True)
    return d


def run_suite_samples(task):
    """第一步：只出两张差异明显的风格小样，等用户选。"""
    tid = task['task_id']
    try:
        prod = load_product(task['product_id']) or {}
        src = ROOT / task['source']
        d = _task_dirs(tid)
        upd_task(tid, status='running', progress='正在生成两张风格小样（1/2）')
        samples = []
        for i, (style, desc) in enumerate(pipe.STYLE_DEFS.items()):
            out = d / ('sample_%d.png' % (i + 1))
            upd_task(tid, progress='风格小样 %d/2 · %s' % (i + 1, style))
            mm_image(src, pipe.img_prompt(prod, 'brand', desc), out)
            samples.append({'style': style, 'src': out.relative_to(ROOT).as_posix(),
                            'name': '风格小样 · ' + style, 'spec': '1:1 · 2048 · AI 生成',
                            'note': '风格小样：选定后再扩展整套'})
        upd_task(tid, status='awaiting_style', progress='两张风格小样已就绪，请选择一种扩展整套',
                 result={'stage': 'samples', 'samples': samples},
                 steps=[{'key': 'samples', 'label': '两张风格小样', 'status': 'done'}],
                 model='MiniMax-H3-Image')
    except Exception as e:
        mark_err('image', str(e))
        upd_task(tid, status='error', progress='风格小样失败', error=str(e)[:400], finished_at=now())


def run_suite_extend(task, style):
    """第二步：按选定风格补齐 5 张独立图 + 详情长图 + 短视频封面。"""
    tid = task['task_id']
    try:
        prod = load_product(task['product_id']) or {}
        src = ROOT / task['source']
        d = _task_dirs(tid)
        samples = (task.get('result') or {}).get('samples') or []
        chosen = next((x for x in samples if x.get('style') == style), None) or (samples[0] if samples else None)
        if not chosen:
            raise RuntimeError('找不到风格小样，请重新开始套图')
        style_desc = pipe.STYLE_DEFS.get(style, pipe.STYLE_DEFS['山水留白'])
        steps = [{'key': 'samples', 'label': '两张风格小样', 'status': 'done'}]
        images = []

        upd_task(tid, status='running', progress='正在出 01 搜索主图', steps=steps)
        p1 = d / '01_main.png'
        mm_image(src, pipe.img_prompt(prod, 'main'), p1)
        images.append({'key': 'main', 'purpose': '01 搜索主图', 'src': p1.relative_to(ROOT).as_posix(),
                       'name': '01 搜索主图', 'spec': '1:1 · 2048 · AI 生成', 'note': '暖白背景，主体完整；缩略图可辨认'})

        images.append({'key': 'brand', 'purpose': '02 品牌视觉', 'src': chosen['src'], 'name': '02 品牌视觉 · ' + style,
                       'spec': '1:1 · 2048 · AI 生成', 'note': '沿用选定风格小样'})
        steps.append({'key': 'main_brand', 'label': '01 主图 + 02 品牌视觉', 'status': 'done'})

        upd_task(tid, progress='正在裁切 03 商品细节（原图局部）', images=images, steps=steps)
        p3 = d / '03_detail.png'
        pipe.crop_detail(src, p3)
        images.append({'key': 'detail', 'purpose': '03 商品细节', 'src': p3.relative_to(ROOT).as_posix(),
                       'name': '03 商品细节', 'spec': '1:1 · 2048 · 原图局部裁切', 'note': '真实原图局部，不生成新材质'})

        upd_task(tid, progress='正在出 04 使用场景图', images=images, steps=steps)
        p4 = d / '04_scene.png'
        mm_image(src, pipe.img_prompt(prod, 'scene', style_desc), p4)
        images.append({'key': 'scene', 'purpose': '04 使用场景', 'src': p4.relative_to(ROOT).as_posix(),
                       'name': '04 使用场景', 'spec': '1:1 · 2048 · AI 生成', 'note': style})

        upd_task(tid, progress='正在排版 05 规格清单', images=images, steps=steps)
        p5 = d / '05_spec.png'
        pipe.spec_card(prod, p5)
        images.append({'key': 'spec', 'purpose': '05 规格清单', 'src': p5.relative_to(ROOT).as_posix(),
                       'name': '05 规格清单', 'spec': '1:1 · 2048 · 排版合成', 'note': '只列已确认字段，未提供项标待补充'})
        steps.append({'key': 'detail_scene_spec', 'label': '03 细节 + 04 场景 + 05 规格清单', 'status': 'done'})

        upd_task(tid, progress='正在合成 06 详情长图', images=images, steps=steps)
        p6 = d / '06_detail_long.jpg'
        pipe.detail_long([p1, chosen['src'], p3, p4, p5], prod, p6)
        long_img = {'src': p6.relative_to(ROOT).as_posix(), 'name': '06 详情长图',
                    'spec': '宽 1080 · 可拆分（5 张独立图同目录）', 'note': '首屏主视觉→品牌→细节→场景→规格'}

        upd_task(tid, progress='正在生成 07 短视频封面', steps=steps)
        p7 = d / '07_cover.png'
        pipe.cover_vertical(p1, p7, prod.get('name') or '商品', sub=(' '.join(str(v) for _, v in pipe.facts_of(prod)['confirmed'] if _ in ('品类', '净含量/规格'))))
        cover = {'src': p7.relative_to(ROOT).as_posix(), 'name': '07 短视频封面', 'spec': '9:16 · 1080×1920 · 排版合成', 'note': '可直接用作短视频封面'}
        steps.append({'key': 'long_cover', 'label': '06 详情长图 + 07 封面', 'status': 'done'})

        mark_ok('image')
        upd_task(tid, status='done', progress='电商套图完成', images=images, long_image=long_img, cover=cover,
                 result={'stage': 'complete', 'style': style, 'images': images, 'long_image': long_img, 'cover': cover},
                 steps=steps, model='MiniMax-H3-Image + 本机排版', finished_at=now())
    except Exception as e:
        mark_err('image', str(e))
        upd_task(tid, status='error', progress='套图扩展失败', error=str(e)[:400], finished_at=now())


def run_film(task):
    tid = task['task_id']
    steps = []
    try:
        prod = load_product(task['product_id']) or {}
        d = _task_dirs(tid)
        steps.append({'key': 'script', 'label': '脚本与分镜', 'status': 'running'})
        upd_task(tid, status='running', progress='正在写 15 秒脚本与分镜', steps=steps)
        script = pipe.film_script(api_request, prod)
        (d / 'script.json').write_text(json.dumps(script, ensure_ascii=False, indent=2), encoding='utf-8')
        shots = script.get('shots')[:5]
        steps[-1]['status'] = 'done'

        # 画面首帧：优先用传入图（套图或已有素材），不足用源图
        srcs = []
        for s in (task.get('images') or []):
            p = (ROOT / s).resolve()
            if ROOT in p.parents and p.exists():
                srcs.append(p)
        if not srcs:
            srcs = [ROOT / task['source']]
        stills = []
        for i, sh in enumerate(shots):
            still = d / ('still_%d.png' % (i + 1))
            pipe.make_still(srcs[min(i, len(srcs) - 1)], still)
            stills.append(still)

        # 口播：edge-tts，每句单独合成
        steps.append({'key': 'tts', 'label': '中文口播', 'status': 'running'})
        voices, tts_ok = [], True
        for i, sh in enumerate(shots):
            line = (sh.get('line') or '').strip()
            try:
                if not line:
                    raise RuntimeError('空口播')
                voices.append(pipe.tts_line(line, d / ('voice_%d.mp3' % (i + 1))))
            except Exception as e:
                tts_ok = False
                voices.append(None)
                steps.append({'key': 'tts_' + str(i + 1), 'label': '口播第 %d 句失败：%s' % (i + 1, str(e)[:60]), 'status': 'error'})
        steps[-1]['status'] = 'done' if tts_ok else 'skipped'
        if not tts_ok:
            steps[-1]['label'] = '中文口播（未成功，成片为字幕版）'

        steps.append({'key': 'compose', 'label': '镜头与字幕合成', 'status': 'running'})
        upd_task(tid, progress='正在合成 5 个镜头（字幕 + 口播）', steps=steps)
        segs = []
        for i, sh in enumerate(shots):
            dur = float(sh.get('dur') or 3)
            if voices[i]:
                vdur = pipe.probe_duration(voices[i])
                dur = max(dur, min(6.0, vdur + 0.4))
            seg = d / ('seg_%d.mp4' % (i + 1))
            pipe.render_segment(stills[i], sh.get('caption') or '', seg, dur, voices[i])
            segs.append(seg)
        lst = d / 'concat.txt'
        lst.write_text(chr(10).join("file '%s'" % p.name for p in segs), encoding='utf-8')
        film = d / 'film_15s.mp4'
        r = pipe.run([pipe.FFMPEG, '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', '-movflags', '+faststart', str(film)], 300)
        if r.returncode != 0:
            raise RuntimeError('成片拼接失败：' + (r.stderr or '')[-250:])
        steps[-1]['status'] = 'done'

        steps.append({'key': 'cover', 'label': '封面与字幕文件', 'status': 'running'})
        upd_task(tid, progress='正在生成封面、字幕与发布文案', steps=steps)
        cover = d / 'cover.png'
        pipe.cover_vertical(stills[0], cover, script.get('title') or prod.get('name') or '商品', sub=prod.get('spec') or '')
        srt = d / 'subtitles.srt'
        pipe.write_srt([dict(sh, dur=(float(sh.get('dur')))) if sh.get('dur') else sh for sh in shots], srt)
        budget = []
        for sh in shots:
            if sh.get('dur'):
                budget.append(sh)
        # 用实际段落时长重写 SRT 时间轴
        times, t = [], 0.0
        for seg in segs:
            dur = pipe.probe_duration(seg); times.append((t, t + dur)); t += dur
        def _ts(x):
            h = int(x // 3600); m = int(x % 3600 // 60); s = int(x % 60); ms = int(round((x - int(x)) * 1000))
            return '%02d:%02d:%02d,%03d' % (h, m, s, ms)
        NL=chr(10)
        lines=[]
        for i,(a,b) in enumerate(times):
            cap=(shots[i].get('caption') or shots[i].get('line') or '')
            lines.append(str(i+1)+NL+_ts(a)+' --> '+_ts(b)+NL+cap+NL)
        srt.write_text(NL.join(lines), encoding='utf-8')
        publish = d / 'publish.txt'
        NL=chr(10)
        pub_lines=['标题：'+(script.get('title') or ''), '', '配文：'+(script.get('caption') or ''), '',
                   '素材：本商品源图与已生成素材',
                   '商品：'+(prod.get('name') or '')+'（v'+str(task.get('product_version') or 1)+'）',
                   '说明：口播为 AI 合成语音；未添加第三方配乐；字幕与包装文字需人工复核后发布。']
        publish.write_text(NL.join(pub_lines), encoding='utf-8')
        steps[-1]['status'] = 'done'
        mark_ok('video')
        upd_task(tid, status='done', progress='15 秒带货成片完成', steps=steps, model='DeepSeek + edge-tts + ffmpeg',
                 result={'video': {'src': film.relative_to(ROOT).as_posix(), 'name': '15 秒带货成片', 'spec': '1080×1920 · H.264 · 约 15 秒', 'note': ('口播：中文合成语音；无配乐' if tts_ok else '字幕版（无口播）')},
                         'cover': {'src': cover.relative_to(ROOT).as_posix(), 'name': '成片封面', 'spec': '1080×1920'},
                         'srt': {'src': srt.relative_to(ROOT).as_posix(), 'name': '字幕文件'},
                         'publish': {'src': publish.relative_to(ROOT).as_posix(), 'name': '发布标题与配文'},
                         'script': script},
                 finished_at=now())
    except Exception as e:
        mark_err('video', str(e))
        upd_task(tid, status='error', progress='成片失败', error=str(e)[:400], steps=steps, finished_at=now())


class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def __init__(self, *args, **kw):
        super().__init__(*args, directory=str(ROOT), **kw)

    def log_message(self, fmt, *args):
        sys.stderr.write('[v16 %s] %s\n' % (now(), fmt % args))

    def _json(self, obj, code=200):
        data = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def _body(self):
        n = int(self.headers.get('Content-Length') or 0)
        raw = self.rfile.read(n).decode('utf-8') if n else '{}'
        try:
            return json.loads(raw or '{}')
        except Exception:
            raise ValueError('请求体不是合法 JSON')

    # ---- GET ----
    def do_GET(self):
        path, _, query = self.path.partition('?')
        qs = {}
        for kv in query.split('&'):
            if '=' in kv:
                k, v = kv.split('=', 1)
                qs[k] = urllib.request.unquote(v)
        if path == '/api/health':
            return self._json({'ok': True, 'app': APP_NAME, 'version': APP_VERSION,
                               'configured': {'minimax': bool(KEY), 'deepseek': bool(DEEPSEEK)},
                               'capabilities': {c: cap_state(c) for c in CAPS},
                               'root': str(ROOT), 'time': now()})
        if path == '/api/products':
            return self._json({'ok': True, 'products': list_products(qs.get('account', ''))})
        m = re.match(r'^/api/products/([\w-]+)$', path)
        if m:
            p = load_product(m.group(1))
            return self._json({'ok': bool(p), 'product': p}, 200 if p else 404)
        if path in ('/api/tasks',):
            return self._json({'ok': True, 'tasks': list_tasks(qs.get('account', ''), qs.get('product_id', ''))})
        m = re.match(r'^/api/tasks/([\w-]+)$', path)
        if m:
            t = load_task(m.group(1))
            return self._json({'ok': bool(t), 'task': t}, 200 if t else 404)
        m = re.match(r'^/api/workflow/status/([\w-]+)$', path)
        if m:
            t = load_task(m.group(1))
            return self._json(t or {'status': 'error', 'error': '任务不存在'}, 200 if t else 404)
        return super().do_GET()

    # ---- POST ----
    def do_POST(self):
        path, _, _ = self.path.partition('?')
        try:
            body = self._body()
            if path == '/api/tea':
                q=str(body.get('question') or '').strip()
                if not q or len(q)>1200 or not DEEPSEEK:
                    return self._json({'ok':False,'error':'请检查问题长度及服务配置'},400)
                msg=[{'role':'system','content':'你是茶掌柜茶养先生，只回答饮茶与冲泡科普，直接回答用户当前问题，150字以内。不要诊断、开方或承诺疗效，不推荐茶代替治疗，不虚构文献或医学结论。涉及疾病或用药提醒咨询医生或药师。纯文本。'}, {'role':'user','content':q}]
                r=api_request('POST','/chat/completions',{'model':'deepseek-chat','messages':msg,'max_tokens':480},tries=1,timeout=70,host='deepseek')
                answer=r['choices'][0]['message']['content'].strip()
                return self._json({'ok':bool(answer),'text':answer})
            if path == '/api/upload':
                info = store_upload(body)
                return self._json({'ok': True, **info})
            if path == '/api/identify':
                return self._json(identify(body))
            if path == '/api/products':
                if not (body.get('name') or '').strip():
                    return self._json({'ok': False, 'error': '缺少完整品名'}, 400)
                p = new_product(body)
                return self._json({'ok': True, 'product': p})
            m = re.match(r'^/api/products/([\w-]+)/permissions$', path)
            if m:
                p = set_permissions(m.group(1), body.get('permissions') or {})
                if not p:
                    return self._json({'ok': False, 'error': '商品不存在'}, 404)
                return self._json({'ok': True, 'product': p})
            if path == '/api/workflow/suite':
                return self._suite(body)
            if path == '/api/workflow/suite/continue':
                return self._suite_continue(body)
            if path == '/api/workflow/film':
                return self._film(body)
            if path in ('/api/workflow/image', '/api/workflow/video', '/api/workflow/copy'):
                kind = path.rsplit('/', 1)[-1]
                return self._workflow(kind, body)
            return self._json({'ok': False, 'error': 'not found'}, 404)
        except Exception as e:
            return self._json({'ok': False, 'error': str(e)[:400]}, 500)


    # ---- V17：套图 / 成片 ----
    def _check_product(self, body, need):
        pid = clean_pid(body.get('product_id') or '')
        account = body.get('account') or ''
        if not pid:
            return None, {'ok': False, 'error': '缺少商品编号，不能提交', 'code': 'PRODUCT_REQUIRED'}, 400
        product = load_product(pid)
        if not product:
            return None, {'ok': False, 'error': '商品档案不存在，请先确认商品', 'code': 'PRODUCT_NOT_FOUND'}, 404
        if account and product.get('account') and product.get('account') != account:
            return None, {'ok': False, 'error': '该商品不属于当前账号', 'code': 'ACCOUNT_MISMATCH'}, 403
        perms = product.get('permissions') or {}
        if not perms.get(need):
            return None, {'ok': False, 'code': 'PERMISSION_DENIED',
                          'error': '该商品尚未授予「%s」许可，不能生成；请先补充授权或存为草稿' % PERM_LABEL.get(need, need),
                          'permission': need}, 403
        return product, None, 200

    def _source_of(self, product, body):
        src = body.get('image_src') or product.get('source_path') or ''
        if not src:
            return None, None
        sp = (ROOT / src).resolve()
        if ROOT not in sp.parents or not sp.exists():
            return None, None
        return sp, sp.relative_to(ROOT).as_posix()

    def _suite(self, body):
        product, err, code = self._check_product(body, 'image')
        if err:
            return self._json(err, code)
        if cap_state('image')['state'] in ('unconfigured', 'degraded'):
            return self._json({'ok': False, 'code': 'MODEL_UNAVAILABLE', 'error': '图生图模型当前不可用：' + (cap_state('image').get('last_error') or '未配置')}, 503)
        sp, src_rel = self._source_of(product, body)
        if not sp:
            return self._json({'ok': False, 'error': '缺少源图，请先上传包装照'}, 400)
        account = body.get('account') or ''
        for t in list_tasks(account):
            if t.get('product_id') == product['id'] and t.get('kind') == 'suite' and t.get('status') in ('queued', 'running', 'awaiting_style'):
                return self._json({'ok': True, 'task_id': t['task_id'], 'reused': True, 'task': t,
                                   'note': '该商品已有进行中的套图任务，未重复提交计费'})
        tid = rid('tsk')
        task = {'task_id': tid, 'account': account, 'product_id': product['id'], 'product_version': product.get('version', 1),
                'product_name': product.get('name', ''), 'kind': 'suite', 'status': 'queued', 'progress': '任务已创建',
                'purpose': body.get('purpose') or '电商主图', 'created_at': now(), 'updated_at': now(),
                'source': src_rel, 'source_hash': product.get('source_hash', ''),
                'steps': [{'key': 'samples', 'label': '两张风格小样', 'status': 'queued'}],
                'cost': {'billable': True, 'note': '按服务商实际计费，本记录只留任务号'}}
        save_task(task)
        threading.Thread(target=run_suite_samples, args=(task,), daemon=True).start()
        return self._json({'ok': True, 'task_id': tid, 'status': 'queued', 'task': task})

    def _suite_continue(self, body):
        tid = clean_pid(body.get('task_id') or '')
        task = load_task(tid)
        if not task or task.get('kind') != 'suite':
            return self._json({'ok': False, 'error': '套图任务不存在'}, 404)
        if task.get('status') != 'awaiting_style':
            return self._json({'ok': False, 'error': '当前任务不在等待选风格状态（状态：%s）' % task.get('status')}, 409)
        style = body.get('style') or ''
        if style not in pipe.STYLE_DEFS:
            return self._json({'ok': False, 'error': '请选择风格：' + ' / '.join(list(pipe.STYLE_DEFS.keys()))}, 400)
        upd_task(tid, status='running', progress='已选风格「%s」，开始扩展整套' % style, chosen_style=style)
        t2 = load_task(tid)
        threading.Thread(target=run_suite_extend, args=(t2, style), daemon=True).start()
        return self._json({'ok': True, 'task_id': tid, 'style': style, 'status': 'running'})

    def _film(self, body):
        product, err, code = self._check_product(body, 'video')
        if err:
            return self._json(err, code)
        if cap_state('video')['state'] in ('unconfigured', 'degraded'):
            return self._json({'ok': False, 'code': 'MODEL_UNAVAILABLE', 'error': '成片所需模型当前不可用：' + (cap_state('video').get('last_error') or '未配置')}, 503)
        sp, src_rel = self._source_of(product, body)
        if not sp:
            return self._json({'ok': False, 'error': '缺少源图或商品图，请先上传包装照'}, 400)
        account = body.get('account') or ''
        for t in list_tasks(account):
            if t.get('product_id') == product['id'] and t.get('kind') == 'film' and t.get('status') in ('queued', 'running'):
                return self._json({'ok': True, 'task_id': t['task_id'], 'reused': True, 'task': t,
                                   'note': '该商品已有进行中的成片任务，未重复提交计费'})
        imgs = []
        for x in (body.get('images') or [])[:5]:
            p = (ROOT / str(x)).resolve()
            if ROOT in p.parents and p.exists():
                imgs.append(p.relative_to(ROOT).as_posix())
        tid = rid('tsk')
        task = {'task_id': tid, 'account': account, 'product_id': product['id'], 'product_version': product.get('version', 1),
                'product_name': product.get('name', ''), 'kind': 'film', 'status': 'queued', 'progress': '任务已创建',
                'created_at': now(), 'updated_at': now(), 'source': src_rel, 'images': imgs,
                'steps': [{'key': 'script', 'label': '脚本与分镜', 'status': 'queued'}],
                'cost': {'billable': True, 'note': '按服务商实际计费，本记录只留任务号'}}
        save_task(task)
        threading.Thread(target=run_film, args=(task,), daemon=True).start()
        return self._json({'ok': True, 'task_id': tid, 'status': 'queued', 'task': task})

    def _workflow(self, kind, body):
        pid = clean_pid(body.get('product_id') or '')
        account = body.get('account') or ''
        if not pid:
            return self._json({'ok': False, 'error': '缺少商品编号，不能提交', 'code': 'PRODUCT_REQUIRED'}, 400)
        product = load_product(pid)
        if not product:
            return self._json({'ok': False, 'error': '商品档案不存在，请先确认商品', 'code': 'PRODUCT_NOT_FOUND'}, 404)
        if account and product.get('account') and product.get('account') != account:
            return self._json({'ok': False, 'error': '该商品不属于当前账号', 'code': 'ACCOUNT_MISMATCH'}, 403)
        perms = product.get('permissions') or {}
        cap = 'copy' if kind == 'copy' else kind
        need = 'copy' if kind == 'copy' else ('video' if kind == 'video' else 'image')
        if not perms.get(need):
            return self._json({'ok': False, 'code': 'PERMISSION_DENIED',
                               'error': '该商品尚未授予「%s」许可，不能生成；请先补充授权或存为草稿' % PERM_LABEL.get(need, need),
                               'permission': need}, 403)
        if cap_state(cap)['state'] == 'unconfigured':
            return self._json({'ok': False, 'code': 'MODEL_NOT_CONFIGURED',
                               'error': ('服务端未配置 MINIMAX_API_KEY' if cap != 'copy' else '服务端未配置 DEEPSEEK_API_KEY')}, 503)
        src = ''
        if kind == 'video':
            src = body.get('image_src') or product.get('source_path') or ''
        elif kind == 'image':
            src = body.get('image_src') or product.get('source_path') or ''
        if kind in ('image', 'video'):
            if not src:
                return self._json({'ok': False, 'error': '缺少源图，请先上传包装照'}, 400)
            sp = (ROOT / src).resolve()
            if ROOT not in sp.parents or not sp.exists():
                return self._json({'ok': False, 'error': '源图不存在：' + str(src)[:80]}, 400)
            src_rel = sp.relative_to(ROOT).as_posix()
        else:
            src_rel = ''
        # 重复提交保护：同账号同商品同类型已有进行中的任务，直接返回原任务
        if kind != 'copy':
            for t in list_tasks(account):
                if t.get('product_id') == pid and t.get('kind') == kind and t.get('status') in ('queued', 'running'):
                    return self._json({'ok': True, 'task_id': t['task_id'], 'reused': True,
                                       'task': t, 'note': '该商品已有进行中的同类型任务，未重复提交计费'})
        tid = rid('tsk')
        task = {'task_id': tid, 'account': account, 'product_id': pid, 'product_version': product.get('version', 1),
                'product_name': product.get('name', ''), 'kind': kind, 'status': 'queued', 'progress': '任务已创建',
                'created_at': now(), 'updated_at': now(),
                'source': src_rel, 'source_hash': product.get('source_hash', ''),
                'cost': {'billable': True, 'note': '按服务商实际计费，本记录只留任务号，不含账单金额'}}
        if kind == 'copy':
            task['channel'] = body.get('channel') or 'moments'
            task['status'] = 'running'
            save_task(task)
            try:
                text = deepseek_copy(body, product)
                upd_task(tid, status='done', progress='文案完成', result={'text': text}, model='deepseek-chat', finished_at=now())
                return self._json({'ok': True, 'task_id': tid, 'text': text, 'task': load_task(tid)})
            except Exception as e:
                upd_task(tid, status='error', progress='文案失败', error=str(e)[:300], finished_at=now())
                return self._json({'ok': False, 'error': str(e)[:300], 'task_id': tid}, 502)
        if kind == 'image':
            task['count'] = max(1, min(4, int(body.get('count') or 2)))
            save_task(task)
            threading.Thread(target=run_image, args=(task,), daemon=True).start()
            return self._json({'ok': True, 'task_id': tid, 'status': 'queued', 'task': task})
        if kind == 'video':
            task['duration'] = 6 if int(body.get('duration') or 6) <= 6 else 10
            task['prompt'] = body.get('prompt') or ''
            save_task(task)
            threading.Thread(target=run_video, args=(task,), daemon=True).start()
            return self._json({'ok': True, 'task_id': tid, 'status': 'queued', 'task': task})
        return self._json({'ok': False, 'error': '未知任务类型'}, 400)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8790
    print('%s on http://127.0.0.1:%d  minimax=%s deepseek=%s  root=%s' % (APP_NAME, port, bool(KEY), bool(DEEPSEEK), ROOT), flush=True)
    srv = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    srv.daemon_threads = True
    srv.serve_forever()
