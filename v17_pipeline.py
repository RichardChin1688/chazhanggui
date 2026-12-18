# -*- coding: utf-8 -*-
"""茶掌柜 V17：电商套图（先出两张风格小样 → 扩展整套 + 详情长图 + 封面）与 15 秒带货成片。

被 bridge_server.py 调用；所有模型密钥仍由 bridge_server 持有。
"""
import base64, json, os, re, shutil, subprocess, time
from pathlib import Path

FONT_SERIF = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
FONT_SANS = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
FFMPEG = 'ffmpeg'
FPS = 25


def _now():
    return time.strftime('%Y-%m-%d %H:%M:%S')


# ---------------- 事实边界 ----------------
def facts_of(product):
    """商品事实三态：已确认 / 待补充 / 禁止使用。所有文案与画面只允许使用 confirmed。"""
    confirmed, pending = [], []
    for key, label in (('name', '完整品名'), ('brand', '品牌'), ('category', '品类'), ('spec', '净含量/规格')):
        v = (product.get(key) or '').strip()
        (confirmed if v else pending).append((label, v) if v else label)
    for label in ('年份', '等级', '价格', '库存', '检测报告', '产地证明'):
        pending.append(label)
    forbidden = ['疾病治疗或保健功效（降三高、减肥、排毒等）', '绝对化用语（最、第一、唯一、根治等）', '未核实的年份、等级、产地、奖项、检测数据']
    return {'confirmed': confirmed, 'pending': pending, 'forbidden': forbidden}


def facts_line(product):
    f = facts_of(product)
    parts = ['%s：%s' % (k, v) for k, v in f['confirmed']]
    return '；'.join(parts)


# ---------------- 图片工具 ----------------
def pil_open(path):
    from PIL import Image
    return Image.open(str(path)).convert('RGB')


def to_square(src, out, size=1600, mode='contain'):
    """把任意比例图放进方图：contain 暖白留白 / cover 中心裁切。"""
    from PIL import Image
    im = pil_open(src)
    w, h = im.size
    canvas = Image.new('RGB', (size, size), (245, 240, 231))
    if mode == 'contain':
        scale = min(size / w, size / h)
        nw, nh = int(w * scale), int(h * scale)
        im = im.resize((nw, nh), Image.LANCZOS)
        canvas.paste(im, ((size - nw) // 2, (size - nh) // 2))


def crop_detail(src, out, size=2048):
    """商品细节：用原图真实局部裁切（不生成新材质）。"""
    from PIL import Image
    im = pil_open(src)
    w, h = im.size
    side = int(min(w, h) * 0.68)
    left = (w - side) // 2
    top = int((h - side) * 0.42)
    im.crop((left, top, left + side, top + side)).resize((size, size), Image.LANCZOS).save(out)


def cover_vertical(src, out, title, sub='', size=(1080, 1920)):
    """9:16 封面：模糊铺底 + 主体 + 文字。"""
    from PIL import Image, ImageFilter, ImageDraw, ImageFont
    W, H = size
    im = pil_open(src)
    bg = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(28))
    dark = Image.new('RGB', (W, H), (24, 18, 14))
    bg = Image.blend(bg, dark, 0.34)
    fg = im.copy()
    fg.thumbnail((int(W * 0.86), int(H * 0.62)), Image.LANCZOS)
    bg.paste(fg, ((W - fg.size[0]) // 2, int(H * 0.16)))
    d = ImageDraw.Draw(bg)
    try:
        f1 = ImageFont.truetype(FONT_SERIF, 76)
        f2 = ImageFont.truetype(FONT_SANS, 40)
    except Exception:
        f1 = f2 = ImageFont.load_default()
    y = int(H * 0.68)
    # 自动换行
    line, lines = '', []
    for ch in title:
        if d.textlength(line + ch, font=f1) > W - 140:
            lines.append(line); line = ch
        else:
            line += ch
    if line:
        lines.append(line)
    for ln in lines[:2]:
        w = d.textlength(ln, font=f1)
        d.text(((W - w) / 2, y), ln, font=f1, fill=(250, 245, 236))
        y += 92
    if sub:
        w = d.textlength(sub, font=f2)
        d.text(((W - w) / 2, y + 6), sub, font=f2, fill=(228, 214, 190))
    bg.save(out, quality=92)


def spec_card(product, out, size=2048):
    """05 规格清单：只写已确认字段；未提供的标“待补充”。"""
    from PIL import Image, ImageDraw, ImageFont
    f = facts_of(product)
    im = Image.new('RGB', (size, size), (247, 243, 235))
    d = ImageDraw.Draw(im)
    f_title = ImageFont.truetype(FONT_SERIF, 104)
    f_sub = ImageFont.truetype(FONT_SANS, 54)
    f_item = ImageFont.truetype(FONT_SANS, 62)
    f_small = ImageFont.truetype(FONT_SANS, 40)
    d.text((140, 150), '规格清单', font=f_title, fill=(58, 40, 26))
    d.text((144, 300), '只列已确认信息；未提供的项目明确标为待补充。', font=f_small, fill=(120, 100, 82))
    y = 420
    labels = {'完整品名': '品名', '品牌': '品牌', '品类': '品类', '净含量/规格': '规格'}
    for k, v in f['confirmed']:
        d.text((144, y), labels.get(k, k), font=f_small, fill=(150, 120, 88))
        d.text((360, y - 12), str(v), font=f_item, fill=(46, 32, 22))
        y += 130
    d.line((144, y + 10, size - 144, y + 10), fill=(210, 190, 160), width=3)
    y += 50
    d.text((144, y), '待补充（不写进画面与文案）', font=f_small, fill=(150, 120, 88)); y += 80
    for label in f['pending'][:4]:
        d.text((180, y), '· ' + str(label), font=f_sub, fill=(110, 96, 82)); y += 80
    d.text((144, size - 150), '未核实年份、等级、价格、库存与检测数据不在此卡展示。', font=f_small, fill=(150, 130, 110))
    im.save(out)


def detail_long(imgs, product, out, width=1080):
    """06 详情长图：首屏主视觉 → 核心事实 → 包装细节 → 使用场景 → 规格清单。"""
    from PIL import Image
    tiles = []
    for p in imgs:
        im = pil_open(p)
        w, h = im.size
        nh = int(h * width / w)
        tiles.append(im.resize((width, nh), Image.LANCZOS))
    total = sum(t.size[1] for t in tiles)
    canvas = Image.new('RGB', (width, total), (245, 240, 231))
    y = 0
    for t in tiles:
        canvas.paste(t, (0, y)); y += t.size[1]
    canvas.save(out, quality=92)


def run(cmd, timeout=600):
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)


def probe_duration(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(path)], 60)
    try:
        return float(r.stdout.strip())
    except Exception:
        return 0.0


# ---------------- 套图提示词 ----------------
STYLE_DEFS = {
    '山水留白': '低饱和暖灰与米白背景，远山轮廓若隐若现，一束柔和侧光勾出包装边缘；大量留白，克制东方，不堆茶山、烟雾与书法。',
    '都市办公': '现代办公桌面，木质或浅灰桌面、笔记本电脑与一只杯子在景深外；窗边自然光，干净通透，商品主体完整清晰。'
}
PURPOSE_PROMPTS = {
    'main': '电商搜索主图：纯暖白背景，商品正面完整居中，主体与背景拉开明度，柔和接触阴影，缩成手机小图仍能认出包装；不添加任何未核实文字、不提价格。',
    'brand': '品牌视觉图：{style}',
    'scene': '使用场景图：{style} 画面前景保留少量使用道具，人物或手部可不出现，商品不被遮挡，包装文字清晰。',
}


def img_prompt(product, kind, style=''):
    base = ('保持商品包装主体、品牌名「%s」、品名「%s」、规格「%s」与包装上全部文字清晰不变；'
            % (product.get('brand') or '', product.get('name') or '', product.get('spec') or ''))
    body = PURPOSE_PROMPTS[kind].format(style=style)
    tail = ' 仅使用该商品真实包装，不虚构内袋、配件、赠品、奖项、检测标识与价格。'
    return base + body + tail


# ---------------- 15 秒成片 ----------------
FILM_SYSTEM = (
    '你是茶行业短视频编导。写一条 15 秒竖屏带货短片的分镜脚本，严格只使用给定商品资料，不得编造年份、等级、产地、价格、库存、奖项、检测数据或功效。'
    '输出 JSON，不要解释，不要 markdown 代码块。格式：'
    '{"title":"发布标题(20字内)","caption":"发布配文(60字内，含2个话题标签，不加引号)","shots":[{"at":0,"dur":3,"visual":"画面说明","line":"口播句","caption":"屏幕字幕，12字内"}]}'
    ' 共 5 个镜头，at 依次为 0,3,6,10,13，dur 依次 3,3,4,3,2；口播句每句 10-18 个汉字，口语自然；字幕与口播重点一致。'
)


def film_script(api_call, product):
    prompt = ('商品资料（只允许使用这些）：\n' + facts_line(product) +
              '\n\n镜头建议：第1镜出门/办公场景切入；第2镜品牌与品名；第3镜品类与规格（如 5 克 × 7 袋）；第4镜使用场景；第5镜定格与行动提示（不得写虚假优惠或购买入口）。')
    d = api_call('POST', '/chat/completions',
                 {'model': 'deepseek-chat', 'messages': [{'role': 'system', 'content': FILM_SYSTEM}, {'role': 'user', 'content': prompt}],
                  'temperature': 0.5, 'max_tokens': 900}, host='deepseek')
    txt = (d.get('choices') or [{}])[0].get('message', {}).get('content', '')
    txt = re.sub(r'^```[a-z]*|```$', '', txt.strip()).strip()
    m = re.search(r'\{.*\}', txt, re.S)
    obj = json.loads(m.group(0)) if m else {}
    shots = obj.get('shots') or []
    if len(shots) < 3:
        raise RuntimeError('脚本格式异常：' + txt[:120])
    return obj


def tts_line(text, out_mp3):
    r = run(['edge-tts', '--voice', 'zh-CN-XiaoxiaoNeural', '--text', text, '--write-media', str(out_mp3)], 120)
    if r.returncode != 0 or not Path(out_mp3).exists() or Path(out_mp3).stat().st_size < 800:
        raise RuntimeError('TTS 失败：' + (r.stderr or '')[:150])
    return Path(out_mp3)


def make_still(src, out, size=(1080, 1920), zoom_fill=True):
    """给竖屏画布铺满：先模糊铺底，再按比例放主体（避免裁掉包装）。"""
    from PIL import Image, ImageFilter
    W, H = size
    im = pil_open(src)
    bg = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(24))
    dark = Image.new('RGB', (W, H), (20, 16, 12))
    bg = Image.blend(bg, dark, 0.28)
    fg = im.copy()
    fg.thumbnail((int(W * 0.92), int(H * 0.72)), Image.LANCZOS)
    bg.paste(fg, ((W - fg.size[0]) // 2, int(H * 0.14)))
    bg.save(out)
    return out


def render_segment(still, caption, out_mp4, duration, voice=None, font=FONT_SANS):
    cap_file = Path(str(out_mp4) + '.txt')
    cap_file.write_text(caption or '', encoding='utf-8')
    # 字幕：底部安全区，白字 + 半透明底，用 drawtext 的 box 参数（避开平台控件）
    vf = ("scale=1200:2134,zoompan=z='min(zoom+0.0006,1.08)':d=%d:s=1080x1920:fps=%d,"
          "drawtext=fontfile=%s:textfile='%s':fontcolor=white:fontsize=46:line_spacing=10:"
          "x=(w-text_w)/2:y=h*0.80:box=1:boxcolor=black@0.45:boxborderw=18"
          % (int(duration * FPS), FPS, font, str(cap_file).replace("'", "\\'")))
    cmd = [FFMPEG, '-y', '-loop', '1', '-i', str(still)]
    if voice:
        cmd += ['-i', str(voice)]
    cmd += ['-t', '%.2f' % duration, '-vf', vf, '-r', str(FPS)]
    if voice:
        cmd += ['-af', 'apad', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-ac', '2']
    cmd += ['-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out_mp4)]
    r = run(cmd, 300)
    if r.returncode != 0:
        raise RuntimeError('ffmpeg 合成失败：' + (r.stderr or '')[-300:])
    return out_mp4


def write_srt(shots, out):
    def ts(sec):
        h = int(sec // 3600); m = int(sec % 3600 // 60); s = int(sec % 60); ms = int(round((sec - int(sec)) * 1000))
        return '%02d:%02d:%02d,%03d' % (h, m, s, ms)
    lines = []
    t = 0.0
    for i, sh in enumerate(shots, 1):
        d = float(sh.get('dur') or 3)
        lines.append('%d\n%s --> %s\n%s\n' % (i, ts(t), ts(t + d), sh.get('caption') or sh.get('line') or ''))
        t += d
    Path(out).write_text('\n'.join(lines), encoding='utf-8')
