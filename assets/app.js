(function(){
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  const AGENTS = {
    chief:{name:'大掌柜',role:'统筹调度 · 一句话办事',img:'assets/r1.jpg'},
    painter:{name:'丹青画师',role:'电商生图 · 商品海报',img:'assets/r0.jpg'},
    director:{name:'茶影导演',role:'图生视频 · 带货视频',img:'assets/r8.jpg'},
    writer:{name:'文案先生',role:'朋友圈 · 小红书 · 直播话术',img:'assets/r7.jpg'},
    strategist:{name:'生意军师',role:'获客 · 成交 · 营销活动',img:'assets/r9.jpg'},
    tea:{name:'茶养先生',role:'茶养问答 · 节气茶会',img:'assets/r2.jpg'},
    guard:{name:'把关掌柜',role:'宣传审核 · 专业口径',img:'assets/r3.jpg'}
  };
  const DEFAULT_STEP={chief:'plan',painter:'image',director:'video',writer:'moments',strategist:'sell',tea:'meeting',guard:'audit'};
  const IMAGES=[
    {src:'assets/work-1.jpg',name:'山间晨光',spec:'1:1 · 1080×1080',note:'电商商品主图'},
    {src:'assets/work-2.jpg',name:'冬日茶礼',spec:'1:1 · 1080×1080',note:'朋友圈 / 电商'},
    {src:'assets/work-3.jpg',name:'新春海报',spec:'3:4 · 1080×1440',note:'门店 / 朋友圈海报'},
    {src:'assets/work-4.jpg',name:'山间方图',spec:'1:1 · 1080×1080',note:'小红书 / 方图'}
  ];
  const PRODUCTS={
    cloud:{id:'cloud',name:'云岫 · 福鼎白茶',brand:'云岫茶业',category:'茶叶',spec:'2024 一级 · 100g',img:'assets/work-1.jpg',price:'¥198',priceNum:198,commission:'18%',stock:'60 罐',license:['image','video','copy'],authorized:'已授权（图/视频/文案）',status:'已授权',videoAsset:'assets/clip-vertical.mp4'},
    rock:{id:'rock',name:'武夷岩韵 · 肉桂',brand:'武夷岩韵茶业',category:'茶叶',spec:'2024 春茶 · 100g',img:'',price:'¥268',priceNum:268,commission:'15%',stock:'38 罐',license:['image','copy'],authorized:'仅图 / 文案（视频未授权）',status:'部分授权',videoAsset:''},
    gift:{id:'gift',name:'冬日茶礼 · 双罐礼盒',brand:'云岫茶业',category:'茶叶礼盒',spec:'节庆限定 · 双罐装',img:'',price:'¥298',priceNum:298,commission:'20%',stock:'24 盒',license:['image','video','copy'],authorized:'已授权（图/视频/文案）',status:'已授权',videoAsset:''},
    yancha:{id:'yancha',name:'武夷岩茶 · 肉桂',brand:'—',spec:'2025 春茶 · 包装照待上传',img:'',price:'待核',priceNum:null,commission:'待核',stock:'—',license:[],authorized:'待补包装照',status:'待补资料',videoAsset:''},
    puer:{id:'puer',name:'神农元申 · 普洱茶茶多酚',brand:'神农元申',category:'固体饮品',spec:'固体饮品 · 35 克（5 克 × 7 袋）',img:'assets/real/puer/source.jpg',price:'待核实',priceNum:null,commission:'待核实',stock:'待核实',license:['image','video','copy'],authorized:'本机工作流产物 · 授权待核实',status:'已确认（工作流产物）',videoAsset:'assets/real/puer/video_1.mp4',videos:[{src:'assets/real/puer/video_1.mp4',name:'成片 1 · 餐后解腻',note:'真实视频工作流输出 final_1.mp4'},{src:'assets/real/puer/video_2.mp4',name:'成片 2 · 出差随身',note:'真实视频工作流输出 final_2.mp4'}],sourceHash:'e9296f68b57218464826fbebd560770d16d1e8aa88c70073be3a9691146690fb',workflowRun:'ecom-image-studio / ecom-video-studio · 2026-12-17'},
    unknown:{id:'unknown',name:'未知茶品（未建档）',brand:'—',spec:'暂无茶品档案',img:'',price:'待核',priceNum:null,commission:'待核',stock:'—',license:[],authorized:'未建档',status:'待建档',videoAsset:''}
  };
  const PRODUCT_IMAGES={
    cloud:IMAGES,
    rock:[],
    gift:[],
    yancha:[],unknown:[]
  };
  const PUER_IMAGES=[
    {src:'assets/real/puer/01_主图_黑金茶席.png',name:'主图 · 黑金茶席',spec:'套图 01',note:'工作流输出 · 主图'},
    {src:'assets/real/puer/02_主图_品牌主视觉.png',name:'主图 · 品牌主视觉',spec:'套图 02',note:'工作流输出 · 主图'},
    {src:'assets/real/puer/03_主图_专利与菌株.png',name:'主图 · 专利与菌株',spec:'套图 03',note:'工作流输出 · 主图'},
    {src:'assets/real/puer/04_白底图_正面.png',name:'白底图 · 正面',spec:'套图 04',note:'工作流输出 · 白底'},
    {src:'assets/real/puer/05_详情_包装信息.png',name:'详情 · 包装信息',spec:'套图 05',note:'工作流输出 · 详情'},
    {src:'assets/real/puer/06_详情_产品概念.png',name:'详情 · 产品概念',spec:'套图 06',note:'工作流输出 · 详情'},
    {src:'assets/real/puer/07_场景_办公室.png',name:'场景 · 办公室',spec:'套图 07',note:'工作流输出 · 场景'},
    {src:'assets/real/puer/08_场景_居家茶席.png',name:'场景 · 居家茶席',spec:'套图 08',note:'工作流输出 · 场景'},
    {src:'assets/real/puer/09_场景人物_办公室.png',name:'场景人物 · 办公室',spec:'套图 09',note:'工作流输出 · 人物场景'},
    {src:'assets/real/puer/10_场景人物_居家茶席.png',name:'场景人物 · 居家茶席',spec:'套图 10',note:'工作流输出 · 人物场景'},
    {src:'assets/real/puer/11_细节_包装工艺.png',name:'细节 · 包装工艺',spec:'套图 11',note:'工作流输出 · 细节'},
    {src:'assets/real/puer/12_信息海报_配置清单.png',name:'信息海报 · 配置清单',spec:'套图 12',note:'工作流输出 · 信息海报'}
  ];
  PRODUCT_IMAGES.puer=PUER_IMAGES;
  const PRODUCT_ORDER=['cloud','rock','gift','puer'];
  const PUER_HASH='e9296f68b57218464826fbebd560770d16d1e8aa88c70073be3a9691146690fb';
  function imagesForProduct(){return PRODUCT_IMAGES[state.product]||[]}
  function hasVideoAsset(p){return !!(p&&p.videoAsset&&p.license&&p.license.includes('video'))}
  const VIDEO={src:'assets/clip-vertical.mp4',poster:'assets/video-poster.jpg',spec:'1080×1920 · 30 秒 · 无配音（字幕版）'};
  const ROLES={
    tea:{label:'茶养师',who:'茶养师 · 个人创业者',sub:'当前身份：茶养师 · 个人创业者',tip:'今日建议：选品推广、个人 IP、今日朋友圈',emptyBrief:true},
    store:{label:'门店老板',who:'门店老板 · 有间茶馆',sub:'当前身份：门店老板 · 有间茶馆',tip:'今日建议：同城获客、老客回访、门店活动',emptyBrief:false},
    corp:{label:'茶企老板',who:'茶企老板 · 启橙茶业',sub:'当前身份：茶企老板 · 启橙茶业',tip:'今日建议：新品上市、品牌宣传、招商代理',emptyBrief:false}
  };
  const ROLE_CARDS={
    tea:[
      {big:true,title:'选品推广',sub:'授权商品 · 推广包',img:'assets/tea-photos/wrap.jpg',badge:'授权范围',action:'task:t12'},
      {big:true,title:'个人 IP',sub:'简介 · 形象 · 30 天选题',img:'assets/ip-cover.jpg',badge:'账号页',action:'task:ip'},
      {big:true,title:'今日朋友圈',sub:'7 天内容 · 可直接发布',paper:'今年送礼，想送一段坐下来喝茶的时间。',badge:'文案',action:'task:t04'},
      {title:'带货视频',sub:'竖屏 30 秒 · 现有成片',icon:'i-video',action:'task:t02'},
      {title:'商品图',sub:'4 张现有素材',icon:'i-image',action:'task:t01'},
      {title:'客户咨询',sub:'口味 · 预算 · 选品理由',icon:'i-pen',action:'task:t14'},
      {title:'茶养服务',sub:'接待 · 记录 · 回访',icon:'i-leaf',action:'task:service'},
      {title:'策划茶会',sub:'按人数 / 时长 / 茶品',icon:'i-leaf',action:'task:t17'},
      {title:'专业学习',sub:'课程 · 训练 · 陪练',icon:'i-star',action:'task:t16'}
    ],
    store:[
      {big:true,title:'同城获客',sub:'同城内容 · 到店邀约',img:'assets/tea-photos/green.jpg',badge:'获客方案',action:'task:t09'},
      {big:true,title:'老客回访',sub:'授权客户 · 回访草稿',img:'assets/tea-photos/tuo.jpg',badge:'客户清单',action:'task:t15'},
      {big:true,title:'门店活动',sub:'活动方案 · 招募物料',img:'assets/tea-photos/dahong.jpg',badge:'活动方案',action:'task:event'},
      {title:'门店视频',sub:'竖屏 30 秒',icon:'i-video',action:'task:t02'},
      {title:'营销海报',sub:'3:4 门店海报',icon:'i-image',action:'task:t03'},
      {title:'朋友圈',sub:'7 天内容',icon:'i-pen',action:'task:t04'},
      {title:'清库存',sub:'看仓测算 · 去库存节奏',icon:'i-chart',action:'task:t24'},
      {title:'企业团购',sub:'预算 · 份数 · 交期',icon:'i-net',action:'task:t10'},
      {title:'品鉴会',sub:'流程 · 物料 · 主持',icon:'i-leaf',action:'task:t17'}
    ],
    corp:[
      {big:true,title:'新品上市',sub:'卖点 · 排期 · 图文 · 渠道',img:'assets/tea-photos/front.jpg',badge:'上市计划',action:'task:t07'},
      {big:true,title:'品牌宣传',sub:'品牌片 · 分镜与拍摄清单',img:'assets/tea-photos/assam.jpg',badge:'品牌片',action:'task:brandfilm'},
      {big:true,title:'招商代理',sub:'授权 · 供货 · 渠道政策',img:'assets/tea-photos/wrap.jpg',badge:'招商政策',action:'task:recruit'},
      {title:'渠道赋能',sub:'授权推广包',icon:'i-net',action:'task:t12'},
      {title:'带货视频',sub:'竖屏 30 秒',icon:'i-video',action:'task:t02'},
      {title:'茶礼海报',sub:'节庆与门店',icon:'i-image',action:'task:t03'},
      {title:'经营分析',sub:'销售 · 渠道 · 毛利',icon:'i-wallet',action:'view:biz'},
      {title:'库存分析',sub:'可售天数与预警',icon:'i-chart',action:'task:t24'},
      {title:'宣传审核',sub:'功效与绝对化用语',icon:'i-shield',action:'task:t22'}
    ]
  };
  const TEAM={
    tea:[{agent:'tea',title:'茶养先生',sub:'备茶席',task:'t17'},{agent:'writer',title:'文案先生',sub:'做个人 IP',task:'ip'},{agent:'strategist',title:'生意军师',sub:'选品推广',task:'t12'}],
    store:[{agent:'strategist',title:'生意军师',sub:'邀客回访',task:'t15'},{agent:'tea',title:'茶养先生',sub:'办品鉴会',task:'t17'},{agent:'painter',title:'丹青画师',sub:'门店海报',task:'t03'}],
    corp:[{agent:'painter',title:'丹青画师',sub:'新品视觉',task:'t07'},{agent:'director',title:'茶影导演',sub:'品牌短片',task:'brandfilm'},{agent:'guard',title:'把关掌柜',sub:'渠道审核',task:'t22'}]
  };
  const WORKSHOPS=[
    {id:'w1',name:'营销创作坊',range:'01–07 · 7 项'},
    {id:'w2',name:'生意招揽坊',range:'08–12 · 5 项'},
    {id:'w3',name:'销售成交坊',range:'13–16 · 4 项'},
    {id:'w4',name:'茶疗茶养馆',range:'17–21 · 5 项'},
    {id:'w5',name:'经营账房',range:'22–26 · 5 项'},
    {id:'ext',name:'组合与扩展任务',range:'不计入 26 项原始清单'}
  ];
  const TASKS=[
    {id:'t01',no:'01',workshop:'w1',title:'电商生图',deliver:'商品主图与场景图',agent:'painter',kind:'image',status:'ready',q:'要主图还是场景图？先确认茶品、渠道和尺寸。',prompt:'帮我做几张电商商品图，保留真实包装。'},
    {id:'t02',no:'02',workshop:'w1',title:'带货视频',deliver:'可播放的带货成片',agent:'director',kind:'video',status:'ready',q:'用哪张图、投哪个渠道、要多长？',prompt:'用所选商品图做一条带货视频。'},
    {id:'t03',no:'03',workshop:'w1',title:'营销海报',deliver:'按渠道尺寸导出的海报',agent:'painter',kind:'poster',status:'ready',q:'用于什么节日、投放在哪里？',prompt:'帮我做一张春节茶礼海报，投门店和朋友圈。'},
    {id:'t04',no:'04',workshop:'w1',title:'朋友圈',deliver:'带配图建议的短文',agent:'writer',kind:'copy',channel:'moments',status:'ready',q:'给谁看、推哪款茶、希望客人做什么？',prompt:'帮我写这周的朋友圈内容。'},
    {id:'t05',no:'05',workshop:'w1',title:'小红书',deliver:'封面、标题和笔记',agent:'writer',kind:'copy',channel:'xhs',status:'ready',q:'面向什么人群、主打哪个场景？',prompt:'帮我写一篇小红书种草笔记。'},
    {id:'t06',no:'06',workshop:'w1',title:'直播话术',deliver:'开场、讲品、答疑稿',agent:'writer',kind:'copy',channel:'live',status:'ready',q:'今天播哪款茶、给谁看、想让人做什么？',prompt:'帮我准备今晚直播的讲品话术。'},
    {id:'t07',no:'07',workshop:'w1',title:'品牌上新',deliver:'上新计划与素材清单',agent:'strategist',kind:'launch',status:'ready',q:'哪款茶、何时上市、哪些渠道首发？',prompt:'帮我做一份新品上市计划：云岫白茶，下月上市，门店和电商首发。'},
    {id:'t08',no:'08',workshop:'w2',title:'帮我卖茶',deliver:'销售行动计划',agent:'strategist',kind:'generic',status:'ready',q:'卖哪款茶、现在卖得怎样、希望先做哪一步？',prompt:'帮我出一份云岫白茶的销售行动计划。',out:[{h:'30 天节奏',li:['第 1 周：整理茶品档案与授权范围，确认可讲的 3 个卖点','第 2 周：门店试饮 + 朋友圈 3 条，收集反馈','第 3 周：老客回访与茶礼组合推荐','第 4 周：复盘成交与复购，调整下月计划']},{h:'渠道与动作',li:['门店：周末试饮，先喝再决定','朋友圈：3 条内容分别讲场景、汤色、送礼','企业团购：准备 2 档预算的组合提案']},{h:'边界',li:['不夸大年份、山头与功效','客户联系先确认授权，不自动群发','库存与销量以真实后台数据为准']}]},
    {id:'t09',no:'09',workshop:'w2',title:'同城邀约',deliver:'到店邀约及报名文案',agent:'strategist',kind:'local',status:'ready',q:'哪家店、面向哪个商圈，希望顾客什么时候到店？',prompt:'帮我做同城邀约：有间茶馆，市中心商圈，本周末到店。'},
    {id:'t10',no:'10',workshop:'w2',title:'团购提案',deliver:'阶梯报价与交期',agent:'strategist',kind:'groupbuy',status:'ready',q:'预算、份数和交付日期是多少？',prompt:'帮我做企业团购提案：预算 3 万，80 份，12 月 26 日前交付。'},
    {id:'t11',no:'11',workshop:'w2',title:'展会筹备',deliver:'展前邀约与跟进表',agent:'strategist',kind:'generic',status:'ready',q:'哪场展会、展位多大、想约哪些客户？',prompt:'帮我做一份茶博会展前邀约与跟进表。',out:[{h:'展前 14 天',li:['确认展位、展品清单与现场人员排班','整理已授权客户名单，分 A/B/C 三档','制作邀约海报与预约二维码']},{h:'展中',li:['每场试饮留记录：偏好、预算、下一步','当天新增线索当晚分组','不现场承诺未授权的供货价与区域政策']},{h:'展后 7 天',li:['24 小时内发感谢与资料','3 天内完成首次跟进','7 天复盘：有效线索、到店预约、待补资料']}]},
    {id:'t12',no:'12',workshop:'w2',title:'渠道赋能',deliver:'授权渠道推广包',agent:'chief',kind:'promo',status:'ready',q:'给哪个渠道、用哪款茶、授权范围包含哪些素材？',prompt:'我要推广云岫福鼎白茶，给门店渠道生成推广包。'},
    {id:'t13',no:'13',workshop:'w3',title:'客户嫌贵',deliver:'可直接回复的三种话术',agent:'strategist',kind:'price',status:'ready',q:'客户觉得哪一款贵、和什么比、他的预算大约多少？',prompt:'客户说这款白茶太贵了，帮我准备三种回复。'},
    {id:'t14',no:'14',workshop:'w3',title:'选茶顾问',deliver:'口味、预算与选品理由',agent:'tea',kind:'advice',status:'ready',q:'送人还是自饮、偏好什么口感、预算多少？',prompt:'客人想买送礼的茶，预算 300 元，帮我推荐并说明理由。'},
    {id:'t15',no:'15',workshop:'w3',title:'老客回访',deliver:'回访草稿和时间建议',agent:'strategist',kind:'callback',status:'ready',q:'是回访试饮客，还是提醒老客补茶？',prompt:'帮我给试饮客和老客分别写一条回访草稿。'},
    {id:'t16',no:'16',workshop:'w3',title:'销售陪练',deliver:'模拟问答与点评',agent:'strategist',kind:'generic',status:'ready',q:'想练哪个场景、扮演什么类型的客户？',prompt:'我想练“客户嫌贵”的销售对话。',out:[{h:'模拟问答',li:['客户：这款茶比别家贵不少。','你：先确认他平时喝什么口感，再解释差异','客户：送人，怕对方不懂茶。','你：把选择缩小到两款，说明各自的送礼场景']},{h:'点评',li:['先问需求再报价，避免一上来解释成本','用可验证的产区、工艺、批次信息，不夸大']},{h:'下一步',li:['再练一次“预算只有一半”的变体','把有效话术存入个人话术库']}]},
    {id:'t17',no:'17',workshop:'w4',title:'策划茶会',deliver:'时间表、物料、主持稿',agent:'tea',kind:'meeting',status:'ready',q:'几人、多久、喝什么茶？',prompt:'帮我策划一场 8 人的冬至茶会。'},
    {id:'t18',no:'18',workshop:'w4',title:'茶养问答',deliver:'专业答复与依据',agent:'tea',kind:'qa',status:'ready',q:'客人问的是什么、有没有已知禁忌或偏好？',prompt:'客人问：晚上想喝白茶，怎么安排？'},
    {id:'t19',no:'19',workshop:'w4',title:'节气茶单',deliver:'时令搭配与饮用场景',agent:'tea',kind:'generic',status:'ready',q:'哪个节气、给什么人、在什么场景喝？',prompt:'帮我做一份冬至节气茶单。',out:[{h:'冬至茶单',li:['上午：陈年白茶，温和开场','午后：岩茶小壶，配清淡茶点','晚间：熟普或低咖啡因选项，少量']},{h:'搭配建议',li:['茶点选米糕、坚果等清淡口味','不空腹饮浓茶，提供温水与无茶选项']},{h:'依据说明',li:['时令为 AI 创意建议，不代表医疗建议','特殊人群请遵医嘱，普通茶饮不承诺疗效']}]},
    {id:'t20',no:'20',workshop:'w4',title:'冲泡指南',deliver:'器具、水温及冲泡步骤',agent:'tea',kind:'brew',status:'ready',q:'哪款茶、什么器具、给几个人喝？',prompt:'帮我写一份福鼎白茶的冲泡指南。'},
    {id:'t21',no:'21',workshop:'w4',title:'服务教习',deliver:'接待训练与复盘表',agent:'tea',kind:'generic',status:'ready',q:'练哪类接待、对象是谁、最怕出什么错？',prompt:'帮我做一份茶会接待训练与复盘表。',out:[{h:'接待训练',li:['迎客：确认称呼与偏好，不急着推销','入席：介绍当天茶品与流程，说明无茶选项','离席：询问体验，不追问隐私']},{h:'复盘表',li:['今天哪一步最顺？哪一步卡住？','客人问了什么没答上来的问题？','下次只改一个动作，写成清单']},{h:'边界',li:['不以茶替代诊疗建议','不替客人做健康承诺']}]},
    {id:'t22',no:'22',workshop:'w5',title:'宣传审核',deliver:'风险、依据和改稿',agent:'guard',kind:'audit',status:'ready',q:'把要发的原文贴给我，并说明发布渠道。',prompt:'帮我审核这段文案：喝这款茶可以降三高，送长辈最合适。'},
    {id:'t23',no:'23',workshop:'w5',title:'经营晨报',deliver:'异常与待办清单',agent:'chief',kind:'generic',status:'ready',q:'想看哪家店、哪段时间的异常和待办？',prompt:'帮我生成今天的经营晨报。',out:[{h:'今日异常',li:['库存：2 个批次可售天数超过 60 天','订单：1 笔待发货已超 24 小时','售后：1 条运输破损待处理']},{h:'待我确认',li:['今日补货 2 项，等待确认数量','3 条回访草稿待确认发送','1 份活动报价待核']},{h:'数据说明',li:['当前为示例数据，正式使用前需接入真实后台','不预填成交、线索与营收数字']}]},
    {id:'t24',no:'24',workshop:'w5',title:'看仓测算',deliver:'周转与补货测算',agent:'strategist',kind:'stock',status:'ready',q:'哪一批、现存多少、最近卖了多少？',prompt:'帮我看看库存，哪些该补、哪些该清？'},
    {id:'t25',no:'25',workshop:'w5',title:'批次验货',deliver:'批次证据缺口',agent:'guard',kind:'generic',status:'ready',q:'哪一批货、随货有哪些单据和照片？',prompt:'帮我核对云岫白茶这批货的证据缺口。',out:[{h:'现有证据',li:['包装照：已有（云岫白茶 100g）','检测报告：待上传','产地/批次证明：待上传']},{h:'缺口与风险',li:['缺少本批次检测报告与出厂日期','缺少产地或批次追溯证明','在证据补齐前，不对外宣称“古树/纯料/年份”']},{h:'建议',li:['向供货方索取本批次检测报告与发票','补齐后归档到茶品档案，再生成宣传物料']}]},
    {id:'t26',no:'26',workshop:'w5',title:'风味审评',deliver:'盲评表与偏差说明',agent:'tea',kind:'generic',status:'ready',q:'评哪几款茶、谁评、用什么标准？',prompt:'帮我做一份白茶盲评表。',out:[{h:'盲评维度',li:['干茶：条索、色泽、匀整度','汤色：深浅、明亮度','香气：类型、纯异、持久度','滋味：醇厚度、甜度、涩感']},{h:'记录表',li:['样品编号：A / B / C','每项 1–5 分，记录一句理由','评审人分开打分，最后合议']},{h:'偏差说明',li:['个人偏好与仓储差异需单列','评分只用于内部比较，不作等级或年份鉴定']}]},
    {id:'ip',no:'IP',workshop:'ext',title:'个人 IP',deliver:'简介、形象与 30 天选题',agent:'writer',kind:'ip',status:'ready',q:'您想服务哪类客人、擅长什么、希望被记住什么？',prompt:'帮我做个人 IP：茶养师秦老板，服务本地茶友与送礼客户。'},
    {id:'service',no:'SV',workshop:'ext',title:'茶养服务',deliver:'接待清单、服务记录与回访',agent:'tea',kind:'service',status:'ready',q:'本次服务对象、偏好与服务场景是什么？',prompt:'帮我做一份茶养服务：3 位客人，下午场，偏好清淡、一位不喝咖啡因。'},
    {id:'event',no:'EV',workshop:'ext',title:'门店活动',deliver:'活动方案与招募物料',agent:'strategist',kind:'event',status:'ready',q:'门店做活动、目标人数、预算和日期？',prompt:'帮我策划门店周末品鉴活动：8 人，预算 600 元。'},
    {id:'brandfilm',no:'BF',workshop:'ext',title:'品牌短片',deliver:'分镜与拍摄清单',agent:'director',kind:'brandfilm',status:'ready',q:'品牌想讲什么、片长多少、投在哪？',prompt:'帮我准备一条 60 秒品牌短片的分镜和拍摄清单。'},
    {id:'recruit',no:'RC',workshop:'ext',title:'招商代理',deliver:'招商政策与授权边界',agent:'strategist',kind:'recruit',status:'ready',q:'招哪个区域、给什么授权、供货与门槛怎么设？',prompt:'帮我做一份云岫白茶招商代理政策草案。'}
  ];
  const TASK_MAP=Object.fromEntries(TASKS.map(t=>[t.id,t]));
  const state={role:'tea',agent:'chief',step:'plan',task:null,params:{},recent:[],favs:[],unknownName:'',pendingUpload:null,pendingUploadStored:null,products:[],tasks:[],selectedImage:0,channel:'moments',prompt:'',attachments:[],auditText:'喝这款茶可以降三高，送长辈最合适。',auditOriginal:'喝这款茶可以降三高，送长辈最合适。',auditRevised:'',auditApproved:false,auditRecord:null,planConfirmed:false,product:'cloud',theme:'',versions:[],lastDownload:null,panelOpen:false,wf:{online:false,base:'',job:null,poll:null,uploadPath:'',jobs:[]}};
  const AUTH_KEY='czg_v11_session';
  const APP_VERSION='v17';
  const WF={base:(window.CZG_BRIDGE_BASE||''),online:false,checked:false,health:null,versionOk:false,busy:false};
  function wfCandidates(){
    const list=[];
    if(WF.base)list.push(WF.base);
    if(location.protocol==='http:'||location.protocol==='https:')list.push('');
    if(location.protocol==='file:')list.push('http://127.0.0.1:8790');
    return list.filter((v,i,a)=>a.indexOf(v)===i);
  }
  function wfToken(){
    try{return new URLSearchParams(location.search).get('openclaw_portal')||''}catch(e){return ''}
  }
  function wfUrl(p){
    const token=wfToken();
    if(token&&p.indexOf('/api/')===0)return WF.base+p+(p.indexOf('?')>=0?'&':'?')+'openclaw_portal='+encodeURIComponent(token);
    return WF.base+p;
  }
  function wfDetect(){
    const cands=wfCandidates();
    function tryOne(i){
      if(i>=cands.length){WF.online=false;WF.checked=true;return Promise.resolve(false)}
      const base=cands[i];
      const token=wfToken();
      const probe=base+'/api/health'+(token?'?openclaw_portal='+encodeURIComponent(token):'');
      return fetch(probe,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
        if(j&&j.ok){WF.base=base;WF.online=true;WF.health=j;WF.versionOk=(j.version===APP_VERSION);WF.checked=true;return true}
        return tryOne(i+1);
      }).catch(()=>tryOne(i+1));
    }
    return tryOne(0);
  }
  const auth={phone:'',loggedIn:false,code:'',codeExp:0,pending:null};
  let pendingTask={id:'',text:''};
  const writerTexts={moments:'今年送礼，想送一段坐下来喝茶的时间。\n\n云岫福鼎白茶已备好，周六下午来店，先喝一杯再决定。\n\n#云岫白茶 #冬日茶礼',xhs:'冬日茶桌｜一盏白茶的三种拍法\n\n① 窗边逆光拍茶汤。\n② 俯拍两只白瓷杯。\n③ 手写卡片与礼盒同框。\n\n你最想和谁坐下来喝杯茶？\n\n#茶席 #福鼎白茶 #冬日茶礼',live:'开场：送茶前，你会先问对方爱喝什么吗？\n\n展示：拉近镜头看包装，再用白瓷杯展示真实汤色。\n\n讲品：产地、工艺、口感，按产品档案讲，不夸大年份。\n\n互动：想看冲泡过程，在评论区留个“茶”。'};

  const puerTexts={
    moments:'一袋 5 克，随身带走。\n\n神农元申 · 普洱茶茶多酚，固体饮品，35 克（5 克 × 7 袋）。\n独立小袋，冷热皆可冲泡。\n办公室下午、餐后或出差途中，先冲一杯，清爽口腔。\n\n#神农元申 #普洱茶多酚 #随身茶饮',
    xhs:'出差背包里，最近多了一小袋。\n\n神农元申 · 普洱茶茶多酚，固体饮品；5 克独立包装，7 袋一盒。\n冷泡热泡都可以，酒店里也能认真喝一杯。\n黑色烫金包装，放桌上挺稳。\n\n#普洱茶多酚 #固体饮品 #出差好物',
    live:'开场：餐后想喝点清爽的，又不想点高糖饮料？\n\n展示：撕开一袋 5g 独立小包装，倒进杯子。\n\n讲品：神农元申 · 普洱茶茶多酚，固体饮品，35 克（5 克 × 7 袋）；冷热皆可冲泡。只讲产品信息与口感，不承诺功效。\n\n互动：想看冷泡过程，评论区留“茶”。'
  };
  const customTexts={
    moments:'【待生成】点下方「按当前商品生成文案」，内容只使用当前商品的品牌、品名与规格，不会带入其他茶品。',
    xhs:'【待生成】点下方「按当前商品生成文案」，内容只使用当前商品的品牌、品名与规格，不会带入其他茶品。',
    live:'【待生成】点下方「按当前商品生成文案」，内容只使用当前商品的品牌、品名与规格，不会带入其他茶品。'
  };
  function isCustomProduct(p){p=p||PRODUCTS[state.product];return !!(p&&(p.custom||!['cloud','rock','gift','puer'].includes(p.id)));}
  function wtext(ch){
    const doc=PRODUCTS[state.product]?.drafts?.[ch];if(doc!==undefined)return doc;
    if(isCustomProduct())return customTexts[ch]||customTexts.moments;
    return (state.product==='puer'?puerTexts:writerTexts)[ch]||writerTexts[ch]
  }
  const TITLES={home:['工作台','首页'],work:['对话与成果',''],products:['我的商品','包装照 · 规格 · 授权 · 版本'],tasks:['我的任务','编号 · 进度 · 费用 · 结果'],workshops:['全部工作坊','5 坊 · 26 项能力'],house:['我的茶馆','茶品 · 品牌 · 客户 · 团队'],works:['作品台','全部交付成果'],biz:['企业经营','销售 · 库存 · 渠道'],collab:['茶品选货中心','选品 · 授权 · 推广包 · 结算'],orders:['订单与结算','订单 · 佣金 · 售后'],growth:['专业成长','个人 IP · 训练 · 陪练']};

  const side=$('#side'),mask=$('#sideMask'),content=$('#content');
  function closeSide(){side.classList.remove('on');mask.classList.remove('on')}
  function openSide(){side.classList.add('on');mask.classList.add('on')}
  $('#mbBtn').addEventListener('click',openSide);mask.addEventListener('click',closeSide);
  function go(v){
    const el=$('#v-'+v);if(!el)return;
    if(['works','house','orders','biz','products','tasks'].includes(v)&&!isLoggedIn()){openLogin({type:'view',view:v});return;}
    document.body.classList.toggle('in-work',v==='work');
    $$('.view').forEach(x=>x.classList.remove('on'));el.classList.add('on');
    $$('.sb-item').forEach(x=>{const active=x.dataset.v===v||(v==='work'&&false);x.classList.toggle('on',active)});
    $$('.bottom-nav [data-v]').forEach(x=>x.classList.toggle('on',x.dataset.v===v));
    const t=TITLES[v]||['',''];const tt=$('#topTitle'),cr=$('#crumb');
    if(tt&&cr){tt.firstChild.nodeValue=t[0];cr.textContent=t[1]}
    state.view=v;
    content.scrollTop=0;
    if(v==='products'){renderProducts();if(WF.online&&WF.versionOk)loadProducts().then(renderProducts);}
    if(v==='tasks'){renderTasks();if(WF.online&&WF.versionOk)loadTasks().then(renderTasks);}
    if(v!=='work')document.body.classList.remove('chat-mode');
    closeSide();
  }
  let toastTimer=null;
  function toast(msg){const el=$('#toast');if(!el)return;el.textContent=msg;el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),2800)}

  /* 身份 */
  function applyRole(role){
    if(!ROLES[role])role='tea';state.role=role;document.body.dataset.role=role;
    const info=ROLES[role];
    $$('#roleSwitch [data-role]').forEach(b=>b.classList.toggle('on',b.dataset.role===role));
    const rc=$('#roleChip');if(rc)rc.textContent=info.label;
    const rh=$('#roleHintBtn');if(rh)rh.textContent='当前：'+info.label;
    const who=$('#whoSub');if(who)who.textContent=info.who;
    const sub=$('#homeRoleSub');if(sub)sub.textContent=info.sub;
    const tip=$('#roleTip');if(tip)tip.textContent=info.tip;
    $$('.side [data-roles]').forEach(el=>{el.style.display=el.dataset.roles.split(',').includes(role)?'':'none'});
    renderTeam();renderRoleTasks();renderBrief();renderWorkshops();
    try{localStorage.setItem('czg_v61_role',role)}catch(e){}
  }
  function renderTeam(){
    const box=$('#roleTeam');if(!box)return;
    const title=$('#teamGroupTitle');
    if(title)title.textContent=(ROLES[state.role]?ROLES[state.role].label.replace('老板',''):'茶养师')+'常用';
    const icon={chief:'i-spark',painter:'i-image',director:'i-video',writer:'i-pen',strategist:'i-chart',tea:'i-leaf',guard:'i-shield'};
    box.innerHTML=(TEAM[state.role]||TEAM.tea).map(it=>{
      const a=AGENTS[it.agent]||AGENTS.chief;
      return '<div class="sb-item team-item" data-task-id="'+it.task+'"><svg class="ic"><use href="#'+(icon[it.agent]||'i-spark')+'"/></svg><span class="sb-txt">'+it.title+'<em class="team-sub">'+it.sub+'</em></span><span class="team-tag">常用</span></div>';
    }).join('');
  }
  function renderRoleTasks(){
    const box=$('#roleTasks');if(!box)return;
    const cards=ROLE_CARDS[state.role]||ROLE_CARDS.tea;
    box.innerHTML=cards.map(c=>{
      if(c.big){
        let media='';
        if(c.paper)media='<div class="oc-media paper-cover"><div class="paper-lines"><i></i><i></i><i></i></div><p>'+esc(c.paper)+'</p></div>';
        else if(c.img)media='<div class="oc-media"><img src="'+c.img+'" alt=""></div>';
        return '<button class="outcome-card big" data-action="'+c.action+'">'+media+'<div class="oc-body"><div><b>'+c.title+'</b><small>'+c.sub+'</small></div><span class="oc-arrow"><svg class="ic"><use href="#i-arrow"/></svg></span></div><span class="oc-badge">'+c.badge+'</span></button>';
      }
      return '<button class="outcome-card compact" data-action="'+c.action+'"><span class="oc-ico"><svg class="ic"><use href="#'+c.icon+'"/></svg></span><div class="oc-text"><b>'+c.title+'</b><small>'+c.sub+'</small></div><span class="oc-arrow">→</span></button>';
    }).join('');
  }
  function renderBrief(){
    const box=$('#briefBody');if(!box)return;
    if(ROLES[state.role].emptyBrief){box.innerHTML='<div class="brief-empty"><b>尚未接入经营数据</b><p>先建立茶品档案，掌柜会基于您的真实资料帮您做生意；这里不预填营业额、成交或线索数字。</p><div class="btn-row"><button class="btn sm primary" data-v="house">去建立茶品档案</button><button class="btn sm" data-toast="已打开建档向导">建档向导</button></div></div>';return}
    box.innerHTML='<div class="brief-label">示例数据 · 正式使用前请接入真实经营数据</div><div class="brief-metrics"><div><span>本月成交额</span><b>48.6<small>万</small></b><em class="up">▲ 18.6%</em></div><div><span>客户复购率</span><b>38.4<small>%</small></b><em class="up">▲ 4.2pt</em></div><div><span>库存可售</span><b>62<small>天</small></b><em class="down">▼ 6 天</em></div></div>';
  }

  /* 路由/任务 */
  function extractAuditText(text){
    const s=(text||'').trim();if(!s)return state.auditText;
    let m=s.match(/(?:文案|内容|这句话)[：:，,\s]*(.+)$/);if(m&&m[1].trim().length>3)return m[1].trim();
    m=s.match(/[“"](.+)[”"]/);if(m)return m[1];
    m=s.match(/[：:]\s*(.+)$/);if(m)return m[1].trim();
    const stripped=s.replace(/^帮我(审核|检查|看一下|看看)[，,。\s]*/,'');
    if(stripped.length<8||/(这条|这段|这个)?(朋友圈)?(文案|内容|话术)[。？?！!]*$/.test(stripped))return state.auditText;
    return stripped;
  }
  function parseContext(text){
    const t=text||'';
    if(isCustomProduct()&&state.product!=='unknown'&&PRODUCTS[state.product].sourcePath)return;
    const isTeaEvent=/茶会|茶席|茶养服务/.test(t);
    if(!isTeaEvent){
      const um=t.match(/西湖龙井|龙井|铁观音|碧螺春|大红袍|普洱|滇红|金骏眉|正山小种|茉莉花茶|茉莉|花茶|黄山毛峰|六安瓜片|祁门红茶|安吉白茶|白毫银针|寿眉|贡眉/);
      if(um){
        const uname=um[0]==='龙井'?'西湖龙井':um[0];
        state.product='unknown';state.unknownName=uname;
        PRODUCTS.unknown.name=uname+'（未建档）';PRODUCTS.unknown.spec='暂无茶品档案 · 请上传包装照或改选已建档茶品';
      }
      else if(/武夷岩韵/.test(t))state.product='rock';
      else if(/武夷岩茶/.test(t))state.product='yancha';
      else if(/肉桂|岩茶/.test(t))state.product='rock';
      else if(/礼盒|冬日茶礼/.test(t))state.product='gift';
      else if(/云岫|福鼎白茶|白茶/.test(t))state.product='cloud';
    }
    if(/神农元申|普洱茶茶多酚|普洱茶多酚|茶多酚/.test(t))state.product='puer';
    if(/父亲节/.test(t))state.theme='父亲节';
    else if(/春节|过年|新春/.test(t))state.theme='春节';
    else if(/中秋/.test(t))state.theme='中秋';
    else if(/冬至/.test(t))state.theme='冬至';
  }
  function teaQuestion(s){return /茶养问答|喝什么茶|喝茶|喝白茶|饮茶|茶疗|茶养|咖啡因|茶怎么泡|睡眠|空腹|体质/.test(s)&&!/茶养服务|茶会|茶席|视频|文案|图片|海报|审核|营销/.test(s)}
  async function askTea(question){
    const msg=appendAssistant('正在整理饮茶建议…','');const box=msg.querySelector('.bubble');
    try{
      if(!WF.online||!WF.versionOk)throw Error();
      const r=await fetch(wfUrl('/api/tea'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question})});const j=await r.json();if(!j.ok||!j.text)throw Error();
      box.textContent=j.text+'（AI 生成，仅供饮茶科普参考）';box.style.whiteSpace='pre-wrap';msg.dataset.tea='done';
    }catch(e){box.textContent='本次未获得实时答复，请检查服务后重新发送。';msg.dataset.tea='error'}
  }
  function routeAndOpen(text){
    const s=(text||'').trim();if(!s)return;
    if(teaQuestion(s)){runTaskById('t18',s);return;}
    parseContext(s);
    if(/审核|合规|检查|违规|能不能发|风险/.test(s)){
      state.auditText=extractAuditText(s);state.auditOriginal=state.auditText;state.auditRevised='';state.auditApproved=false;state.auditRecord=null;
      runTaskById('t22',s);return;
    }
    if(/茶会|茶席/.test(s)){runTaskById('t17',s);return;}
    if(/同城|邀约/.test(s)){runTaskById('t09',s);return;}
    if(/回访/.test(s)){runTaskById('t15',s);return;}
    if(/清库存|看仓|补货/.test(s)){runTaskById('t24',s);return;}
    if(/团购/.test(s)){runTaskById('t10',s);return;}
    if(/茶养服务|服务记录/.test(s)){runTaskById('service',s);return;}
    if(/个人\s*IP|个人ip|简介|定位/.test(s)){runTaskById('ip',s);return;}
    if(/新品|上市/.test(s)){runTaskById('t07',s);return;}
    if(/品牌短片|品牌片/.test(s)){runTaskById('brandfilm',s);return;}
    if(/安排一下|帮我安排|你帮我安排/.test(s)){state.planConfirmed=false;openWork('chief','plan',s);return;}
    if(/品牌短片|品牌片/.test(s)){runTaskById('brandfilm',s);return;}
    if(/视频|短片|带货/.test(s)){const ref=parseImageRef(s);if(ref.missing){toast('当前商品暂无这张图片');return}if(ref.idx!==null)state.selectedImage=ref.idx;runTaskById('t02',s);return;}
    if(/海报/.test(s)){runTaskById('t03',s);return;}
    if(/主图|商品图|生图|图片|照片|拍/.test(s)){runTaskById('t01',s);return;}
    if(/茶会|茶席|茶养|茶疗|节气|冲泡/.test(s)){openWork('tea',/茶会|茶席/.test(s)?'meeting':'qa',s);return;}
    if(/订单|结算|佣金|发货|售后/.test(s)){go('orders');toast('已打开订单与结算');return;}
    if(/选品|推广商品|代理|招商|供货|入驻/.test(s)){go('collab');toast('已打开茶品选货中心');return;}
    if(/库存|利润|销售额|经营|账房|报表/.test(s)){go('biz');toast('已打开企业经营');return;}
    if(/朋友圈|小红书|红书|种草|文案|直播|话术/.test(s)){const step=/小红书|红书|种草/.test(s)?'xhs':(/直播|话术/.test(s)?'live':'moments');openWork('writer',step,s);return;}
    if(/卖|成交|获客|引流|线索|客户|活动|团购/.test(s)){openWork('strategist','sell',s);return;}
    openWork('chief','plan',s);
  }
  function doTask(key){
    const map={image:'t01',video:'t02',poster:'t03',moments:'t04',xhs:'t05',live:'t06',sell:'t08',meeting:'t17',tea:'t18',review:'t22'};
    if(map[key]){runTaskById(map[key]);return;}
    const old={image:['painter','image','帮我做几张电商商品图，保留真实包装。'],video:['director','video','用所选商品图做一条带货视频。'],poster:['painter','poster','帮我做一张春节茶礼海报。'],moments:['writer','moments','帮我写这周的朋友圈内容。'],xhs:['writer','xhs','帮我写一篇小红书种草笔记。'],live:['writer','live','帮我准备今晚直播的讲品话术。'],sell:['chief','plan','我这批新到的福鼎白茶想赶在春节前卖掉，你帮我安排一下。'],meeting:['tea','meeting','帮我策划一场 8 人的冬至茶会。'],tea:['tea','qa','客人问：晚上想喝白茶，怎么安排？'],review:['guard','audit','帮我审核这条朋友圈文案：睡前喝一杯，改善失眠。']};
    const m=old[key];if(!m)return;openWork(m[0],m[1],m[2]);
  }

  /* 审计规则 */
  function auditCheck(text){
    const s=text||'',risks=[];
    const rules=[
      {re:/降三高|三高|降血压|降血糖|降血脂|改善血压|改善血糖|改善血脂/,label:'疾病 / 功效承诺',reason:'普通茶饮不得宣称降低血压、血糖、血脂等医疗或保健功效。',fix:'这款白茶汤色清亮、入口清甜，适合午后与朋友慢慢喝。'},
      {re:/失眠|改善睡眠|治疗|治愈|根治|抗癌|防癌|预防疾病|疗效|药效|调理身体/,label:'疾病 / 功效承诺',reason:'涉及疾病治疗或保健功能，普通茶饮不得作此类承诺。',fix:'午后留一刻，和朋友共饮一盏白茶。'},
      {re:/最好|第一|唯一|顶级|国家级|世界级|特效|包治|最合适|绝对/,label:'绝对化用语',reason:'“最好 / 第一 / 唯一 / 最”等绝对化用语存在宣传风险。',fix:'今年冬天，想把一盏好白茶留给您。'},
      {re:/古树|百年|野生|纯料/,label:'产地 / 年份 / 山头证据',reason:'涉及古树、纯料、年份或山头，需要产地证明、批次与原料证据，当前资料未覆盖。',fix:'按已登记的产区与批次信息如实表述。'}
    ];
    rules.forEach(r=>{if(r.re.test(s))risks.push(r)});
    return {hit:risks.length>0,risks,fix:risks.length?'欢迎了解'+PRODUCTS[state.product].name+'，商品信息请以包装标示为准。':''};
  }

  /* 附件 */
  const fileInput=$('#fileInput');
  function pickFile(accept){if(!fileInput)return;fileInput.accept=accept||'';fileInput.value='';fileInput.click()}
  $('#attachImageBtn').addEventListener('click',()=>{if(!isLoggedIn()){openLogin({type:'upload',accept:'image/*'});return}pickFile('image/*')});
  $('#attachFileBtn').addEventListener('click',()=>{if(!isLoggedIn()){openLogin({type:'upload',accept:''});return}pickFile('')});
  if($('#composerAttach'))$('#composerAttach').addEventListener('click',()=>{if(!isLoggedIn()){openLogin({type:'upload',accept:''});return}pickFile('')});
  function sha256File(file){
    if(!(window.crypto&&crypto.subtle))return Promise.resolve('');
    return file.arrayBuffer().then(buf=>crypto.subtle.digest('SHA-256',buf)).then(h=>Array.from(new Uint8Array(h)).map(b=>b.toString(16).padStart(2,'0')).join('')).catch(()=>'');
  }
  function openProductConfirm(item,hash){
    const known=hash===PUER_HASH||(!hash&&item.size===830767);
    state.pendingUpload={item:item,hash:hash,known:known,pid:'',ocr:null};
    const m=$('#pcModal'),mask=$('#pcMask');if(!m||!mask)return;
    $('#pcPreview').src=item.url||'';
    $('#pcPermImage').checked=false;$('#pcPermVideo').checked=false;$('#pcPermCopy').checked=false;
    const ocrNote=$('#pcOcrNote');if(ocrNote)ocrNote.textContent='';
    if(known){
      $('#pcLead').textContent='摘要命中已建档商品（神农元申 · 普洱茶茶多酚）。请核对或修改；修改会另存新版本，不静默还原。';
      $('#pcBrand').value='神农元申';$('#pcName').value='普洱茶茶多酚';$('#pcCategory').value='固体饮品';$('#pcSpec').value='35 克（5 克 × 7 袋）';
      state.pendingUpload.pid='puer';
      const cur=PRODUCTS.puer;
      if(cur&&cur.permissions){$('#pcPermImage').checked=!!cur.permissions.image;$('#pcPermVideo').checked=!!cur.permissions.video;$('#pcPermCopy').checked=!!cur.permissions.copy;}
    } else {
      $('#pcLead').textContent='已收到包装照。先做摘要查重，再由本机 OCR 提取包装文字；低置信字段请人工确认。';
      $('#pcBrand').value='';$('#pcName').value='';$('#pcCategory').value='';$('#pcSpec').value='';
    }
    m.hidden=false;m.classList.add('on');mask.classList.add('on');
    setTimeout(()=>{if(!$('#pcName').value)$('#pcName').focus()},80);
    if(WF.online&&WF.versionOk&&item.url){
      fetch(wfUrl('/api/identify'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image_data_url:item.url})})
        .then(r=>r.json()).then(j=>{
          if(!j||!j.ok)return;
          if(!state.pendingUpload||state.pendingUpload.item!==item)return;state.pendingUpload.ocr=j;
          if(j.duplicate_of&&j.duplicate_of.id&&j.duplicate_of.account===auth.phone&&!known){
            state.pendingUpload.pid=j.duplicate_of.id;
            $('#pcLead').textContent='摘要与该账号已建档商品「'+j.duplicate_of.name+'」相同：将在该商品上另存人工修订版本，不静默还原。';
          }
          const f=j.fields||{},c=j.confidence||{};
          if(!known){
            if(!$('#pcBrand').value&&f.brand)$('#pcBrand').value=f.brand;
            if(!$('#pcName').value&&f.name)$('#pcName').value=f.name;
            if(!$('#pcCategory').value&&f.category)$('#pcCategory').value=f.category;
            if(!$('#pcSpec').value&&f.spec)$('#pcSpec').value=f.spec;
          }
          const conf=Object.keys(c).map(k=>({brand:'品牌',name:'品名',category:'品类',spec:'规格'}[k]||k)+'：'+(c[k]==='low'?'待确认':c[k]==='medium'?'中置信':'高置信')).join(' · ');
          if(ocrNote)ocrNote.textContent=(j.note||'')+(conf?'（'+conf+'）':'');
        }).catch(()=>{});
    }
  }
  function closeProductConfirm(){const m=$('#pcModal'),mask=$('#pcMask');if(!m||!mask)return;m.classList.remove('on');mask.classList.remove('on');setTimeout(()=>{m.hidden=true},180)}
  function registerProduct(sp,isNew){
    const pid=sp.id;
    const cur=PRODUCTS[pid]||{};
    const p=Object.assign({},cur,{
      id:pid,custom:isNew?true:(cur.custom!==undefined?cur.custom:!['cloud','rock','gift','puer'].includes(pid)),
      name:sp.name,brand:sp.brand||'',category:sp.category||'',spec:sp.spec||'',
      img:sp.source_path||cur.img||'',sourcePath:sp.source_path||cur.sourcePath||'',sourceHash:sp.source_hash||cur.sourceHash||'',
      permissions:sp.permissions,version:sp.version||1,history:sp.history||cur.history||[],
      price:cur.price||'待核实',stock:cur.stock||'待核实',
      license:['image','video','copy'].filter(k=>sp.permissions&&sp.permissions[k]),
      authorized:permText(sp),status:(sp.permissions&&sp.permissions.image)?'已授权创作':'待授权草稿',
      videos:cur.videos||[],videoAsset:cur.videoAsset||'',workflowRun:cur.workflowRun||''
    });
    PRODUCTS[pid]=p;PRODUCT_IMAGES[pid]=PRODUCT_IMAGES[pid]||[];
    if(state.products.filter(x=>x.id===pid).length===0)state.products.push(sp);else state.products=state.products.map(x=>x.id===pid?sp:x);
    rebuildAssets(pid);
    return p;
  }
  function confirmProduct(){
    if(!state.pendingUpload)return;
    const name=$('#pcName').value.trim(),brand=$('#pcBrand').value.trim(),cat=$('#pcCategory').value.trim(),spec=$('#pcSpec').value.trim();
    if(!name){$('#pcLead').textContent='请先补充完整品名，确认后再继续；不会沿用上一款商品。';$('#pcName').focus();return}
    const up=state.pendingUpload;
    const perms={archive:true,image:$('#pcPermImage').checked,video:$('#pcPermVideo').checked,copy:$('#pcPermCopy').checked,publish:false};
    const payload={id:up.pid||'',account:auth.phone||'',name:name,brand:brand,category:cat,spec:spec,
      source_path:up.ocr&&up.ocr.source_path?up.ocr.source_path:'',source_hash:up.hash||(up.ocr&&up.ocr.source_hash)||'',
      permissions:perms,note:'上传确认'};
    const finish=(sp)=>{
      const p=registerProduct(sp,sp.custom!==false&&!['cloud','rock','gift','puer'].includes(sp.id));
      state.product=p.id;state.attachments.push(up.item);state.pendingUpload=null;
      try{if(auth.phone)localStorage.setItem('czg_v16_product_'+auth.phone,p.id)}catch(e){}
      closeProductConfirm();renderAttachChips();renderProductBar();
      toast('已确认商品：'+p.name+' · '+permText(p)+' · v'+(p.version||1));
      if(state.task&&$('#v-work').classList.contains('on')){const t=TASK_MAP[state.task];if(t){const out=taskResult(t,state.params||{});appendAssistant('已确认商品：'+p.name+'。以下结果只使用这一款商品。',out.html,out.meta);}}
    };
    if(WF.online&&WF.versionOk){
      if(!up.ocr||!up.ocr.source_path){wfToast('正在上传包装照','提交前先把包装照存入目标版本目录…');}
      const go=(sourcePath)=>fetch(wfUrl('/api/products'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({},payload,{source_path:sourcePath||payload.source_path}))})
        .then(r=>r.json()).then(j=>{
          if(!j||!j.ok){wfToast('建档失败',(j&&j.error)||'未知错误');return}
          j.product.custom=j.product.id!=='puer';finish(j.product);
        }).catch(e=>wfToast('建档失败',String(e).slice(0,120)));
      if(payload.source_path)go(payload.source_path);
      else if(up.item&&up.item.url)wfUpload(up.item.url).then(path=>go(path));
      else go('');
    } else {
      // 服务不可达：本机草稿（明确标记，不冒充已授权）
      const pid=up.pid||('local-'+String(up.hash||Date.now()).slice(0,8));
      const sp={id:pid,account:auth.phone||'',name:name,brand:brand,category:cat,spec:spec,
        source_path:'',source_hash:up.hash||'',permissions:perms,version:1,history:[],custom:true};
      sp.source_path=up.item.url||'';
      finish(sp);
      wfToast('已存为本机草稿','服务不可达，未获服务端核验；恢复服务后可继续补充授权');
    }
  }
  fileInput.addEventListener('change',()=>{
    if(!isLoggedIn()){fileInput.value='';openLogin({type:'upload'});return}
    const f=fileInput.files&&fileInput.files[0];if(!f)return;
    const item={name:f.name,type:f.type,size:f.size,url:''};
    if(f.type.startsWith('image/')){
      const fr=new FileReader();
      fr.onload=()=>{item.url=fr.result;sha256File(f).then(h=>openProductConfirm(item,h));};
      fr.readAsDataURL(f);
    } else {
      state.attachments.push(item);renderAttachChips();renderProductBar();toast('已添加附件：'+f.name);
    }
  });
  function renderAttachChips(){
    const box=$('#attachChips');if(!box)return;
    box.innerHTML=state.attachments.map((a,i)=>'<span class="attach-chip">'+(a.url?'<img src="'+a.url+'" alt="">':'')+esc(a.name)+'<button data-remove-attach="'+i+'">×</button></span>').join('');
  }

  /* 当前茶品条 */
  function renderProductBar(){
    const box=$('#currentProduct');if(!box)return;
    const p=PRODUCTS[state.product];const open=box.classList.contains('open');
    const img=p.img?'<img src="'+p.img+'" alt="">':'<span class="cp-noimg">缺<br>图</span>';
    box.innerHTML='<div class="cp-main">'+img+'<div><b>'+p.name+'</b><small>'+p.spec+(state.theme?' · 活动主题：'+state.theme:'')+'</small></div><button class="cp-toggle" data-product-toggle>详情 '+(open?'⌃':'⌄')+'</button><button class="cp-toggle" data-product-switch>切换茶品</button></div>'+
      '<div class="cp-meta"><div><span>渠道</span><b>'+(p.id==='puer'?'办公室 / 餐后 / 差旅':'门店 / 朋友圈 / 企业团购')+'</b></div><div><span>风格</span><b>'+(p.id==='puer'?'黑金质感 · 日常茶饮':'山间一盏 · 克制东方')+'</b></div><div><span>受众</span><b>'+(p.id==='puer'?'便携茶饮 / 礼赠':'送礼 / 自饮')+'</b></div><div><span>授权与版本</span><b>'+p.authorized+' · 当前任务 v1</b></div><div><span>素材许可</span><b>'+p.license.map(x=>({image:'图',video:'视频',copy:'文案'}[x])).join(' / ')+'</b></div><div><span>附件</span><b>'+(state.attachments.length?state.attachments.length+' 个':'无')+'</b></div><div><span>待补资料</span><b>'+(p.img?(p.license.includes('video')?'无':'视频授权'):'包装照 / 授权信息')+'</b></div><div><span>价格</span><b>'+p.price+'</b></div><div><span>活动主题</span><b>'+(state.theme||'未限定')+'</b></div></div>';
    if(open)box.classList.add('open');
  }

  /* 右侧作品台 */
  function setPanel(open){state.panelOpen=open;const shell=$('#chatShell');if(!shell)return;shell.classList.toggle('panel-open',open);const b=$('#workspaceToggle');if(b)b.textContent=open?'收起作品台':'展开作品台';if(open)renderPanel()}
  function renderPanel(){
    const box=$('#panelBody');if(!box)return;
    const last=state.versions[0];
    let cur='';
    if(last){
      cur='<div class="panel-work">'+(last.img?'<img src="'+last.img+'" alt="">':(last.video?'<video src="'+VIDEO.src+'" poster="'+VIDEO.poster+'" controls muted></video>':'<div class="panel-text">'+esc(last.text||'')+'</div>'))+'<div class="pw-info"><b>'+last.title+'</b><small>'+last.desc+'</small><div class="panel-actions">'+(last.downloadPath?'<button class="btn sm primary" data-download-asset="'+last.downloadPath+'" data-download-name="'+last.title+'">下载当前作品 ↓</button>':'')+'<button class="btn sm" data-download-audit-zip>下载审核包（zip）</button></div></div></div>';
    } else cur='<div class="panel-note">完成结果会出现在对话下方，也可以在这里查看版本与批量下载。</div>';
    const hist=state.versions.slice(1).map((v,i)=>'<button class="panel-version" data-panel-scroll="'+(v.msgId||'')+'">'+(v.img?'<img src="'+v.img+'" alt="">':'<span class="thumb-ico">'+(v.ico||'稿')+'</span>')+'<span><b>'+v.title+'</b><small>'+v.desc+'</small></span></button>').join('');
    box.innerHTML=cur+'<div class="panel-history"><h4>历史版本 / 本任务</h4>'+(hist||'<div class="panel-note">本次任务只有当前这一版结果。</div>')+'</div><div class="panel-note">右栏与中间引用同一作品；在任一侧操作都会同步到当前任务，不重复生成。</div>';
  }

  /* 消息 */
  function appendUser(text, attachments){
    const feed=$('#workFeed');if(!feed)return null;
    const wrap=document.createElement('div');wrap.className='msg me';wrap.dataset.msgid='m'+Date.now()+Math.random();
    const b=document.createElement('div');b.className='bubble';b.textContent=text;wrap.appendChild(b);
    if(attachments&&attachments.length){const at=document.createElement('div');at.className='msg-attaches';attachments.forEach(a=>{if(a.url)at.innerHTML+='<img src="'+a.url+'" alt="'+esc(a.name)+'">';else at.innerHTML+='<span class="attach-pill">'+esc(a.name)+'</span>'});wrap.appendChild(at)}
    feed.appendChild(wrap);feed.scrollTop=feed.scrollHeight;return wrap;
  }
  function appendAssistant(text, resultHtml, meta){
    const feed=$('#workFeed');if(!feed)return null;
    const wrap=document.createElement('div');wrap.className='msg ai';wrap.dataset.msgid='m'+Date.now()+Math.random();
    const who=document.createElement('div');who.className='who';who.textContent='✦ '+AGENTS[state.agent].name;wrap.appendChild(who);
    if(text){const b=document.createElement('div');b.className='bubble';b.textContent=text;wrap.appendChild(b)}
    if(resultHtml){const ri=document.createElement('div');ri.className='result-inline';ri.innerHTML=resultHtml;wrap.appendChild(ri)}
    feed.appendChild(wrap);
    requestAnimationFrame(()=>{feed.scrollTop=Math.max(0,wrap.offsetTop-10)});
    if(meta){state.versions.unshift(Object.assign({msgId:wrap.dataset.msgid},meta));renderPanel();}
    return wrap;
  }
  function resetFeed(){$('#workFeed').innerHTML=''}
  function agentReply(agent,prompt){
    const p=prompt||'';
    if(agent==='painter'){
      const p=PRODUCTS[state.product],imgs=imagesForProduct();
      if(!p.img)return '这次做「'+(state.theme||'')+'」海报，但当前茶品「'+p.name+'」还没有可用包装照与档案；请先上传包装照或改选已建档茶品，不会默认替换成其他茶。';
      if(!imgs.length)return '已确认'+p.name+'的包装照。下方实时图生图工作流会用这张包装照生成商品图；确认授权后点「开始图生图」，不会借用其他茶品的图。';
      return '已收到。沿用'+p.name+'的真实包装、品牌与商品文字，先给您 '+imgs.length+' 张商品图，可分别预览、选中和下载；也可继续用实时图生图追加新图。';
    }
    if(agent==='director'){
      const p=PRODUCTS[state.product],imgs=imagesForProduct();
      if(!p.license.includes('video'))return '「'+p.name+'」的素材许可不含视频，不能生成或下载视频；只能使用已授权的图 / 文案。';
      if(!p.videoAsset)return '「'+p.name+'」已获视频许可。下方实时图生视频工作流会以所选图为参考生成竖屏成片；确认授权后点「开始图生视频」，不会借用其他茶品的成片。';
      const sel=imgs[Math.min(state.selectedImage,imgs.length-1)];
      return '已选参考图第 '+(Math.min(state.selectedImage,imgs.length-1)+1)+' 张（'+(sel?sel.name:'')+'）。当前可查看本商品成片或已有工作流产物；需按这张图重新出片，可用下方实时图生视频；茶品与授权已核对。';
    }
    if(agent==='writer')return '先按您说的渠道写，不改品牌口径。中间可直接修改、复制、下载文稿；发布和排期需先授权渠道。';
    if(agent==='strategist')return '已读取'+PRODUCTS[state.product].name+'档案，先给一版可执行的销售计划；客户联系会先请您确认，只处理已授权客户。';
    if(agent==='tea')return '按内部服务规范与已授权资料整理，每处依据标明来源与版本；AI 创意建议单独列出，普通茶饮不承诺治疗效果。';
    if(agent==='guard')return '我已检查这段原文。风险、证据缺口与改稿放在下面；不直接承诺可以发布。';
    if(agent==='chief'){if(/安排一下|春节|卖|营销包/.test(p))return '好的东家。先读取已授权的商品档案和图片；下面先给您任务清单、预计费用和时间，确认后再执行。';return '东家，这件事我先确认一下：您想先拿到什么结果？确认后我再安排伙计。'}
    return '收到，东家。';
  }

  function openWork(agent,step,prompt,opts){
    if(!isLoggedIn()){openLogin({type:'prompt',text:prompt||''});return;}
    if(!AGENTS[agent])agent='chief';opts=opts||{};state.task=null;
    state.agent=agent;state.step=step||DEFAULT_STEP[agent];
    if(prompt){state.prompt=prompt;parseContext(prompt)}
    if(agent==='writer'){state.channel=['moments','xhs','live'].includes(state.step)?state.step:'moments'}
    go('work');if(window.innerWidth<=900)document.body.classList.add('chat-mode');
    $('#wrAvatar').src=AGENTS[agent].img;$('#wrAvatar').alt=AGENTS[agent].name;
    $('#workTitle').textContent=AGENTS[agent].name;$('#workSub').textContent=AGENTS[agent].role;
    setPanel(false);resetFeed();renderProductBar();
    if(prompt){appendUser(prompt,state.attachments)}
    const reply=agentReply(agent,prompt);
    const result=resultFor(agent,state.step);
    appendAssistant(reply,result.html,result.meta);
  }
  function resultFor(agent,step){
    if(agent==='painter')return {html:painterResult(),meta:{title:PRODUCTS[state.product].name+' · 商品图',desc:'丹青画师 · 图片 4 张',img:PRODUCTS[state.product].img||'',downloadPath:PRODUCTS[state.product].img||''}};
    if(agent==='director')return {html:directorResult(),meta:{title:'带货短视频 · 竖屏 30 秒',desc:'茶影导演 · '+VIDEO.spec,video:true,img:VIDEO.poster,downloadPath:VIDEO.src}};
    if(agent==='writer')return {html:writerResult(),meta:{title:'文案 · '+({moments:'朋友圈',xhs:'小红书',live:'直播话术'}[state.channel]),desc:'文案先生 · 可直接修改',ico:'文',text:wtext(state.channel)}};
    if(agent==='strategist')return {html:strategistResult(),meta:{title:'春节销售计划',desc:'生意军师 · 1 份计划',ico:'划'}};
    if(agent==='tea')return {html:teaResult(),meta:{title:'冬至茶会方案',desc:'茶养先生 · 8 人 / 90 分钟',ico:'茶'}};
    if(agent==='guard')return {html:step==='done'?doneResult():guardResult(),meta:{title:step==='done'?'交付清单':'宣传审核记录',desc:'把关掌柜 · 已检查',ico:'审'}};
    if(agent==='chief')return {html:chiefResult(),meta:{title:'福鼎白茶 · 春节销售',desc:'大掌柜 · 任务编排',ico:'掌'}};
    return {html:'',meta:null};
  }

  /* ---------- 五坊任务与身份联动 ---------- */
  function workshopName(id){const w=WORKSHOPS.find(x=>x.id===id);return w?w.name:'扩展任务'}
  function agentName(agent){return AGENTS[agent]?AGENTS[agent].name:'大掌柜'}
  function acctKey(base){return base+'_'+(auth.phone||'guest')}
  function loadStore(){
    if(!auth.phone){state.recent=[];state.favs=[];return}
    try{state.recent=JSON.parse(localStorage.getItem(acctKey('czg_v12_recent'))||'[]')||[]}catch(e){state.recent=[]}
    try{state.favs=JSON.parse(localStorage.getItem(acctKey('czg_v12_favs'))||'[]')||[]}catch(e){state.favs=[]}
  }
  function saveStore(){if(!auth.phone)return;try{localStorage.setItem(acctKey('czg_v12_recent'),JSON.stringify(state.recent.slice(0,8)));localStorage.setItem(acctKey('czg_v12_favs'),JSON.stringify(state.favs))}catch(e){}}
  function markRecent(id){state.recent=[id].concat(state.recent.filter(x=>x!==id)).slice(0,8);saveStore()}
  function draftKey(){return 'czg_v12_draft_'+(auth.phone||'guest')}
  function saveDraft(){if(!auth.phone)return;try{localStorage.setItem(draftKey(),$('#workInput')?$('#workInput').value:'')}catch(e){}}
  function loadDraft(){try{const d=localStorage.getItem(draftKey())||'';const w=$('#workInput');if(w&&!w.value&&d)w.value=d}catch(e){}}
  function taskStatusLabel(t){
    if(t.kind==='audit')return '开始制作';
    if(['t01','t02','t03','t12'].includes(t.id))return '查看已有素材';
    if(t.id==='t25')return '待补资料';
    if(t.id==='brandfilm')return '暂未开放';
    return '使用模板';
  }
  function taskPreview(t){
    if(t.id==='t01')return '<span class="tc-thumb"><img src="assets/tea-photos/desk.jpg" alt=""></span><span>商品主图与场景图 · 4 张现有</span>';
    if(t.id==='t02')return '<span class="tc-thumb"><img src="assets/tea-photos/front.jpg" alt=""></span><span>竖屏 30 秒 · 现有成片</span>';
    if(t.id==='t03')return '<span class="tc-thumb"><img src="assets/tea-photos/mountain.jpg" alt=""></span><span>按渠道尺寸导出海报</span>';
    if(t.id==='t04')return '<span class="tc-quote">“今年送礼，想送一段坐下来喝茶的时间。”</span>';
    if(t.id==='t10')return '<span class="tc-metric">预算 3 万 · 80 份 · ¥198 起</span>';
    if(t.id==='t17')return '<span class="tc-metric">8 人 · 90 分钟 · 白茶</span>';
    return esc(t.deliver);
  }
  function taskCard(t){
    const on=state.favs.includes(t.id);
    return '<article class="task-card" role="button" tabindex="0" data-task-id="'+t.id+'"><div class="tc-top"><span class="tc-no">'+t.no+'</span><span class="pill '+(taskStatusLabel(t)==='待补资料'||taskStatusLabel(t)==='暂未开放'?'wait':'done')+'">'+taskStatusLabel(t)+'</span><button class="tc-fav'+(on?' on':'')+'" data-fav="'+t.id+'" title="收藏">'+(on?'★':'☆')+'</button></div><b>'+esc(t.title)+'</b><p class="tc-preview">'+taskPreview(t)+'</p><div class="tc-foot"><small>'+agentName(t.agent)+' · '+esc(t.q.slice(0,16))+'…</small><span class="tc-arrow">→</span></div></article>';
  }
  function renderWsChips(){
    const rec=$('#wsRecent');
    if(rec)rec.innerHTML='<span>最近使用</span>'+(state.recent.length?state.recent.slice(0,5).map(id=>{const t=TASK_MAP[id];return t?'<button class="ws-chip" data-task-id="'+id+'">'+t.no+' '+esc(t.title)+'</button>':''}).join(''):'<span class="ws-chip" style="opacity:.7">暂无，点一个任务开始</span>');
    const wrap=$('#wsFavWrap');
    if(wrap)wrap.innerHTML=state.favs.length?'<div class="ws-fav"><b>我的收藏</b>'+state.favs.map(id=>{const t=TASK_MAP[id];return t?'<button class="ws-chip" data-task-id="'+id+'"><span class="star">★</span> '+t.no+' '+esc(t.title)+'</button>':''}).join('')+'</div>':'';
  }
  function renderWorkshops(q){
    const box=$('#workshopList');if(!box)return;
    const kw=(q||'').trim().toLowerCase();
    renderWsChips();
    const extra={t24:'库存 清库存 周转 补货 动销 看仓',t09:'同城 邀约 获客 到店',t15:'回访 老客 试饮客 补茶',t10:'团购 企业 报价 交期 预算',t17:'茶会 茶席 品鉴会 人数 时长',t07:'新品 上市 发布 渠道',t12:'授权 推广 渠道 推广包',ip:'个人IP 个人 IP 账号 简介 定位 头像',service:'茶养服务 接待 记录 回访',event:'门店 活动 品鉴 招募',brandfilm:'品牌 短片 分镜',recruit:'招商 代理 政策',t03:'海报 节庆 门店 尺寸',t22:'审核 风险 违规 合规',t23:'晨报 经营 异常 待办',t25:'验货 批次 证据',t26:'审评 风味 盲评'};
    let html='';
    WORKSHOPS.forEach(w=>{
      const list=TASKS.filter(t=>t.workshop===w.id&&(!kw||(t.title+t.deliver+t.q+t.no+agentName(t.agent)+' '+w.name+' '+(extra[t.id]||'')+' '+(t.out?JSON.stringify(t.out):'')).toLowerCase().includes(kw)));
      if(!list.length)return;
      html+='<div class="workshop-block"><div class="workshop-head"><h3>'+w.name+'</h3><span class="no">'+w.range+'</span><span class="ws-sub">'+(w.id==='ext'?'组合任务与扩展能力，不计入 26 项专业能力':'选一件您想办的事')+'</span></div><div class="task-cards">'+list.map(taskCard).join('')+'</div></div>';
    });
    if(!html)html='<div class="card"><div class="card-b"><b>没有找到相关任务</b><p class="note">换个关键词，例如：回访、茶会、库存、海报、审核、陪练。</p></div></div>';
    box.innerHTML=html;
  }
  function taskParams(task,text){
    const base=(state.task===task.id&&state.params)?state.params:{};
    const t=(text||'').trim();const p=Object.assign({},base,{prompt:t||task.prompt});
    const num=(re,d)=>{const m=t.match(re);return m?parseFloat(m[1]):(p[re._k]!==undefined?p[re._k]:d)};
    let m;
    if((m=t.match(/(\d+)\s*(?:人|位)/)))p.people=+m[1];
    else if(p.people===undefined&&task.kind==='meeting')p.people=8;
    if((m=t.match(/(\d+)\s*(?:分钟|min)/)))p.minutes=+m[1];
    else if(p.minutes===undefined&&task.kind==='meeting')p.minutes=90;
    if((m=t.match(/岩茶|肉桂|白茶|普洱|熟普|红茶|乌龙|绿茶/)))p.tea=m[0];
    else if(!p.tea&&task.kind==='meeting')p.tea='白茶';
    if((m=t.match(/周六|周日|周一|周二|周三|周四|周五|周末|今天|明天|冬至|春节/)))p.day=m[0];
    else if(!p.day&&task.kind==='meeting')p.day='冬至';
    if(task.kind==='groupbuy'){
      if((m=t.match(/预算\s*([0-9.]+)\s*万/)))p.budget=Math.round(parseFloat(m[1])*10000);
      else if((m=t.match(/预算\s*([0-9,]+)\s*元?/)))p.budget=parseInt(m[1].replace(/,/g,''),10);
      if((m=t.match(/(\d+)\s*份/)))p.qty=+m[1];
      if((m=t.match(/(\d{1,2}月\d{1,2}日)/)))p.date=m[1];
      if((m=t.match(/(?:运费|配送费|定制费|额外费用|费用)\s*([0-9,]+)\s*元?/)))p.fees=parseInt(m[1].replace(/,/g,''),10);
      if(p.fees===undefined)p.fees=0;
      if(p.budget===undefined)p.budget=30000;if(p.qty===undefined)p.qty=80;if(!p.date)p.date='12月26日';
    }
    if(task.kind==='local'){
      p.shop='有间茶馆';
      if((m=t.match(/([\u4e00-\u9fa5]{2,8}(?:商圈|区|街|店))/)))p.area=m[1];
      if(!p.area)p.area='市中心商圈';if(!p.day)p.day='本周末';
    }
    if(task.kind==='stock'){if(!p.batch)p.batch='云岫白茶 YX01 / 冬日茶礼礼盒';}
    if(task.kind==='callback'){if(!p.group)p.group='试饮客 / 老客补茶';}
    if(task.kind==='ip'){if(!p.name)p.name='秦老板';if(!p.position)p.position='茶养师';}
    if(task.kind==='service'){if(!p.people)p.people=3;if(!p.scene)p.scene='下午场';if(!p.peo)p.note='一位不喝咖啡因';}
    if(task.kind==='event'){if(!p.people)p.people=8;if(!p.budget)p.budget=600;}
    if(task.kind==='brandfilm'){if(!p.seconds)p.seconds=60;}
    const shortMap={poster:'茶礼海报 · 单张 3:4',image:'4 张商品图',video:'竖屏 30 秒',meeting:(p.people+' 人 / '+p.minutes+' 分钟 / '+p.tea),groupbuy:(p.qty+' 份 / '+p.date),local:(p.shop+' · '+p.area),stock:'补货与清库存',callback:'试饮客 / 老客补茶',ip:(p.name+' · '+p.position),service:(p.people+' 位客人 · '+p.scene),event:(p.people+' 人 · 预算 '+p.budget),brandfilm:(p.seconds+' 秒 · 分镜'),price:'三种回复',advice:'预算 300 元',launch:'云岫白茶 · 上市计划',recruit:'云岫白茶 · 政策草案',promo:'按授权范围'}
    p.short=shortMap[task.kind]||task.title;
    return p;
  }
  function taskCtx(task,p){
    const c=[];
    if(task.kind==='meeting')c.push(p.people+' 人',p.minutes+' 分钟',p.tea,p.day);
    if(task.kind==='groupbuy')c.push('预算 ¥'+Number(p.budget).toLocaleString(),p.qty+' 份',p.date+' 交期',(Number(p.fees)?'额外费用 ¥'+Number(p.fees).toLocaleString():'额外费用未计'));
    if(task.kind==='local')c.push(p.shop,p.area,p.day);
    if(task.kind==='stock')c.push(p.batch);
    if(task.kind==='callback')c.push(p.group);
    if(task.kind==='ip')c.push(p.name+' · '+p.position);
    if(task.kind==='service')c.push(p.people+' 位客人',p.scene);
    if(task.kind==='event')c.push(p.people+' 人','预算 ¥'+p.budget);
    if(task.kind==='brandfilm')c.push(p.seconds+' 秒');
    c.push('任务 '+task.no);
    return '<div class="ctx-line">'+c.map(x=>'<span>'+esc(String(x))+'</span>').join('')+'<span>原话：'+esc((p.prompt||'').slice(0,60))+'</span></div>';
  }
  function taskHead(task,p,desc,actions){
    return '<div class="ws-head"><div><span class="eyebrow">'+agentName(task.agent)+' · '+workshopName(task.workshop)+' · '+task.no+'</span><h3>'+esc(task.title)+' · '+esc(p.short||task.deliver)+'</h3><p>'+desc+'</p></div><div class="ws-actions">'+(actions||'<button class="btn sm" data-download-task>下载文稿 ↓</button>')+'</div></div>'+taskCtx(task,p);
  }
  function posterTaskResult(task,p){
    const prod=PRODUCTS[state.product];
    if(!prod.img||!prod.license.includes('image'))return '<div class="ws-head"><div><span class="eyebrow">丹青画师 · 营销创作坊 · 03</span><h3>营销海报 · '+(state.theme?state.theme+' · ':'')+prod.name+'</h3><p>单张海报，按渠道尺寸导出；当前没有「'+prod.name+'」的可用包装照与图片许可，不出图，也不借用其他茶品。</p></div></div><div class="missing-box"><b>缺少：真实包装照 / 图片授权</b><p>当前茶品：'+prod.name+'（'+prod.spec+'）。请先建档并上传包装照，或改选已建档茶品；不会默认替换成云岫白茶。</p><div class="btn-row"><button class="btn sm primary" data-upload-cta>上传包装照</button><button class="btn sm" data-product-switch>改选已建档茶品</button></div></div>';
    const img=state.product==='cloud'?'assets/work-3.jpg':(state.product==='puer'?'assets/real/puer/02_主图_品牌主视觉.png':prod.img);
    const desc='只做一张海报：'+ (p.prompt||'春节茶礼') +'。可选 3:4、1:1、9:16 三种渠道尺寸，不走新品上市全流程。';
    return taskHead(task,p,desc,'<button class="btn sm" data-download-asset="'+img+'" data-download-name="'+esc(prod.name)+'-茶礼海报-3x4.jpg">下载海报 ↓</button><button class="btn sm primary" data-step-go="audit">送把关掌柜审核 →</button>')+
      '<div class="poster-single"><div class="ps-img"><img src="'+img+'" alt="茶礼海报"></div><div class="ps-side"><div class="plan-box"><h4>交付规格</h4><ul class="promo-list"><li>3:4 · 1080×1440 · 默认主版</li><li>1:1 · 1080×1080 · 朋友圈 / 电商</li><li>9:16 · 1080×1920 · 竖屏投放</li></ul></div><div class="size-chips"><span class="size-chip on">3:4 主版</span><span class="size-chip">1:1 方版</span><span class="size-chip">9:16 竖版</span></div><div class="task-note">仅生成单张海报与对应尺寸；不生成上市计划、视频或整套素材。发布前仍需核对授权渠道。</div></div></div>';
  }
  function meetingTaskResult(task,p){
    const n=p.people||8,mins=p.minutes||90,tea=p.tea||'白茶',day=p.day||'冬至';
    const b=[0,.12,.35,.68,1].map(x=>Math.round(mins*x));
    const rows=[['入席 · 问偏好',b[0],b[1],'确认称呼、偏好与忌口；说明无茶选项'],['观干茶 · 闻香',b[1],b[2],'介绍 '+tea+' 的产区与工艺，不夸大年份'],['主泡 · 对照品饮',b[2],b[3],'两种冲泡对照；只讲真实汤色与口感'],['交流 · 自愿预约',b[3],b[4],'收集反馈；不推销、不追问隐私']];
    const flows=rows.map(r=>'<tr><td>'+String(r[1]).padStart(2,'0')+'–'+String(r[2]).padStart(2,'0')+' 分钟</td><td><b>'+r[0]+'</b></td><td>'+r[3]+'</td></tr>').join('');
    return taskHead(task,p,'按您给的 '+n+' 人、'+mins+' 分钟与 '+tea+' 重新排程；人数、时长和茶品已带进日程与物料。','<button class="btn sm" data-download-task>下载方案文稿 ↓</button><button class="btn sm primary" data-step-go="audit">送把关掌柜审核 →</button>')+
      '<div class="tea-grid"><div class="tea-box"><h4>服务前准备</h4><ul><li>确认 '+n+' 位客人人数与饮茶偏好</li><li>确认无咖啡因 / 无茶选项</li><li>核对茶品批次与真实包装</li><li>时段：'+day+' · '+mins+' 分钟</li></ul></div><div class="tea-box"><h4>器具物料</h4><ul><li>品茗杯 '+(n*2)+' 只 · 盖碗 2 只</li><li>公道杯 · 饮用水 · 温水壶</li><li>干茶盘 · 茶巾 · 纸笔</li><li>清淡茶点（AI 建议：米糕）</li></ul></div><div class="tea-box"><h4>标准依据</h4><ul><li>内部服务规范 v1.0（正式标准编号与条款待核实）</li><li>不以饮茶替代诊疗</li><li>不承诺治疗效果</li></ul></div><div class="tea-box"><h4>AI 创意建议</h4><ul><li>主泡茶：'+tea+'</li><li>主持串词与茶点搭配</li><li>回访表：口味偏好 / 是否再次预约</li></ul></div></div>'+
      '<div class="task-sec task-wide" style="margin-top:12px"><h4>'+mins+' 分钟日程</h4><table class="mini-table"><thead><tr><th>时间</th><th>环节</th><th>要点</th></tr></thead><tbody>'+flows+'</tbody></table></div>';
  }
  function groupBuyResult(task,p){
    const budget=Number(p.budget)||30000,qty=Number(p.qty)||80,date=p.date||'12月26日',fees=Number(p.fees)||0;
    const G={name:'冬日茶礼 · 双罐礼盒',price:298,stock:24},T={name:'云岫 · 福鼎白茶 100g',price:198,stock:60};
    const money=n=>'¥'+Number(n).toLocaleString();
    const head=taskHead(task,p,'先校验预算、库存与额外费用，再给可行组合；不能交付时说明缺口与替代方案，不承诺未确认的交期。');
    let best=null;
    for(let g=Math.min(G.stock,qty);g>=0;g--){const t=qty-g;if(t<0)continue;const cost=g*G.price+t*T.price+fees;if(cost<=budget&&t<=T.stock){best={g:g,t:t,cost:cost};break;}}
    let gB=Math.floor((budget-fees-qty*T.price)/(G.price-T.price));
    gB=Math.max(0,Math.min(Math.min(G.stock,qty),gB));
    const tB=qty-gB,costB=gB*G.price+tB*T.price+fees;
    const stockTotal=G.stock+T.stock,short=Math.max(0,qty-stockTotal);
    const teaShortB=Math.max(0,tB-T.stock);
    const per=qty>0?budget/qty:0;
    if(per<198){
      const maxQty=Math.floor((budget-fees)/198);
      return head+'<div class="task-note" style="border-color:var(--v-seal)"><b>预算不可行：每份预算 '+money(Math.round(per))+'，低于现有商品最低单价 ¥198'+((fees)?'，且已计入额外费用 '+money(fees):'')+'。</b></div>'+
        '<div class="task-grid" style="margin-top:12px"><div class="task-sec task-wide"><h4>三条可选路径</h4><table class="mini-table"><thead><tr><th>路径</th><th>计算</th><th>结论</th></tr></thead><tbody>'+
        '<tr><td><b>保留 '+qty+' 份</b></td><td>寻找单价 ≤ '+money(Math.round(per))+' 的已核实商品</td><td>当前没有已核实商品，标注「待询价」；不虚构商品</td></tr>'+
        '<tr><td><b>保留现有商品</b></td><td>按 ¥198 单价，最多 '+maxQty+' 份，货款 '+money(maxQty*198)+'</td><td>余 '+money(Math.max(0,budget-fees-maxQty*198))+'；份数从 '+qty+' 降到 '+maxQty+'</td></tr>'+
        '<tr><td><b>调整预算</b></td><td>'+qty+' 份 × ¥198'+(fees?' ＋ 费用 '+money(fees):'')+'</td><td>至少 '+money(qty*198+fees)+'（未计运费、定制费时按 0 计）</td></tr></tbody></table></div>'+
        '<div class="task-sec"><h4>交期与费用</h4><ul><li>交期要求：'+esc(date)+'；能否按期交付待确认，不承诺</li><li>额外费用（运费 / 定制）：'+(fees?money(fees):'未计入，按 0 计算')+'</li><li>库存：礼盒 '+G.stock+' 盒 · 白茶 '+T.stock+' 罐（示例档案）</li></ul></div></div>';
    }
    const rows=[];
    if(best){
      rows.push('<tr><td>库存与预算内可行组合</td><td>'+best.g+' × 礼盒 ＋ '+best.t+' × 白茶</td><td>'+money(best.g*G.price)+' ＋ '+money(best.t*T.price)+' ＝ '+money(best.cost)+'</td><td class="ok">可行：预算内，库存满足</td></tr>');
    }
    rows.push('<tr><td>按预算尽量配礼盒</td><td>'+gB+' × 礼盒 ＋ '+tB+' × 白茶</td><td>'+money(gB*G.price)+' ＋ '+money(tB*T.price)+(fees?' ＋ 费用 '+money(fees):'')+' ＝ '+money(costB)+'</td><td>'+(costB<=budget?'预算内':'超预算 '+money(costB-budget))+'；'+(teaShortB>0?'白茶库存缺 '+teaShortB+' 罐':'库存满足')+'</td></tr>');
    rows.push('<tr><td>只用现货</td><td>'+Math.min(G.stock,qty)+' × 礼盒 ＋ '+Math.min(T.stock,Math.max(0,qty-Math.min(G.stock,qty)))+' × 白茶</td><td>合计 '+Math.min(stockTotal,qty)+' 份</td><td>'+(short>0?'缺 '+short+' 份，需补货、换品或减量':'库存可满足')+'</td></tr>');
    const gaps=[];
    if(!best)gaps.push('当前预算与库存组合下没有完全可行的方案');
    if(costB>budget)gaps.push('预算差 '+money(costB-budget));
    if(teaShortB>0)gaps.push('白茶需补 '+teaShortB+' 罐（现有 '+T.stock+' 罐）');
    if(short>0)gaps.push('现货合计 '+stockTotal+' 份，缺 '+short+' 份');
    if(fees>0)gaps.push('已计入额外费用 '+money(fees)+'（运费/定制以确认时为准）');
    else gaps.push('运费与定制费未计入，需另行确认');
    const reply='按现有两款茶，'+qty+' 份要控制在 '+money(budget)+' 内，最多可配 '+gB+' 份礼盒'+
      (teaShortB>0?'；另需补 '+teaShortB+' 罐白茶':'')+
      (fees?('；已暂计 '+money(fees)+' 费用'):'；还未计运费和定制费')+
      '，且 '+esc(date)+' 前能否备齐还要确认。您想先确认补货，还是换一款现货？';
    return head+'<div class="task-grid"><div class="task-sec task-wide"><h4>预算 / 库存 / 费用校验</h4><table class="mini-table"><thead><tr><th>方案</th><th>组合</th><th>计算</th><th>业务判断</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
      '<div class="task-note">预算 '+money(budget)+' · 份数 '+qty+' · 交期 '+esc(date)+' · 额外费用 '+(fees?money(fees):'未计')+'；库存为示例档案（礼盒 '+G.stock+' / 白茶 '+T.stock+'），以确认时为准。</div></div>'+
      '<div class="task-sec"><h4>缺口与替代</h4><ul>'+gaps.map(x=>'<li>'+esc(x)+'</li>').join('')+'<li>交期与库存锁定需人工确认，不自动承诺</li></ul></div>'+
      '<div class="task-sec"><h4>建议回复</h4><p class="task-note">“'+reply+'”</p></div></div>';
  }
  function localResult(task,p){
    return taskHead(task,p,'面向 '+p.area+'，把到店理由、30 秒短视频脚本和预约方式一次写清。')+
      '<div class="task-grid"><div class="task-sec"><h4>到店理由</h4><ul><li>先喝一杯再决定：'+p.day+' 门店试饮</li><li>主推：云岫 · 福鼎白茶（已授权）</li><li>到店礼：前 8 位到店可留一盏茶</li></ul></div><div class="task-sec"><h4>预约方式</h4><ul><li>私信 / 门店微信回复“喝茶”</li><li>留下称呼与人数，方便备杯</li><li>不要求填写手机号等隐私信息</li></ul></div><div class="task-sec task-wide"><h4>30 秒同城短视频脚本</h4><table class="mini-table"><thead><tr><th>时间</th><th>画面</th><th>口播</th></tr></thead><tbody><tr><td>00–03</td><td>茶馆门口与茶席</td><td>“'+p.area+'，周末留了一席茶。”</td></tr><tr><td>03–15</td><td>真实包装 + 冲泡汤色</td><td>“先喝，再决定带哪一罐回家。”</td></tr><tr><td>15–25</td><td>门店环境与茶点</td><td>“8 个位置，坐下慢慢喝。”</td></tr><tr><td>25–30</td><td>预约方式字卡</td><td>“私信回复：喝茶。”</td></tr></tbody></table></div><div class="task-sec"><h4>发布节奏</h4><ul><li>'+p.day+' 前 2 天发短视频</li><li>前一天发朋友圈 + 预约提醒</li><li>活动当天发到店现场</li></ul></div></div>';
  }
  function callbackResult(task,p){
    return taskHead(task,p,'分为试饮客与老客补茶两组；只生成草稿和跟进时间，不自动发送，客户范围以授权记录为准。')+
      '<div class="task-grid"><div class="task-sec"><h4>试饮客（3 天内）</h4><div class="draft-box">那天您喝的是山间晨光。汤色还合口吗？如果喜欢清淡一些，这周有空来坐，我再泡一盅新的。</div><div class="task-note">建议跟进：明天上午 · 不附链接 · 需您确认后发送</div></div><div class="task-sec"><h4>老客补茶（约 60 天）</h4><div class="draft-box">上次的福鼎白茶应该快见底了。新批次已到店，还是按您喜欢的清淡口味给您留一罐？</div><div class="task-note">建议跟进：本周内 · 仅限已授权客户 · 不自动发送</div></div><div class="task-sec task-wide"><h4>时间建议</h4><ul><li>试饮客：试饮后第 3 天上午发第一条；2 天无回复不重复追</li><li>老客：按购买记录约 45–60 天提醒补茶</li><li>记录：客户称呼、偏好、下次跟进时间写入回访表</li></ul></div></div>';
  }
  function stockResult(task,p){
    return taskHead(task,p,'按批次列现存、近 30 天动销与可售天数；补货与去库存分开建议，不捏造销量。')+
      '<div class="task-sec task-wide"><h4>库存测算（示例数据）</h4><table class="mini-table"><thead><tr><th>批次</th><th>现存</th><th>近 30 天动销</th><th>可售天数</th><th>建议</th></tr></thead><tbody><tr><td>云岫白茶 YX01 · 100g</td><td>60 罐</td><td>90 罐</td><td>20 天</td><td><span class="pill done">建议补 40 罐</span></td></tr><tr><td>冬日茶礼 · 双罐礼盒</td><td>24 盒</td><td>8 盒</td><td>90 天</td><td><span class="pill wait">做清库存活动</span></td></tr></tbody></table></div><div class="task-grid" style="margin-top:12px"><div class="task-sec"><h4>补货</h4><ul><li>YX01 可售仅 20 天，按 30 天动销补 40 罐</li><li>先确认交期，再锁库存</li></ul></div><div class="task-sec"><h4>清库存</h4><ul><li>礼盒可售 90 天：做 2 罐装试饮组合</li><li>价格约束：不破建议零售价 ¥298</li><li>渠道：门店 + 企业茶礼</li></ul></div></div><div class="task-note">以上为示例库存与动销数据；正式使用前请接入真实后台，不使用无来源销量推算。</div>';
  }
  function priceResult(task,p){
    return taskHead(task,p,'给三种可直接回复的话术：先理解、再解释差异、最后给选择；不与客户争辩。')+
      '<div class="task-grid"><div class="task-sec"><h4>话术一 · 先确认需求</h4><div class="draft-box">您平时更常喝哪一种？我先帮您对一下口感，再决定哪一款更合适，不一定要选最贵的。</div></div><div class="task-sec"><h4>话术二 · 解释差异</h4><div class="draft-box">这款贵在产区和工艺，包装上写的是批次信息；我先给您泡一杯，您喝完再判断。</div></div><div class="task-sec"><h4>话术三 · 给替代方案</h4><div class="draft-box">如果是日常喝，我建议先试 100g 的白茶，价位更轻；送礼的话再考虑礼盒。</div></div><div class="task-sec"><h4>边界</h4><ul><li>不贬低其他品牌或茶品</li><li>不编造原价、折扣与年份</li><li>价格以当前茶品档案为准</li></ul></div></div>';
  }
  function adviceResult(task,p){
    return taskHead(task,p,'先确认口味与预算，再给 2 个选项和理由；不只看价格。')+
      '<div class="task-grid"><div class="task-sec task-wide"><h4>推荐结果</h4><table class="mini-table"><thead><tr><th>茶品</th><th>价位</th><th>适合谁</th><th>理由</th></tr></thead><tbody><tr><td>云岫 · 福鼎白茶 100g</td><td>¥198</td><td>日常自饮 / 轻送礼</td><td>汤色清亮、入口清甜，预算内更轻松</td></tr><tr><td>冬日茶礼 · 双罐礼盒</td><td>¥298</td><td>节日送礼</td><td>双罐装、礼盒形态，适合直接送人</td></tr></tbody></table></div><div class="task-sec"><h4>还需确认</h4><ul><li>送长辈、同事还是客户？</li><li>对方偏好清淡还是浓厚？</li><li>是否需要贺卡或手提袋？</li></ul></div><div class="task-sec"><h4>建议话术</h4><div class="draft-box">预算 300 元以内，如果想清甜一些，可以先看白茶；如果更看重礼盒形态，就看双罐礼盒。</div></div></div>';
  }
  function launchResult(task,p){
    return taskHead(task,p,'新品上市按卖点、排期、图文和渠道任务拆开；海报只是其中一项，不把整套上市缩成一张图。')+
      '<div class="task-grid"><div class="task-sec"><h4>上市卖点</h4><ul><li>产区与批次：按已登记资料如实写</li><li>口感：清甜、汤色与冲泡方式</li><li>场景：门店试饮 / 节日送礼</li></ul></div><div class="task-sec"><h4>渠道节奏</h4><ul><li>T-14：茶品档案与授权核对</li><li>T-10：门店试饮与朋友圈预热</li><li>T-7：电商详情页与短视频</li><li>T-1：渠道素材包与门店海报</li></ul></div><div class="task-sec"><h4>素材清单</h4><ul><li>商品图 4 张（已有）</li><li>竖屏带货视频 1 条</li><li>门店海报 1 张（3:4）</li><li>朋友圈 / 小红书文案</li></ul></div><div class="task-sec"><h4>待确认</h4><ul><li>上市日期与首发渠道</li><li>渠道授权范围</li><li>库存与供货价</li></ul></div></div><div class="task-note">任务 07 交付的是「上市计划与素材清单」；如需单张海报，请从任务 03 进入，不强制走完整上市流程。</div>';
  }
  function ipResult(task,p){
    const weeks=[['第 1 周 · 让人认识您',['我为什么从一杯白茶开始','茶养师每天在做什么','第一次来茶馆，怎么点茶']],['第 2 周 · 建立信任',['一分钟讲清白茶工艺','试饮时我最常问的三个问题','茶桌上的三个小礼节']],['第 3 周 · 展示服务',['一场 8 人茶会的准备清单','茶点怎么配不抢味','客人说“太贵”，我怎么答']],['第 4 周 · 邀请到店',['这个节气喝什么','周末留了一席茶','给老客的一封回访信']]];
    return taskHead(task,p,'个人 IP 是账号页，不是商品罐：给一句话定位、简介与 30 天选题；头像与封面可用本人职业照替换。','<button class="btn sm primary" data-download-asset="assets/ip-cover.jpg" data-download-name="个人IP-账号封面.jpg">下载账号封面 ↓</button>')+
      '<div class="profile-card"><img src="assets/r7.jpg" alt="职业形象"><div><b>'+esc(p.name)+' · '+esc(p.position)+'</b><p>「让每一杯茶，都有清楚的来处，也有坐下来喝的时间。」<br>服务本地茶友与送礼客户 · 12 年茶桌经验（示例）</p></div></div><div class="task-grid" style="margin-top:12px"><div class="task-sec"><h4>一句话定位</h4><ul><li>主定位：懂茶，也懂怎么把一杯茶讲清楚</li><li>备选：先试饮、再决定的茶养师</li><li>备选：本地茶友的节气茶单顾问</li></ul></div><div class="task-sec"><h4>简介模板</h4><p>我是'+esc(p.name)+'，在本地做茶养服务与茶馆接待。习惯先问口味，再选茶；先喝一杯，再决定带哪一罐回家。</p></div></div><div class="task-sec task-wide" style="margin-top:12px"><h4>30 天选题</h4><div class="topic-row">'+weeks.map(w=>'<div class="topic-card"><b>'+w[0]+'</b><ul>'+w[1].map(x=>'<li>'+x+'</li>').join('')+'</ul></div>').join('')+'</div></div>';
  }
  function serviceResult(task,p){
    return taskHead(task,p,'本次按服务对象、偏好与场景准备接待清单、服务记录和回访。')+
      '<div class="task-grid"><div class="task-sec"><h4>接待清单</h4><ul><li>客人：'+p.people+' 位，'+p.scene+'</li><li>偏好：清淡；'+p.note+'</li><li>备温水与无茶选项</li><li>确认来访时间与称呼</li></ul></div><div class="task-sec"><h4>服务记录</h4><ul><li>品尝茶品：福鼎白茶（已授权）</li><li>偏好：清甜 / 清淡</li><li>下次想试：岩茶（待补包装照与授权）</li><li>不记录与本服务无关的隐私</li></ul></div><div class="task-sec"><h4>回访</h4><ul><li>当天：感谢到访，发送茶品资料</li><li>3 天后：询问口感与是否需要再试</li><li>回访前先确认客户授权</li></ul></div><div class="task-sec"><h4>边界</h4><ul><li>普通茶饮不承诺疗效</li><li>不替客人做健康判断</li><li>服务记录仅用于本次接待</li></ul></div></div>';
  }
  function eventResult(task,p){
    return taskHead(task,p,'围绕门店周末品鉴活动，给目标、流程、招募与预算；与大型茶会方案分开。')+
      '<div class="task-grid"><div class="task-sec"><h4>活动目标</h4><ul><li>'+p.people+' 人小场，先试饮再加微信</li><li>主推云岫白茶，不现场强推</li><li>时间：本周末下午</li></ul></div><div class="task-sec"><h4>现场流程</h4><ul><li>0–10 分钟：入席与偏好记录</li><li>10–40 分钟：两种冲泡对照</li><li>40–60 分钟：交流与自愿预约</li></ul></div><div class="task-sec"><h4>招募物料</h4><ul><li>门店海报 1 张（3:4）</li><li>朋友圈招募文案 2 条</li><li>预约登记表（称呼 / 人数 / 偏好）</li></ul></div><div class="task-sec"><h4>预算 ¥'+p.budget+'</h4><ul><li>茶点与耗材：约 ¥180</li><li>茶品损耗：约 ¥200</li><li>物料打印：约 ¥60</li><li>预留：约 ¥160</li></ul></div></div>';
  }
  function brandfilmResult(task,p){
    return taskHead(task,p,'品牌短片先给分镜与拍摄清单；成片尚未生成，不拿现有竖屏带货片冒充品牌片。')+
      '<div class="task-grid"><div class="task-sec task-wide"><h4>'+p.seconds+' 秒品牌短片结构（横屏 16:9）</h4><table class="mini-table"><thead><tr><th>时间</th><th>画面</th><th>旁白</th></tr></thead><tbody><tr><td>0–'+Math.round(p.seconds*0.25)+'s</td><td>茶山晨雾 / 采茶手部</td><td>“一片叶子，先等一场山里的雾。”</td></tr><tr><td>'+Math.round(p.seconds*0.25)+'–'+Math.round(p.seconds*0.65)+'s</td><td>制茶 / 包装 / 茶汤</td><td>“再等一段时间，才有一盏清甜。”</td></tr><tr><td>'+Math.round(p.seconds*0.65)+'–'+p.seconds+'s</td><td>茶馆茶桌 / 举杯</td><td>“坐下来，把时间留给一杯茶。”</td></tr></tbody></table></div><div class="task-sec"><h4>拍摄清单</h4><ul><li>横屏 1920×1080 · 25fps</li><li>空镜：茶山、干茶、汤色、茶桌</li><li>特写：真实包装与冲泡动作</li><li>不用未授权音乐与影视素材</li></ul></div><div class="task-sec"><h4>当前状态</h4><ul><li>分镜与拍摄清单：已生成</li><li>品牌成片：尚未生成 / 尚未接入</li><li>确认分镜后再排期拍摄</li></ul></div></div>';
  }
  function recruitResult(task,p){
    return taskHead(task,p,'招商代理先明确授权边界、供货与支持；政策为讨论稿，以正式合同为准。')+
      '<div class="task-grid"><div class="task-sec"><h4>授权范围</h4><ul><li>可见区域：待定</li><li>可用素材：图 / 文案（视频另授权）</li><li>不得二次授权或跨区域窜货</li></ul></div><div class="task-sec"><h4>供货与零售</h4><ul><li>建议零售价：¥198 / ¥298</li><li>供货价与阶梯：待财务确认</li><li>不承诺区域独家，除非另签协议</li></ul></div><div class="task-sec"><h4>首单与支持</h4><ul><li>首单门槛：待定</li><li>提供产品培训与授权素材包</li><li>门店活动方案可按需生成</li></ul></div><div class="task-sec"><h4>合规</h4><ul><li>宣传不得承诺功效</li><li>价格与授权范围以合同为准</li><li>合同、发票、质检报告另行确认</li></ul></div></div>';
  }
  function brewResult(task,p){
    return taskHead(task,p,'按茶类给器具、水温与步骤；这里是通用冲泡建议，不替代产品标签说明。')+
      '<div class="task-grid"><div class="task-sec"><h4>器具</h4><ul><li>盖碗 1 只（110ml）</li><li>公道杯 · 品茗杯 · 温水壶</li><li>茶水比：约 5g / 110ml</li></ul></div><div class="task-sec"><h4>水温</h4><ul><li>白茶：约 85–90℃</li><li>岩茶：约 95–100℃</li><li>避免反复煮沸的水</li></ul></div><div class="task-sec"><h4>步骤</h4><ul><li>温杯后投茶，先闻干香</li><li>第一泡 10–15 秒，快出汤</li><li>第二泡起逐泡延长 5–10 秒</li><li>不闷泡，避免苦涩</li></ul></div><div class="task-sec"><h4>注意</h4><ul><li>不空腹饮浓茶</li><li>睡前优先低咖啡因选项</li><li>特殊人群遵医嘱</li></ul></div></div>';
  }
  function qaResult(task,p){
    return taskHead(task,p,'先给礼貌答复，再分「已授权标准依据」与「AI 创意建议」；普通茶饮不承诺疗效。')+
      '<div class="task-grid"><div class="task-sec task-wide"><h4>可直接回复</h4><div class="draft-box">晚上想喝白茶是可以的。建议从清淡一点的白茶开始，量少一些；如果担心影响睡眠，也可以换成温水或无咖啡因选项。您平时几点休息？</div></div><div class="task-sec"><h4>已授权标准依据</h4><ul><li>内部茶养服务规范 v1.0（正式标准编号与条款待核实）</li><li>普通茶饮不承诺治疗或保健功效</li><li>特殊人群（孕期、服药、儿童）建议先咨询医生</li></ul></div><div class="task-sec"><h4>AI 创意建议</h4><ul><li>可推荐 1 款清淡白茶，先少量试饮</li><li>备温水与无茶选项</li><li>不在晚间推荐浓度高的茶汤</li></ul></div></div>';
  }
  function genericTaskResult(task,p){
    const sections=(task.out||[]).map(sec=>'<div class="task-sec'+(sec.li.length>3?' task-wide':'')+'"><h4>'+esc(sec.h)+'</h4><ul>'+sec.li.map(li=>'<li>'+esc(li)+'</li>').join('')+'</ul></div>').join('');
    return taskHead(task,p,'按「'+esc(task.title)+'」直接给结果与下一步；未提供的条件按示例处理。')+'<div class="task-grid">'+sections+'</div><div class="task-note">任务编号 '+task.no+' · 归档到「'+workshopName(task.workshop)+'」。未接入实时数据的部分已标注；当前展示为方案稿。</div>';
  }
  function taskResult(task,p){
    if(task.kind==='image'){const im=imagesForProduct()[0];return {html:taskCtx(task,p)+painterResult(),meta:{title:task.title+' · 现有商品图',desc:'丹青画师 · '+PRODUCTS[state.product].name,img:im?im.src:'',downloadPath:im?im.src:''}};}
    if(task.kind==='video'){const pp=PRODUCTS[state.product];return {html:taskCtx(task,p)+directorResult(),meta:{title:task.title+' · 视频',desc:'茶影导演 · '+pp.name,video:true,img:VIDEO.poster,downloadPath:pp.videoAsset||''}};}
    if(task.kind==='poster'){const img=state.product==='cloud'?'assets/work-3.jpg':PRODUCTS[state.product].img;return {html:posterTaskResult(task,p),meta:{title:'茶礼海报 · 单张 3:4',desc:'丹青画师 · '+PRODUCTS[state.product].name,img:img||'',downloadPath:img||''}};}
    if(task.kind==='copy')return {html:taskCtx(task,p)+writerResult(),meta:{title:task.title+' · 文案',desc:'文案先生 · 可直接修改',ico:'文',text:wtext(state.channel)}};
    if(task.kind==='audit')return {html:taskCtx(task,p)+guardResult(),meta:{title:'宣传审核记录',desc:'把关掌柜 · '+PRODUCTS[state.product].name,ico:'审'}};
    if(task.kind==='promo')return {html:taskCtx(task,p)+promoResult(PRODUCTS[state.product].name),meta:{title:task.title+' · 推广包',desc:'大掌柜 · 按授权范围',img:PRODUCTS[state.product].img||'',downloadPath:PRODUCTS[state.product].img||''}};
    if(task.kind==='meeting')return {html:meetingTaskResult(task,p),meta:{title:'茶会方案 · '+p.people+' 人 '+p.minutes+' 分钟',desc:'茶养先生 · '+p.tea,ico:'茶'}};
    if(task.kind==='launch')return {html:launchResult(task,p),meta:{title:'新品上市计划',desc:'生意军师 · 卖点 · 排期 · 渠道',ico:'市'}};
    if(task.kind==='local')return {html:localResult(task,p),meta:{title:'同城邀约方案',desc:'生意军师 · 到店邀约',ico:'邀'}};
    if(task.kind==='groupbuy')return {html:groupBuyResult(task,p),meta:{title:'企业团购提案',desc:'生意军师 · '+p.qty+' 份 / '+p.date,ico:'团'}};
    if(task.kind==='callback')return {html:callbackResult(task,p),meta:{title:'老客回访草稿',desc:'生意军师 · 试饮客 / 老客',ico:'访'}};
    if(task.kind==='stock')return {html:stockResult(task,p),meta:{title:'看仓测算',desc:'生意军师 · 补货 / 清库存',ico:'仓'}};
    if(task.kind==='price')return {html:priceResult(task,p),meta:{title:'客户嫌贵 · 三种回复',desc:'生意军师 · 可直接使用',ico:'答'}};
    if(task.kind==='advice')return {html:adviceResult(task,p),meta:{title:'选茶顾问 · 推荐与理由',desc:'茶养先生 · 预算内选择',ico:'荐'}};
    if(task.kind==='ip')return {html:ipResult(task,p),meta:{title:'个人 IP · 账号页',desc:'文案先生 × 生意军师',img:'assets/ip-cover.jpg',downloadPath:'assets/ip-cover.jpg'}};
    if(task.kind==='service')return {html:serviceResult(task,p),meta:{title:'茶养服务 · 接待与回访',desc:'茶养先生 · '+p.people+' 位客人',ico:'服'}};
    if(task.kind==='event')return {html:eventResult(task,p),meta:{title:'门店活动方案',desc:'生意军师 · '+p.people+' 人',ico:'活'}};
    if(task.kind==='brandfilm')return {html:brandfilmResult(task,p),meta:{title:'品牌短片 · 分镜方案',desc:'茶影导演 · 成片尚未生成',ico:'片'}};
    if(task.kind==='recruit')return {html:recruitResult(task,p),meta:{title:'招商代理 · 政策草案',desc:'生意军师 · 以正式合同为准',ico:'招'}};
    if(task.kind==='brew')return {html:brewResult(task,p),meta:{title:'冲泡指南',desc:'茶养先生 · 器具 · 水温 · 步骤',ico:'泡'}};
    if(task.kind==='qa')return {html:qaResult(task,p),meta:{title:'茶养问答',desc:'茶养先生 · 答复与依据',ico:'问'}};
    return {html:genericTaskResult(task,p),meta:{title:task.title,desc:agentName(task.agent)+' · '+task.deliver,ico:task.no}};
  }
  function taskReply(task,p){
    if(task.kind==='meeting')return '已按 '+p.people+' 人 / '+p.minutes+' 分钟 / '+p.tea+' 重排；时间表、物料与主持要点都带上了您给的条件。';
    if(task.kind==='local')return '已按门店与商圈重写同城邀约：到店理由、30 秒脚本和预约方式都分开给。';
    if(task.kind==='callback')return '已把试饮客和老客分成两组；只生成回访草稿，不自动发送。';
    if(task.kind==='stock')return '先按示例库存给补货与清库存两份建议；不捏造销量，真实数据接入后重算。';
    if(task.kind==='groupbuy'){const per=Number(p.budget)/Number(p.qty);if(per<198)return '先说明：预算不可行。每份预算 ¥'+Math.round(per)+'，现有两款最低 ¥198，'+p.qty+' 份至少 ¥'+(p.qty*198).toLocaleString()+'（未计运费与定制费）。下面给三条路径：换品、减量或调预算。';return '已按预算、份数和交期组合报价，待确认项单独列出。';}
    if(task.kind==='launch')return '新品上市按卖点、排期、图文和渠道任务拆开；海报只是其中一项。';
    if(task.kind==='poster')return '只做单张海报与渠道尺寸，不走上市全流程；包装和文字沿用已建档资料。';
    if(task.kind==='service')return '本次按服务对象、偏好与场景准备接待清单、服务记录和回访，不套茶会模板。';
    if(task.kind==='ip')return '个人 IP 先给账号页方案：定位、简介、职业形象与 30 天选题；封面可下载。';
    if(task.kind==='brandfilm')return '品牌短片先给分镜和拍摄清单；成片尚未生成，不拿现有竖屏片冒充。';
    if(task.kind==='copy')return '按任务「'+task.title+'」单独写一版，渠道和口吻已分开。';
    if(task.kind==='image')return '沿用真实包装做商品图；这是任务 01 的图片交付，不与海报或上市计划混用。';
    if(task.kind==='video')return '沿用所选图片：已有成片可直接查看，需按所选图重出就用实时图生视频；这是任务 02 的视频交付。';
    if(task.kind==='audit')return '我已检查这段原文。风险、证据缺口与改稿放在下面；不直接承诺可以发布。';
    if(task.kind==='promo')return '已按当前茶品与授权范围生成推广包；素材与授权不一致的部分不下载。';
    if(task.kind==='price')return '给三种不争辩的回复：先问需求、解释差异、给预算内选择。';
    if(task.kind==='advice')return '先按预算和送礼场景缩小到两款，再说明选择理由。';
    if(task.kind==='event')return '门店活动围绕本店周末品鉴，给目标、流程、招募和预算；与大型茶会分开。';
    if(task.kind==='recruit')return '招商政策先给授权、供货、门槛与合规框架；正式条款以合同为准。';
    if(task.kind==='brew')return '冲泡指南给器具、水温与步骤，按茶类分开。';
    if(task.kind==='qa')return '先给可直接回复，再分标准依据与 AI 建议；不承诺疗效。';
    return '已按「'+task.title+'」处理，交付物是「'+task.deliver+'」。下一步：可下载文稿，或继续补充条件。';
  }
  function runTaskById(id,text,opts){
    const task=TASK_MAP[id];if(!task)return;
    if(!isLoggedIn()){openLogin({type:'task',id:id,text:text||''});return;}
    if(state.pendingUpload){openProductConfirm(state.pendingUpload.item,state.pendingUpload.hash);return;}
    state.task=id;state.agent=task.agent;
    if(task.kind==='copy'){state.channel=task.channel;state.step=task.channel;}
    else if(task.kind==='image'){state.step='image';}
    else if(task.kind==='poster'){state.step='poster';state.selectedImage=2;}
    else if(task.kind==='video'){state.step='video';}
    else if(task.kind==='audit'){state.step='audit';}
    else state.step='task';
    const prompt=(text||task.prompt).trim();
    if(text&&!['t18','t17','service','ip','event','t04','t05','t06'].includes(id))parseContext(prompt);
    if(task.kind==='audit'){
      state.auditText=extractAuditText(prompt);state.auditOriginal=state.auditText;state.auditRevised='';state.auditApproved=false;state.auditRecord=null;
    }
    const p=taskParams(task,prompt);state.params=p;state.prompt=prompt;
    go('work');if(window.innerWidth<=900)document.body.classList.add('chat-mode');
    $('#wrAvatar').src=AGENTS[task.agent].img;$('#wrAvatar').alt=AGENTS[task.agent].name;
    $('#workTitle').textContent=task.title;$('#workSub').textContent=workshopName(task.workshop)+' · '+task.no;
    setPanel(false);resetFeed();renderProductBar();
    appendUser(prompt,state.attachments);
    if(id==='t18'){askTea(prompt);markRecent(id);return;}
    const out=taskResult(task,p);
    appendAssistant(taskReply(task,p),out.html,out.meta);
    markRecent(id);renderWorkshops(($('#wsSearch')&&$('#wsSearch').value)||'');
    if(opts&&opts.scrollInput){const w=$('#workInput');if(w)w.focus()}
  }
  function taskFromText(text){
    const s=text||'';
    if(/同城|邀约|到店/.test(s))return 't09';
    if(/回访/.test(s))return 't15';
    if(/清库存|库存|看仓|补货/.test(s))return 't24';
    if(/团购|企业茶礼/.test(s))return 't10';
    if(/茶养服务|接待|服务记录/.test(s))return 'service';
    if(/茶会|茶席/.test(s))return 't17';
    if(/新品|上市/.test(s))return 't07';
    if(/海报/.test(s))return 't03';
    if(/个人\s*IP|个人ip|简介|定位/.test(s))return 'ip';
    if(/审核|检查|违规|风险/.test(s))return 't22';
    if(/视频|短片/.test(s))return 't02';
    if(/主图|商品图|生图|图片|照片/.test(s))return 't01';
    if(/朋友圈/.test(s))return 't04';
    if(/小红书|种草/.test(s))return 't05';
    if(/直播|话术/.test(s))return 't06';
    if(/嫌贵|太贵/.test(s))return 't13';
    if(/选茶|推荐/.test(s))return 't14';
    if(/节气茶单/.test(s))return 't19';
    if(/冲泡/.test(s))return 't20';
    if(/卖茶|销售计划|安排一下/.test(s))return 't08';
    return null;
  }
  function taskDownloadText(){
    const task=TASK_MAP[state.task];if(!task)return;
    const feed=$('#workFeed');const cards=feed?feed.querySelectorAll('.result-inline'):[];
    const last=cards.length?cards[cards.length-1]:null;
    const body=last?last.innerText:'暂无可下载内容';
    downloadText(task.no+'-'+task.title+'.txt',task.title+'\n'+(task.deliver||'')+'\n\n'+body);
    toast('已下载当前任务文稿');
  }


  /* ---------- 实时工作流（V16.1：商品版本 + 任务归属 + 授权核验） ---------- */
  function permOf(p){
    if(p&&p.permissions)return p.permissions;
    const lic=(p&&p.license)||[];
    return {archive:true,image:lic.includes('image'),video:lic.includes('video'),copy:lic.includes('copy'),publish:false};
  }
  function permText(p){
    const k=permOf(p),map=[['archive','存档'],['image','用图'],['video','视频'],['copy','文案'],['publish','发布']];
    return map.filter(x=>k[x[0]]).map(x=>x[1]).join(' / ')||'未授权';
  }
  function wfCap(key){
    const c=(WF.health&&WF.health.capabilities&&WF.health.capabilities[key])||null;
    return c||{state:'unreachable',configured:false,reachable:false,last_success:'',last_error:''};
  }
  const CAP_LABEL={ready:'已验证',configured_unverified:'已配置·未验证',degraded:'暂不可用',unconfigured:'未配置模型',unreachable:'服务不可达'};
  function wfCapText(){
    if(!WF.online)return '服务不可达';
    if(!WF.versionOk)return '版本不符：服务为 '+((WF.health&&WF.health.version)||'?')+'，当前页面为 '+APP_VERSION+'，已禁止提交';
    return '图：'+CAP_LABEL[wfCap('image').state]+' · 视频：'+CAP_LABEL[wfCap('video').state]+' · 文案：'+CAP_LABEL[wfCap('copy').state];
  }
  function wfUpload(dataUrl){
    if(!WF.online||!dataUrl)return Promise.resolve('');
    return fetch(wfUrl('/api/upload'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image_data_url:dataUrl})})
      .then(r=>r.json()).then(j=>{if(j&&j.ok)return j.path||'';return ''}).catch(()=>'');
  }
  function wfProductSource(){
    const p=PRODUCTS[state.product];
    if(p&&p.sourcePath)return p.sourcePath;
    if(p&&p.id==='puer')return 'assets/real/puer/source.jpg';
    if(p&&p.img&&String(p.img).indexOf('assets/')===0||p&&p.img&&String(p.img).indexOf('data/')===0)return p.img;
    return '';
  }
  function ensureServerProduct(p){
    if(!p||!WF.online)return Promise.resolve(p);
    if(p._serverVersion===p.version&&p._serverAt)return Promise.resolve(p);
    const payload={id:p.id,account:auth.phone||'',name:p.name,brand:p.brand||'',category:p.category||'',spec:p.spec||'',
      source_path:p.sourcePath||'',source_hash:p.sourceHash||'',permissions:permOf(p),note:'本机页面同步'};
    return fetch(wfUrl('/api/products'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
      .then(r=>r.json()).then(j=>{if(j&&j.ok&&j.product){p.version=j.product.version;p.history=j.product.history;p.permissions=j.product.permissions;p._serverVersion=j.product.version;p._serverAt=Date.now();}})
      .catch(()=>{});
  }
  function rebuildAssets(pid){
    const p=PRODUCTS[pid];if(!p)return;
    const imgs=[],vids=[];
    (state.tasks||[]).slice().sort((a,b)=>(a.created_at||'').localeCompare(b.created_at||'')).forEach(t=>{
      if(t.product_id!==pid||!t.result||(t.status!=='done'&&t.kind!=='image'))return;
      if(t.kind==='copy'&&t.result.text){(p.drafts??={})[t.channel||'moments']=t.result.text;}
      if(t.kind==='image'&&t.result.images)imgs.unshift(...t.result.images);
      if(t.kind==='video'&&t.result.video)vids.push(t.result.video);
    });
    if(imgs.length){PRODUCT_IMAGES[pid]=imgs;}
    if(vids.length){p.videos=vids;p.videoAsset=vids[vids.length-1].src;}
  }
  function taskKindLabel(k){return {image:'图生图',video:'图生视频',copy:'文案',suite:'电商套图',film:'15秒成片'}[k]||k;}
  function taskStatusLabel(st){return {queued:'排队中',running:'执行中',done:'已完成',error:'失败',draft:'待确认',awaiting_style:'待选风格'}[st]||st||'—';}
  function wfCurrentTask(kind){
    const list=(state.tasks||[]).filter(t=>t.product_id===state.product&&t.kind===kind);
    list.sort((a,b)=>(b.created_at||'').localeCompare(a.created_at||''));
    return list[0]||null;
  }
  function wfPanel(kind,job){
    const t=kind==='image'?'图生图':'图生视频';
    const p=PRODUCTS[state.product]||{};
    const perms=permOf(p);
    const need=kind==='image'?'image':'video';
    const st=job?job.status:'';
    const busy=(st==='queued'||st==='running');
    const cap=wfCap(kind==='image'?'image':'video');
    const capInfo='<span class="pill '+(cap.state==='ready'?'done':(cap.state==='degraded'?'danger':'wait'))+'">'+CAP_LABEL[cap.state]+'</span>'+(cap.last_success?'<span class="as-meta">最近成功 '+cap.last_success+'</span>':'');
    let body='';
    if(!WF.online){
      body='<div class="wf-state idle"><b>本机服务不可达</b><p>未检测到本机 bridge_server.py；不会用其他茶品素材顶替，也不会显示为已连接。</p></div>';
      if(job&&job.status==='done')body+='<button class="btn sm" data-wf-start="'+kind+'">重新制作（按次计费）</button>';
    return '<div class="wf-panel" data-wf-kind="'+kind+'">'+body+'</div>';
    }
    if(!WF.versionOk){
      body='<div class="wf-state danger"><b>版本不符，已禁止提交</b><p>当前页面为 '+APP_VERSION+'，连接到的服务版本为 '+esc((WF.health&&WF.health.version)||'未知')+'。请从对应版本的入口打开，上传与产物只会写入目标版本目录。</p></div>';
      if(job&&job.status==='done')body+='<button class="btn sm" data-wf-start="'+kind+'">重新制作（按次计费）</button>';
    return '<div class="wf-panel" data-wf-kind="'+kind+'">'+body+'</div>';
    }
    if(!perms[need]){
      body='<div class="wf-state idle"><b>未授予「'+(need==='image'?'用图':'图生视频')+'」许可</b><p>当前商品可存为待授权草稿，但不能生成。授权按 存档 / 用图 / 衍生创作 / 文案 / 对外发布 分别记录，由服务端逐项核验。</p><div class="btn-row"><button class="btn sm primary" data-perm-open="'+esc(p.id||'')+'">补充授权</button></div></div>';
      if(job&&job.status==='done')body+='<button class="btn sm" data-wf-start="'+kind+'">重新制作（按次计费）</button>';
    return '<div class="wf-panel" data-wf-kind="'+kind+'">'+body+'</div>';
    }
    if(job&&st==='error'){
      body='<div class="wf-state danger"><b>生成失败</b><p>'+esc(job.error||'未知错误')+'</p><p class="as-meta">任务 '+esc(job.task_id)+' 已保留，可在「我的任务」查看；重新生成会提交新任务。</p><div class="btn-row"><button class="btn sm primary" data-wf-start="'+kind+'">重新生成</button></div></div>';
    }else if(job&&st==='done'){
      if(kind==='image'){
        const imgs=((job.result&&job.result.images)||[]).map(im=>'<button class="file-row" data-download-asset="'+im.src+'" data-download-name="'+esc(p.name+'-'+im.name)+'.png"><span>图片</span><b>'+esc(im.name)+'</b><em>下载 ↓</em></button>').join('');
        body='<div class="wf-state done"><b>图生图已完成 · '+((job.result&&job.result.images)||[]).length+' 张</b><p>模型：'+esc(job.model||'MiniMax-H3-Image')+' · 任务 '+esc(job.task_id)+' · 商品版本 v'+(job.product_version||1)+'</p>'+imgs+'</div>';
      }else{
        const v=(job.result&&job.result.video)||{};
        body='<div class="wf-state done"><b>图生视频已完成</b><p>模型：'+esc(job.model||'MiniMax-Hailuo-2.3')+' · 任务 '+esc(job.task_id)+' · 商品版本 v'+(job.product_version||1)+'</p>'+(v.src?'<div class="phone"><video src="'+v.src+'" controls playsinline></video></div><button class="file-row" data-download-asset="'+v.src+'" data-download-name="'+esc(p.name+'-'+esc(v.name||'图生视频'))+'.mp4"><span>视频</span><b>'+esc(v.name||'图生视频')+'</b><em>下载 ↓</em></button>':'')+'</div>';
      }
    }else if(busy){
      body='<div class="wf-state running"><b>'+t+'执行中…</b><p>'+esc(job.progress||'已提交，等待结果')+' · 任务 '+esc(job.task_id)+'</p><div class="wf-spin"></div></div>';
    }else{
      body='<div class="wf-state idle"><b>可提交'+t+'</b><p>已获「'+(need==='image'?'用图':'衍生创作')+'」许可（服务端将再次核验）。使用当前商品 v'+(p.version||1)+' 的真实包装照生成，不借用其他茶品素材。</p><p class="as-meta">服务状态：'+capInfo+'</p><div class="btn-row"><button class="btn sm primary" data-wf-start="'+kind+'">提交'+t+'任务</button></div></div>';
    }
    if(job&&job.status==='done')body+='<button class="btn sm" data-wf-start="'+kind+'">重新制作（按次计费）</button>';
    return '<div class="wf-panel" data-wf-kind="'+kind+'">'+body+'</div>';
  }
  function wfRenderPanel(kind,job){
    const el=Array.from(document.querySelectorAll('[data-wf-kind="'+kind+'"]')).pop();
    if(el)el.outerHTML=wfPanel(kind,job);
  }
  function wfBanner(){
    const el=$('#wfStatus');
    const caps=$('#wfCaps');
    if(caps)caps.textContent=wfCapText();
    if(el){
      el.classList.remove('on','off');
      if(!WF.online){el.textContent='服务不可达';el.classList.add('off');el.title='未检测到本机 bridge_server.py';}
      else if(!WF.versionOk){el.textContent='版本不符';el.classList.add('off');el.title='页面 '+APP_VERSION+' 与服务 '+((WF.health&&WF.health.version)||'?')+' 不一致，提交已被禁止';}
      else{el.textContent='服务可达';el.classList.add('on');el.title='版本 '+WF.health.version+' · '+wfCapText();}
    }
  }
  function wfToast(title,msg){
    const el=$('#wfToast');if(!el)return;
    el.innerHTML='<b>'+esc(title)+'</b><span>'+esc(msg||'')+'</span>';
    el.classList.add('on');
    clearTimeout(state.wf.toastT);
    state.wf.toastT=setTimeout(()=>el.classList.remove('on'),6000);
  }
  function wfPushTask(t){state.tasks=(state.tasks||[]).filter(x=>x.task_id!==t.task_id);state.tasks.unshift(t);renderTaskBadge();
        if(t.kind==='suite'||t.kind==='film')renderV17Panels();}
  function renderTaskBadge(){const b=$('#taskBadge');if(b)b.textContent=String((state.tasks||[]).filter(t=>t.status==='queued'||t.status==='running').length||(state.tasks||[]).length);}
  function wfStart(kind){
    if(!WF.online){wfToast('本机服务不可达','请先在目标版本目录启动 bridge_server.py');return}
    if(!WF.versionOk){wfToast('版本不符，已禁止提交','页面 '+APP_VERSION+' 与服务 '+((WF.health&&WF.health.version)||'?')+' 不一致，请从正确入口打开');return}
    const p=PRODUCTS[state.product];
    if(!p){wfToast('缺少商品','请先确认商品');return}
    const perms=permOf(p);
    const need=kind==='image'?'image':'video';
    if(!perms[need]){wfToast('未授予许可','请先在商品授权里勾选「'+(need==='image'?'用图':'衍生创作')+'」，由服务端核验后再生成');return}
    if(WF.busy){wfToast('已有请求在处理','请稍候，避免重复提交计费');return}
    const pending=(state.tasks||[]).find(t=>t.product_id===p.id&&t.kind===kind&&(t.status==='queued'||t.status==='running'));
    if(pending){wfToast('已有进行中的任务','任务 '+pending.task_id+' 尚未完成，未重复提交；可在「我的任务」查看进度');wfRenderPanel(kind,pending);return}
    const imgs=imagesForProduct();
    let src=wfProductSource();
    if(kind==='video'&&imgs.length){const sel=imgs[Math.min(state.selectedImage,imgs.length-1)];if(sel&&sel.src)src=sel.src;}
    if(!src){wfToast('缺少源图','当前商品没有可用包装照，无法生成');return}
    WF.busy=true;
    ensureServerProduct(p).then(()=>fetch(wfUrl(kind==='image'?'/api/workflow/image':'/api/workflow/video'),{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({product_id:p.id,account:auth.phone||'',image_src:src,count:kind==='image'?2:1,duration:6,
        prompt:kind==='video'?'商品包装与包装文字保持清晰不变，自然光，镜头缓慢推近，干净桌面，无字幕，无水印':''})
    })).then(r=>r.json()).then(j=>{
      WF.busy=false;
      if(!j.ok){wfToast('提交被拒绝',j.error||'未知错误');return}
      if(j.task){wfPushTask(j.task);wfRenderPanel(kind,j.task);wfToast(j.reused?'已有进行中的任务':'任务已提交','任务 '+j.task_id+' · 不重复扣费');wfPollTask(j.task_id);}
    }).catch(e=>{WF.busy=false;wfToast('提交失败',String(e).slice(0,120))});
  }
  function wfPollTask(tid){
    let task=(state.tasks||[]).find(t=>t.task_id===tid);
    const kind=task?task.kind:'image';
    const tick=()=>{
      fetch(wfUrl('/api/tasks/'+tid),{cache:'no-store'}).then(r=>r.json()).then(j=>{
        if(!j||!j.ok||!j.task){setTimeout(tick,4000);return}
        const t=j.task;
        state.tasks=(state.tasks||[]).filter(x=>x.task_id!==t.task_id);state.tasks.unshift(t);renderTaskBadge();
        const oldCount=(PRODUCT_IMAGES[t.product_id]||[]).length;
        rebuildAssets(t.product_id);
        if(t.kind==='image'&&t.status==='running'&&t.product_id===state.product&&state.task==='t01'&&imagesForProduct().length>oldCount){state.selectedImage=0;appendAssistant('主图已就绪，可以先选图制作视频。其余图片继续生成。',painterResult());}
        if(state.view==='tasks'&&t.status==='running')renderTasks();
        if(t.product_id===state.product){wfRenderPanel(t.kind,t);renderProductBar();}
        if(t.status==='done'){
          const p=PRODUCTS[t.product_id];
          if(t.kind==='image'){
            p.workflowRun='实时图生图 · '+t.finished_at;p.authorized='本机实时生成 · 授权待核实';
            const arr=(t.result&&t.result.images)||[];
            if(arr.length&&t.product_id===state.product&&state.agent==='painter')state.selectedImage=0; if(arr.length&&t.product_id===state.product&&state.agent==='painter')appendAssistant('实时图生图已完成：以上 '+arr.length+' 张均为商品「'+p.name+'」的实时生成结果（任务 '+t.task_id+'），可逐张预览与下载。',painterResult(),{title:p.name+' · 实时图生图',desc:'丹青画师 · 任务 '+t.task_id,img:arr[0].src,downloadPath:arr[0].src});
          }else{
            p.workflowRun='实时图生视频 · '+t.finished_at;
          }
          wfToast('任务已完成','任务 '+t.task_id+' 结果已写回商品「'+p.name+'」');
          if(state.view==='tasks')renderTasks();
          return;
        }
        if(t.status==='awaiting_style'){wfToast('两张风格小样已出','请在电商套图面板选择风格，再扩展整套');if(state.view==='tasks')renderTasks();return}
        if(t.status==='error'){wfToast('任务失败',t.error||'未知错误');if(state.view==='tasks')renderTasks();return}
        setTimeout(tick,3000);
      }).catch(()=>setTimeout(tick,4000));
    };
    tick();
  }
  function loadTasks(){
    if(!WF.online||!auth.phone||!WF.versionOk)return Promise.resolve();
    return fetch(wfUrl('/api/tasks?account='+encodeURIComponent(auth.phone)),{cache:'no-store'}).then(r=>r.json()).then(j=>{
      if(!j||!j.ok)return;
      state.tasks=j.tasks||[];
      renderTaskBadge();
      (state.tasks||[]).forEach(t=>{if(t.status==='queued'||t.status==='running')wfPollTask(t.task_id);});
      state.products.forEach(p=>rebuildAssets(p.id));
    }).catch(()=>{});
  }
  function loadProducts(){
    if(!WF.online||!auth.phone||!WF.versionOk)return Promise.resolve();
    return fetch(wfUrl('/api/products?account='+encodeURIComponent(auth.phone)),{cache:'no-store'}).then(r=>r.json()).then(j=>{
      if(!j||!j.ok)return;
      state.products=(j.products||[]);
      state.products.forEach(sp=>{
        const cur=PRODUCTS[sp.id]||{};
        PRODUCTS[sp.id]=Object.assign({},cur,{
          id:sp.id,name:sp.name,brand:sp.brand,category:sp.category,spec:sp.spec,img:sp.source_path||cur.img||'',
          sourcePath:sp.source_path,sourceHash:sp.source_hash,permissions:sp.permissions,version:sp.version,history:sp.history||[],
          price:cur.price||'待核实',license:['image','video','copy'].filter(k=>sp.permissions&&sp.permissions[k]),
          authorized:permText({permissions:sp.permissions}),status:sp.permissions&&sp.permissions.image?'已授权创作':'待授权草稿',
          videos:cur.videos||[],videoAsset:cur.videoAsset||'',workflowRun:cur.workflowRun||''});
        PRODUCT_IMAGES[sp.id]=PRODUCT_IMAGES[sp.id]||[];
        rebuildAssets(sp.id);
      });
      renderProductBar();
    }).catch(()=>{});
  }
  function painterGalleryHtml(){
    const p=PRODUCTS[state.product],imgs=imagesForProduct();
    if(!imgs.length)return '';
    if(state.selectedImage>=imgs.length)state.selectedImage=0;
    const sel=imgs[state.selectedImage];
    const thumbs=imgs.map((im,i)=>'<button class="pg-thumb'+(i===state.selectedImage?' on':'')+'" data-select-image="'+i+'"><img src="'+im.src+'" alt=""><span class="pg-t">'+esc(im.name)+'</span><span class="pg-s">'+esc(im.spec||'')+'</span></button>').join('');
    return '<div class="pg-layout"><div class="pg-thumbs">'+thumbs+'</div><div class="pg-preview"><div class="pg-imgwrap"><img src="'+sel.src+'" alt="'+esc(sel.name)+'"><span class="pg-badge">第 '+(state.selectedImage+1)+' 张 · '+esc(sel.name)+'</span></div><div class="pg-meta"><div><b>'+esc(sel.name)+'</b><small>'+esc(sel.spec||'')+' · '+esc(sel.note||'')+'</small></div><div class="btn-row"><button class="btn sm" data-zoom="'+sel.src+'">放大预览</button><button class="btn sm" data-step-go="audit">送把关掌柜审核</button></div></div></div></div>';
  }
  function wfCopyGenerate(){
    if(!WF.online){wfToast('本机服务不可达','请先在目标版本目录启动 bridge_server.py');return}
    if(!WF.versionOk){wfToast('版本不符，已禁止提交','请从对应版本入口打开');return}
    const p=PRODUCTS[state.product];if(!p){wfToast('缺少商品','请先确认商品');return}
    if(!permOf(p).copy){wfToast('未授予「文案」许可','请先在商品授权里勾选「文案」，由服务端核验后再生成');return}
    const pending=(state.tasks||[]).find(t=>t.product_id===p.id&&t.kind==='copy'&&(t.status==='queued'||t.status==='running'));
    if(pending){wfToast('已有进行中的文案任务','任务 '+pending.task_id+' 未完成，未重复提交');return}
    if(WF.busy){wfToast('已有请求在处理','请稍候');return}
    const channel=state.channel;WF.busy=true;wfToast('文案生成中','任务已提交，按当前商品资料撰写…');
    ensureServerProduct(p).then(()=>fetch(wfUrl('/api/workflow/copy'),{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({product_id:p.id,account:auth.phone||'',channel})}))
      .then(r=>r.json()).then(j=>{
        WF.busy=false;
        if(j&&j.task){wfPushTask(j.task);}
        if(!j.ok){wfToast('文案生成失败',(j&&j.error)||'未知错误');return}
        const txt=(j.text||'').trim();
        if(!txt){wfToast('文案生成失败','模型返回为空');return}
        (p.drafts??={})[channel]=txt;if(state.product!==p.id||state.channel!==channel){toast('文案已存入我的任务');return;}
        const ta=Array.from(document.querySelectorAll('#workFeed textarea.ws-draft')).pop();if(ta)ta.value=txt;
        wfToast('文案已生成','任务 '+(j.task_id||'')+' · 只使用当前商品资料');
        if(state.view==='tasks')renderTasks();
      }).catch(e=>{WF.busy=false;wfToast('文案生成失败',String(e).slice(0,120))});
  }


  /* ---------- 我的商品 / 我的任务 ---------- */
  const PERM_LIST=[['archive','存档'],['image','用图'],['video','衍生创作'],['copy','文案'],['publish','发布']];
  function renderProducts(){
    const box=$('#productsBox');if(!box)return;
    const ids=Object.keys(PRODUCTS).filter(id=>id!=='unknown');
    box.innerHTML=ids.map(id=>{
      const p=PRODUCTS[id],k=permOf(p);
      const img=p.img?'<img src="'+p.img+'" alt="">':'<span class="cp-noimg">缺<br>图</span>';
      const chips=PERM_LIST.map(([key,label])=>{
        const on=!!k[key];const dis=(key==='archive'||key==='publish');
        return '<button class="perm-chip'+(on?' on':'')+(dis?' dis':'')+'" '+(dis?'disabled':'data-perm-toggle="'+esc(id)+':'+key+'"')+' title="'+(key==='publish'?'本机不支持对外发布，正式版接渠道授权':'逐项授权，由服务端核验')+'">'+label+(on?' ✓':'')+'</button>';
      }).join('');
      const cnt=(state.tasks||[]).filter(t=>t.product_id===id).length;
      return '<article class="pcard" data-pid="'+esc(id)+'"><div class="pc-img">'+img+'</div><div class="pc-main">'+
        '<div class="pc-title"><b>'+esc(p.name)+'</b>'+(state.product===id?'<span class="pill done">当前使用</span>':'')+(isCustomProduct(p)?'':'<span class="pill">预置示例</span>')+'<span class="pill wait">v'+(p.version||1)+'</span></div>'+
        '<div class="pc-sub">'+esc((p.brand||'—')+' · '+(p.category||'—')+' · '+(p.spec||'—'))+'</div>'+
        '<div class="perm-row">'+chips+'</div>'+
        '<div class="pc-sub">授权：'+esc(permText(p))+' · 任务 '+cnt+' 个 · 版本记录 '+((p.history||[]).length||1)+' 条</div>'+
        '<div class="btn-row"><button class="btn sm" data-prod-current="'+esc(id)+'">设为当前商品</button><button class="btn sm" data-prod-edit="'+esc(id)+'">编辑资料</button></div>'+
        '<div class="pedit" data-pedit="'+esc(id)+'" hidden>'+
          '<label>品牌<input data-pf="brand" value="'+esc(p.brand||'')+'"></label>'+
          '<label>完整品名<input data-pf="name" value="'+esc(p.name||'')+'"></label>'+
          '<label>品类<input data-pf="category" value="'+esc(p.category||'')+'"></label>'+
          '<label>规格<input data-pf="spec" value="'+esc(p.spec||'')+'"></label>'+
          '<div class="btn-row"><button class="btn sm primary" data-prod-save="'+esc(id)+'">保存并另存版本</button><span class="as-meta">人工修改会新增版本，不覆盖历史</span></div>'+
        '</div>'+
        '</div></article>';
    }).join('');
  }
  function renderTasks(){
    const box=$('#tasksBox');if(!box)return;
    const list=(state.tasks||[]).slice();
    if(!list.length){box.innerHTML='<div class="card"><div class="card-b"><b>还没有任务</b><p class="note">在对话里提交图生图 / 图生视频 / 文案后，会在这里按任务编号列出：商品、类型、提交时间、进度、费用记录与结果。</p></div></div>';return;}
    box.innerHTML=list.map(t=>{
      const p=PRODUCTS[t.product_id]||{name:t.product_name||t.product_id};
      const res=[];
      if(t.result&&t.result.images)(t.result.images||[]).forEach(im=>res.push('<img style="max-width:160px;cursor:zoom-in" data-zoom="'+esc(im.src)+'" src="'+esc(im.src)+'"><button class="file-row" data-download-asset="'+im.src+'" data-download-name="'+esc((t.product_name||p.name)+'-'+im.name)+'.png"><span>图</span><b>'+esc(im.name)+'</b><em>下载 ↓</em></button>'));
      if(t.result&&t.result.long_image)res.push('<button class="file-row" data-download-asset="'+t.result.long_image.src+'" data-download-name="'+esc((t.product_name||p.name)+'-06 详情长图.jpg')+'"><span>长图</span><b>06 详情长图</b><em>下载 ↓</em></button>');
      if(t.result&&t.result.cover&&t.kind==='suite')res.push('<button class="file-row" data-download-asset="'+t.result.cover.src+'" data-download-name="'+esc((t.product_name||p.name)+'-07 短视频封面.png')+'"><span>封面</span><b>07 短视频封面</b><em>下载 ↓</em></button>');
      if(t.result&&t.result.srt)res.push('<button class="file-row" data-download-asset="'+t.result.srt.src+'" data-download-name="'+esc((t.product_name||p.name)+'-字幕.srt')+'"><span>字幕</span><b>SRT 字幕</b><em>下载 ↓</em></button>');
      if(t.result&&t.result.video)res.push('<video style="max-width:100%;max-height:340px" controls playsinline preload="metadata" src="'+esc(t.result.video.src)+'"></video><button class="file-row" data-download-asset="'+t.result.video.src+'" data-download-name="'+esc((t.product_name||p.name)+'-'+(t.result.video.name||'图生视频'))+'.mp4"><span>视频</span><b>'+esc(t.result.video.name||'')+'</b><em>下载 ↓</em></button>');
      if(t.result&&t.result.text)res.push('<div class="ws-draft" style="white-space:pre-wrap;max-height:120px;overflow:auto">'+esc(String(t.result.text))+'</div>');
      const st=t.status||'queued';
      return '<article class="tcard" data-tid="'+esc(t.task_id)+'"><div class="tc-head"><b>'+taskKindLabel(t.kind)+' · '+esc(t.product_name||p.name||'')+'</b><span class="pill '+(st==='done'?'done':(st==='error'?'danger':'wait'))+'">'+taskStatusLabel(st)+'</span></div>'+
        '<div class="tc-meta"><span>任务 '+esc(t.task_id)+'</span><span>账号 '+esc(t.account||'—')+'</span><span>商品 '+esc(t.product_id)+' · v'+(t.product_version||1)+'</span><span>提交 '+esc(t.created_at||'')+'</span></div>'+
        '<div class="tc-meta"><span>费用：'+(t.cost&&t.cost.note?esc(t.cost.note):'按服务商计费')+'</span>'+(t.cloud_task_id?'<span>云端 '+esc(String(t.cloud_task_id))+'</span>':'')+'</div>'+
        (t.error?'<div class="wf-state danger" style="margin-top:8px"><b>失败原因</b><p>'+esc(t.error)+'</p></div>':'')+
        (t.progress&&(st==='queued'||st==='running')?'<div class="tc-meta"><span>进度：'+esc(t.progress)+'</span></div>':'')+
        (t.steps&&t.steps.length?'<div class="v17-steps">'+t.steps.map(x=>'<span class="v17-step '+(x.status||'')+'">'+(x.status==='done'?'✓':x.status==='error'?'✗':'·')+' '+esc(x.label||x.key)+'</span>').join('')+'</div>':'')+
        (res.length?'<div class="tc-res">'+res.join('')+'</div>':'')+
        '</article>';
    }).join('');
  }

  /* ---------- 结果卡 ---------- */

  /* ---------- V17：电商套图 / 15 秒带货成片 ---------- */
  function v17Steps(t){
    if(!t||!t.steps||!t.steps.length)return '';
    return '<div class="v17-steps">'+t.steps.map(x=>'<span class="v17-step '+(x.status||'')+'">'+(x.status==='done'?'✓ ':x.status==='error'?'✗ ':x.status==='running'?'… ':'· ')+esc(x.label||x.key)+'</span>').join('')+'</div>';
  }
  function suitePanel(p){
    if(!permOf(p).image)return '';
    const t=wfCurrentTask('suite');
    const open='<div class="wf-panel v17-panel" data-v17-suite="1">';
    if(!t){
      return open+'<div class="wf-state idle"><b>电商套图 · 五张独立图 + 详情长图 + 封面</b><p>先出「山水留白」「都市办公」两张风格小样，选定后再扩展整套：01 搜索主图 / 02 品牌视觉 / 03 商品细节（原图裁切）/ 04 使用场景 / 05 规格清单 + 06 详情长图 + 07 短视频封面。只写已确认商品事实，未确认项标待补充。</p><p class="as-meta">服务状态：'+esc(CAP_LABEL[wfCap('image').state])+((wfCap('image').last_success)?' · 最近成功 '+esc(wfCap('image').last_success):'')+'</p><div class="btn-row"><button class="btn sm primary" data-suite-start>生成两张风格小样</button></div></div></div>';
    }
    if(t.status==='awaiting_style'){
      const sm=(t.result&&t.result.samples)||[];
      const cards=sm.map(x=>'<div class="v17-sample"><img src="'+x.src+'" alt="'+esc(x.name)+'"><b>'+esc(x.style)+'</b><button class="btn sm primary" data-suite-pick="'+esc(t.task_id)+'" data-suite-style="'+esc(x.style)+'">用「'+esc(x.style)+'」扩展整套</button></div>').join('');
      return open+'<div class="wf-state"><b>两张风格小样已出 · 请选一种扩展整套</b><p>选定后补齐 01 主图 / 03 细节 / 04 场景 / 05 规格清单，并合成详情长图与封面；任务 '+esc(t.task_id)+'。</p><div class="v17-samples">'+cards+'</div>'+v17Steps(t)+'</div></div>';
    }
    if(t.status==='queued'||t.status==='running'){
      return open+'<div class="wf-state running"><b>电商套图执行中…</b><p>'+esc(t.progress||'')+' · 任务 '+esc(t.task_id)+'</p>'+v17Steps(t)+'<div class="wf-spin"></div></div></div>';
    }
    if(t.status==='error'){
      return open+'<div class="wf-state danger"><b>套图失败</b><p>'+esc(t.error||'未知错误')+'</p>'+v17Steps(t)+'<div class="btn-row"><button class="btn sm primary" data-suite-start>重新开始</button></div></div></div>';
    }
    const r=t.result||{},imgs=r.images||[];
    const rows=imgs.map(im=>'<button class="file-row" data-download-asset="'+im.src+'" data-download-name="'+esc(p.name+'-'+im.name)+'.png"><span>图片</span><b>'+esc(im.name)+'</b><em>'+esc(im.spec||'')+'</em></button>').join('');
    const extra=[];
    if(r.long_image)extra.push('<button class="file-row" data-download-asset="'+r.long_image.src+'" data-download-name="'+esc(p.name+'-06 详情长图.jpg')+'"><span>长图</span><b>06 详情长图（可拆分）</b><em>宽 1080</em></button>');
    if(r.cover)extra.push('<button class="file-row" data-download-asset="'+r.cover.src+'" data-download-name="'+esc(p.name+'-07 短视频封面.png')+'"><span>封面</span><b>07 短视频封面</b><em>9:16</em></button>');
    return open+'<div class="wf-state done"><b>电商套图已完成 · '+imgs.length+' 张独立图 + 长图 + 封面</b><p>风格：'+esc(r.style||'')+' · 任务 '+esc(t.task_id)+' · 商品版本 v'+(t.product_version||1)+'</p>'+rows+extra.join('')+v17Steps(t)+'<div class="btn-row"><button class="btn sm" data-suite-start>重新制作（按次计费）</button></div></div></div>';
  }
  function filmPanel(p){
    if(!permOf(p).video)return '';
    const t=wfCurrentTask('film');
    const open='<div class="wf-panel v17-panel" data-v17-film="1">';
    if(!t){
      return open+'<div class="wf-state idle"><b>15 秒带货成片 · 脚本 / 分镜 / 口播 / 字幕 / 封面 / MP4</b><p>与上方的「6 秒商品镜头」分开：成片会写 5 镜脚本、合成中文口播（edge-tts）、逐镜字幕、1080×1920 H.264 MP4，并附封面、SRT 与发布文案。只使用已确认商品事实；未添加第三方配乐。</p><p class="as-meta">服务状态：'+esc(CAP_LABEL[wfCap('video').state])+'</p><div class="btn-row"><button class="btn sm primary" data-film-start>生成 15 秒成片</button></div></div></div>';
    }
    if(t.status==='queued'||t.status==='running'){
      return open+'<div class="wf-state running"><b>15 秒成片制作中…</b><p>'+esc(t.progress||'')+' · 任务 '+esc(t.task_id)+'</p>'+v17Steps(t)+'<div class="wf-spin"></div></div></div>';
    }
    if(t.status==='error'){
      return open+'<div class="wf-state danger"><b>成片失败</b><p>'+esc(t.error||'未知错误')+'</p>'+v17Steps(t)+'<div class="btn-row"><button class="btn sm primary" data-film-start>重新生成</button></div></div></div>';
    }
    const r=t.result||{},v=r.video||{};
    const shots=(r.script&&r.script.shots)||[];
    const shotList=shots.map((sh,i)=>'<div><span class="t">'+String(sh.at||0).padStart(2,'0')+'s</span><b>'+esc(sh.caption||'')+'</b><small>'+esc(sh.line||'')+'</small></div>').join('');
    return open+'<div class="wf-state done"><b>15 秒带货成片已完成</b><p>'+esc((r.script&&r.script.title)||'')+' · 任务 '+esc(t.task_id)+' · '+esc(v.note||'')+'</p>'+(v.src?'<div class="phone"><video src="'+v.src+'" controls playsinline preload="metadata"></video></div>':'')+v17Steps(t)+'<div class="v17-files">'+
      (v.src?'<button class="file-row" data-download-asset="'+v.src+'" data-download-name="'+esc(p.name+'-15秒成片.mp4')+'"><span>MP4</span><b>15 秒成片</b><em>1080×1920</em></button>':'')+
      (r.cover?'<button class="file-row" data-download-asset="'+r.cover.src+'" data-download-name="'+esc(p.name+'-成片封面.png')+'"><span>封面</span><b>成片封面</b><em>9:16</em></button>':'')+
      (r.srt?'<button class="file-row" data-download-asset="'+r.srt.src+'" data-download-name="'+esc(p.name+'-字幕.srt')+'"><span>字幕</span><b>SRT 字幕</b><em>逐镜对齐</em></button>':'')+
      (r.publish?'<button class="file-row" data-download-asset="'+r.publish.src+'" data-download-name="'+esc(p.name+'-发布文案.txt')+'"><span>文案</span><b>发布标题与配文</b><em>可直接改</em></button>':'')+
      '</div>'+(shotList?'<div class="story-list">'+shotList+'</div>':'')+'<div class="btn-row"><button class="btn sm" data-film-start>重新生成（按次计费）</button></div></div></div>';
  }
  function renderV17Panels(){
    const s=document.querySelector('[data-v17-suite]');if(s)s.outerHTML=suitePanel(PRODUCTS[state.product]||{});
    const f=document.querySelector('[data-v17-film]');if(f)f.outerHTML=filmPanel(PRODUCTS[state.product]||{});
  }
  function v17Post(url,payload){
    return fetch(wfUrl(url),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(r=>r.json());
  }
  function startSuite(){
    if(!WF.online){wfToast('本机服务不可达','请先在目标版本目录启动 bridge_server.py');return}
    if(!WF.versionOk){wfToast('版本不符，已禁止提交','请从对应版本入口打开');return}
    const p=PRODUCTS[state.product];if(!p)return;
    if(!permOf(p).image){wfToast('未授予「用图」许可','请先在商品授权里勾选「用图」');return}
    const pending=(state.tasks||[]).find(t=>t.product_id===p.id&&t.kind==='suite'&&['queued','running','awaiting_style'].includes(t.status));
    if(pending){wfToast('已有进行中的套图任务','任务 '+pending.task_id+' 未完成，未重复提交');wfPollTask(pending.task_id);return}
    if(WF.busy){wfToast('已有请求在处理','请稍候');return}
    WF.busy=true;
    ensureServerProduct(p).then(()=>v17Post('/api/workflow/suite',{product_id:p.id,account:auth.phone||'',image_src:wfProductSource(),purpose:'电商主图'}))
      .then(j=>{WF.busy=false;if(!j.ok){wfToast('提交被拒绝',j.error||'未知错误');return}wfPushTask(j.task);renderV17Panels();wfToast('已提交套图','任务 '+j.task_id+' · 先生成两张风格小样');wfPollTask(j.task_id);})
      .catch(e=>{WF.busy=false;wfToast('提交失败',String(e).slice(0,100))});
  }
  function pickSuiteStyle(tid,style){
    if(WF.busy){wfToast('已有请求在处理','请稍候');return}
    WF.busy=true;
    v17Post('/api/workflow/suite/continue',{task_id:tid,style:style}).then(j=>{
      WF.busy=false;
      if(!j.ok){wfToast('无法扩展整套',j.error||'未知错误');return}
      wfToast('已选「'+style+'」','正在补齐整套并合成详情长图');
      const t=(state.tasks||[]).find(x=>x.task_id===tid);if(t){t.status='running';t.progress='正在扩展整套';renderV17Panels();}
      wfPollTask(tid);
    }).catch(e=>{WF.busy=false;wfToast('提交失败',String(e).slice(0,100))});
  }
  function startFilm(){
    if(!WF.online){wfToast('本机服务不可达','请先在目标版本目录启动 bridge_server.py');return}
    if(!WF.versionOk){wfToast('版本不符，已禁止提交','请从对应版本入口打开');return}
    const p=PRODUCTS[state.product];if(!p)return;
    if(!permOf(p).video){wfToast('未授予「衍生创作」许可','请先在商品授权里勾选「衍生创作」');return}
    const pending=(state.tasks||[]).find(t=>t.product_id===p.id&&t.kind==='film'&&['queued','running'].includes(t.status));
    if(pending){wfToast('已有进行中的成片任务','任务 '+pending.task_id+' 未完成，未重复提交');return}
    if(WF.busy){wfToast('已有请求在处理','请稍候');return}
    const imgs=imagesForProduct().slice(0,5).map(x=>x.src).filter(x=>String(x).indexOf('assets/')===0||String(x).indexOf('data/')===0);
    WF.busy=true;
    ensureServerProduct(p).then(()=>v17Post('/api/workflow/film',{product_id:p.id,account:auth.phone||'',image_src:wfProductSource(),images:imgs}))
      .then(j=>{WF.busy=false;if(!j.ok){wfToast('提交被拒绝',j.error||'未知错误');return}wfPushTask(j.task);renderV17Panels();wfToast('已提交成片','任务 '+j.task_id+' · 脚本→口播→合成');wfPollTask(j.task_id);})
      .catch(e=>{WF.busy=false;wfToast('提交失败',String(e).slice(0,100))});
  }

  function painterResult(){
    const p=PRODUCTS[state.product],imgs=imagesForProduct();
    if(!p.img||!imgs.length){
      if(p.img&&isCustomProduct(p)){
        return '<div class="ws-head"><div><span class="eyebrow">丹青画师 · 交付</span><h3>'+p.name+' · '+(state.theme||'商品图')+'</h3><p>包装照已确认；下面可直接调用本机实时图生图工作流，只使用这一款商品的真实包装，不会用其他茶品素材顶替。</p></div></div>'+wfPanel('image',wfCurrentTask('image'))+suitePanel(p);
      }
      return '<div class="ws-head"><div><span class="eyebrow">丹青画师 · 交付</span><h3>做「'+(state.theme||'商品')+'」图 · '+p.name+'</h3><p>当前没有「'+p.name+'」的可用包装照与授权档案；不会默认替换成云岫白茶或其他茶品。</p></div></div>'+
        '<div class="missing-box"><b>缺少：真实包装照 / 授权信息</b><p>当前茶品：'+p.name+'（'+p.spec+'）。请先上传包装照并建立茶品档案，再生成图片。</p><div class="btn-row"><button class="btn sm primary" data-upload-cta>上传包装照</button><button class="btn sm" data-product-switch>改选已建档茶品</button></div></div>';
    }
    if(state.selectedImage>=imgs.length)state.selectedImage=0;
    const sel=imgs[state.selectedImage];
    const liveBlock=wfPanel('image',wfCurrentTask('image'));
    const head='<div class="ws-head"><div><span class="eyebrow">丹青画师 · 交付</span><h3>'+p.name+' · '+(state.theme||'商品图')+'</h3><p>'+(p.workflowRun?'真实图生图工作流产物：':'已有素材：')+imgs.length+' 张'+(p.workflowRun?'套图':'现有商品图')+'，分别预览、选中、下载；保留真实包装与品牌文字。</p></div>'+
      '<div class="ws-actions"><button class="btn sm" data-download-asset="'+sel.src+'" data-download-name="'+esc(p.name+'-'+sel.name)+(sel.src.endsWith('.png')?'.png':'.jpg')+'">下载这张 ↓</button><button class="btn sm primary" data-step-go="video">用所选图做视频 →</button></div></div>'+
      '<div class="ws-info"><span>'+(p.workflowRun?'真实工作流产物 ':'已有素材 ')+imgs.length+' 张</span>'+(p.sourceHash?'<span>源图摘要：'+p.sourceHash.slice(0,8)+'…</span>':'')+'<span>'+(state.theme?'主题：'+state.theme:'主题：未限定')+'</span><span>授权：'+p.authorized+'</span><span>包装与文字请核对</span><span>缺少资料：'+(p.img?'无':'包装照')+'</span></div>';
    const suite=suitePanel(p);
    if(!imgs.length)return head+liveBlock+suite;
    return head+liveBlock+suite+painterGalleryHtml();
  }
  function videoUnavailable(p,reason){
    const head='<div class="ws-head"><div><span class="eyebrow">茶影导演 · 交付</span><h3>'+p.name+' · 竖屏视频</h3><p>先核对商品素材许可与成片来源，再决定能否继续。</p></div></div>';
    if(reason==='license'){
      return head+'<div class="missing-box"><b>未授权视频素材</b><p>「'+p.name+'」的素材许可只有 '+p.license.join(' / ')+'（不含视频）。不能生成、预览或下载视频；也不能借用其他茶品的成片。可先下载已授权海报或文案，或向茶企申请视频授权。</p><div class="btn-row">'+(p.img?'<button class="btn sm primary" data-download-asset="'+p.img+'" data-download-name="'+esc(p.name)+'-已授权海报.jpg">下载已授权海报 ↓</button>':'')+'<button class="btn sm" data-toast="已记录视频授权申请，待茶企确认">申请视频授权</button></div></div>';
    }
    if(reason==='noasset'){
      return head+'<div class="missing-box"><b>暂无可核对的成片</b><p>「'+p.name+'」已获视频许可，但当前没有对应的成片；实时视频生成服务尚未接入。不借用云岫白茶的成片冒充。</p><div class="btn-row">'+(p.img?'<button class="btn sm" data-download-asset="'+p.img+'" data-download-name="'+esc(p.name)+'-已授权图.jpg">查看已授权图片</button>':'')+'<button class="btn sm" data-toast="已记录拍摄需求，待接入生成服务">记录拍摄需求</button></div></div>';
    }
    return head+'<div class="missing-box"><b>缺少可用参考图</b><p>当前商品没有可用图片，请先补包装照；不会用其他茶品的图或成片代替。</p><div class="btn-row"><button class="btn sm primary" data-upload-cta>上传包装照</button><button class="btn sm" data-product-switch>改选已建档茶品</button></div></div>';
  }
  function directorResult(){
    const p=PRODUCTS[state.product],imgs=imagesForProduct();
    const liveVideo=wfPanel('video',wfCurrentTask('video'));
    if(!p.license.includes('video'))return videoUnavailable(p,'license');
    if(isCustomProduct(p)&&p.img)return '<div class="ws-head"><div><span class="eyebrow">茶影导演 · 实时生成</span><h3>'+p.name+' · 图生视频</h3><p>下面用本机实时图生视频工作流，首帧：'+(imgs.length?'第 '+(state.selectedImage+1)+' 张商品图':'原包装照')+'，画幅跟随首帧；密钥只在服务端，不借用其他茶品的成片。</p></div></div>'+liveVideo+filmPanel(p);
    if(!p.videoAsset)return videoUnavailable(p,'noasset')+liveVideo+filmPanel(p);
    if(!imgs.length)return videoUnavailable(p,'noimage')+liveVideo+filmPanel(p);
    if(state.selectedImage>=imgs.length)state.selectedImage=0;
    const sel=imgs[state.selectedImage];
    if(p.videos&&p.videos.length){
      const vs=p.videos;
      const main=vs[0],second=vs[1]||null;
      const btns=vs.slice(0,2).map((v,i)=>'<button class="btn sm" data-download-asset="'+v.src+'" data-download-name="'+esc(p.name)+'-'+esc(v.name||('成片 '+(i+1)))+'.mp4">下载成片 '+(i+1)+' ↓</button>').join('');
      const list=vs.map((v,i)=>'<div><span class="t">成片 '+(i+1)+'</span><b>'+esc(v.name||'')+'</b><small>'+esc(v.note||'')+'</small></div>').join('');
      return '<div class="ws-head"><div><span class="eyebrow">茶影导演 · 本商品成片</span><h3>'+p.name+' · '+vs.length+' 条成片</h3><p>成片来源：本商品图生视频工作流的真实产物（'+vs.length+' 条）。参考图：第 '+(state.selectedImage+1)+' 张（'+esc(sel.name)+'）。下方也可用实时图生视频按所选图重新出片。</p></div>'+
        '<div class="ws-actions">'+btns+'<button class="btn sm primary" data-step-go="audit">送把关掌柜审核 →</button></div></div>'+
        '<div class="ws-info"><span>成片 '+vs.length+' 条</span><span>参考图：第 '+(state.selectedImage+1)+' 张</span><span>授权：'+esc(p.authorized)+'</span></div>'+
        '<div class="dir-layout"><div class="phone"><video src="'+main.src+'" poster="'+sel.src+'" controls playsinline></video><span class="phone-tag">成片 1 · '+esc(main.name||'')+'</span></div><div class="dir-side"><div class="mini-card"><img src="'+sel.src+'" alt=""><div><b>参考图：第 '+(state.selectedImage+1)+' 张 · '+esc(sel.name)+'</b><small>已记录选图编号；成片为本商品工作流产物</small></div></div><h4>本商品成片</h4><div class="story-list">'+list+'</div><div class="task-note">来源与版本见下载文件名；如成片来自实时图生视频，来源图为当时所选参考图。</div><div class="btn-row" style="margin-top:10px">'+(second?'<button class="btn sm" data-download-asset="'+second.src+'" data-download-name="'+esc(p.name)+'-'+esc(second.name||'成片 2')+'.mp4">下载成片 2 ↓</button>':'')+'<button class="btn sm" data-step-go="image">← 换一张图</button></div></div></div>'+liveVideo+filmPanel(p);
    }
    return '<div class="ws-head"><div><span class="eyebrow">茶影导演 · 交付</span><h3>'+p.name+' · 竖屏 30 秒</h3><p>成片来源：现有竖屏成片（'+VIDEO.spec+'）。参考图：第 '+(state.selectedImage+1)+' 张（'+sel.name+'）。当前为已有素材展示，实时生成服务尚未接入，不冒充由这张图实时生成。</p></div>'+
      '<div class="ws-actions"><button class="btn sm" data-download-asset="'+p.videoAsset+'" data-download-name="'+esc(p.name)+'-竖屏30秒.mp4">下载视频 ↓</button><button class="btn sm primary" data-step-go="audit">送把关掌柜审核 →</button></div></div>'+
      '<div class="ws-info"><span>素材来源：现有成片</span><span>参考图：第 '+(state.selectedImage+1)+' 张</span><span>授权：'+p.authorized+'</span><span>生成方式：已有素材（未实时生成）</span></div>'+
      '<div class="dir-layout"><div class="phone"><video src="'+p.videoAsset+'" poster="'+VIDEO.poster+'" controls playsinline></video><span class="phone-tag">竖屏 9:16 · 30 秒</span></div><div class="dir-side"><div class="mini-card"><img src="'+sel.src+'" alt=""><div><b>参考图：第 '+(state.selectedImage+1)+' 张 · '+sel.name+'</b><small>仅作参考；当前成片不随参考图变化</small></div></div><h4>成片来源与结构</h4><div class="story-list"><div><span class="t">来源</span><b>已有成片</b><small>clip-vertical.mp4 · 1080×1920 · 30 秒 · 无配音</small></div><div><span class="t">00:00</span><b>前三秒钩子</b><small>“冬日，留一刻给茶。”</small></div><div><span class="t">00:03</span><b>产品亮相</b><small>云岫白茶真实包装 · 拉近镜头</small></div><div><span class="t">00:12</span><b>冲泡与汤色</b><small>白瓷杯 · 真实汤色</small></div></div><div class="task-note">当前没有按第 '+(state.selectedImage+1)+' 张图实时生成新成片的服务；下载文件名随茶品，但成片本身是现有云岫白茶素材。如需按所选图生成，请待生成服务接入。</div><div class="btn-row" style="margin-top:10px"><button class="btn sm" data-toast="已记录修改意见：重剪第 3 镜；当前素材保持不变">重剪第 3 镜</button><button class="btn sm" data-step-go="image">← 换一张图</button></div></div></div>'+filmPanel(p);
  }
  function writerResult(){
    const labels={moments:'朋友圈',xhs:'小红书',live:'直播话术'};
    const ch=state.channel;
    return '<div class="ws-head"><div><span class="eyebrow">文案先生 · 交付</span><h3>'+PRODUCTS[state.product].name+' · '+labels[ch]+'</h3><p>可直接修改、复制、下载；发布与排期需先授权渠道。</p></div><div class="ws-actions"><button class="btn sm" data-copy-draft>复制全文</button><button class="btn sm primary" data-step-go="audit">送把关掌柜审核 →</button></div></div>'+
      '<div class="ws-info"><span>交付：'+(ch==='moments'?'7 条':ch==='xhs'?'3 篇':'1 份')+'</span><span>0 额度</span><span>缺少资料：无</span>'+(isCustomProduct()?'<span>来源：按当前商品资料生成</span>':'')+'</div>'+
      '<div class="channel-tabs">'+Object.keys(labels).map(k=>'<button data-channel="'+k+'" class="'+(k===ch?'on':'')+'">'+labels[k]+'</button>').join('')+'</div>'+
      '<textarea class="ws-draft" aria-label="编辑文稿">'+esc(wtext(ch))+'</textarea>'+
      (permOf(PRODUCTS[state.product]).copy?'<div class="btn-row" style="margin-top:8px"><button class="btn sm primary" data-wf-copy>按当前商品生成文案</button></div>':'<div class="task-note">当前商品未授予「文案」许可，不能生成；可在「我的商品」补充授权。</div>')+
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm" data-download-text>下载文稿 ↓</button><button class="btn sm" data-toast="已保存为草稿；未检测到已授权发布渠道，不显示排期成功">排期发布</button></div>';
  }
  function guardResult(){
    const res=auditCheck(state.auditText);
    const n=res.risks.length;
    const status=state.auditRecord?'<span class="pill wait">已提交人工复核 · '+state.auditRecord.time+'</span>':(res.hit?'<span class="pill danger">发现风险</span>':'<span class="pill wait">待人工复核</span>');
    let summary='';
    if(res.hit){
      const first=res.risks.map(r=>{const m=(state.auditText.match(r.re)||[])[0]||r.label;return '“'+m+'”：'+r.reason;}).join('；');
      summary='<div class="audit-summary danger"><div class="as-line">发现 '+n+' 处风险，建议修改后再复核。</div><p class="as-risk">'+esc(first)+'</p><div class="as-fix"><b>建议改为：</b>'+esc(state.auditRevised||res.fix)+'</div><div class="btn-row"><button class="btn primary" data-audit-adopt>采用改稿</button><button class="btn" data-copy-fix>复制改稿</button><button class="btn" data-download-audit-zip>下载报告</button><button class="btn" data-audit-details>查看依据</button><button class="btn" data-audit-review>提交人工复核</button></div><div class="as-meta">'+status+'</div></div>';
    } else {
      summary='<div class="audit-summary pass"><div class="as-line">本次检查暂未发现已覆盖规则中的明显风险</div><p class="as-risk">发布前请确认产品资料与表述一致；本结果不构成“可以发布”的承诺，仍需人工复核并留存记录。</p><div class="btn-row"><button class="btn" data-copy-fix>复制文案</button><button class="btn" data-download-audit-zip>下载报告</button><button class="btn" data-audit-details>查看依据</button><button class="btn" data-audit-review>提交人工复核</button></div><div class="as-meta">'+status+'</div></div>';
    }
    const risks=res.hit?'<div class="gr danger" style="margin-top:10px"><b>发现风险：'+Array.from(new Set(res.risks.map(r=>r.label))).join(' / ')+'</b>'+res.risks.map(r=>'<p><strong>'+r.label+'：</strong>'+r.reason+'</p>').join('')+'<div class="gr-evidence"><b>证据缺口</b><span>普通食品功效 / 专业服务边界 / 包装与检测报告资料未覆盖本次表述。</span></div><div class="gr-fix"><b>改稿建议（保留真实卖点）</b><span>'+esc(res.fix)+'</span></div></div>':'';
    const details='<details class="audit-details"'+(state.auditRecord?' open':'')+'><summary>查看检测范围、原稿与证据缺口</summary><div class="audit-detail-body">'+
      '<label class="field-label" for="auditInput">待审原文（可修改后重新检查）</label><textarea id="auditInput" class="ws-draft short audit-input" aria-label="待审原文">'+esc(state.auditText)+'</textarea>'+
      '<div class="btn-row" style="margin-top:8px"><button class="btn sm" data-audit-run>重新检查</button><button class="btn sm" data-step-go="done">进入下载 →</button></div>'+
      '<div class="ws-info" style="margin-top:10px"><span class="pill done">已检查</span>'+(res.hit?'<span class="pill danger">发现风险</span>':'<span class="pill done">暂未发现明显风险</span>')+'<span class="pill wait">缺证：检测报告</span><span class="pill">未检查：图片文字 / 字幕口播</span></div>'+
      risks+'<div class="rule-tags"><span>已检查 · 普通食品功效</span><span>已检查 · 绝对化用语</span><span>已检查 · 产地年份山头</span><span>缺证 · 检测报告</span><span>缺证 · 产地证明</span><span>未检查 · 字幕口播与图片文字</span></div></div></details>';
    return '<div class="ws-head"><div><span class="eyebrow">把关掌柜 · 交付</span><h3>宣传审核 · '+PRODUCTS[state.product].name+'</h3></div></div>'+summary+details;
  }
  function doneResult(){
    const p=PRODUCTS[state.product],imgs=imagesForProduct();
    const vs=(p.videos&&p.videos.length)?p.videos:(p.videoAsset?[{src:p.videoAsset,name:'竖屏 30 秒'}]:[]);
    const imgRows=imgs.map(im=>{const ext=(im.src.split('.').pop()||'jpg');return '<button class="file-row" data-download-asset="'+im.src+'" data-download-name="'+esc(p.name+'-'+im.name)+'.'+ext+'"><span>图片</span><b>'+esc(im.name)+' · '+esc(im.spec)+'</b><em>下载 ↓</em></button>'}).join('');
    const vRows=vs.map((v,i)=>'<button class="file-row" data-download-asset="'+v.src+'" data-download-name="'+esc(p.name+'-'+v.name)+'.mp4"><span>视频</span><b>'+esc(v.name)+'</b><em>下载 ↓</em></button>').join('');
    return '<div class="ws-head"><div><span class="eyebrow">任务完成 · 交付</span><h3>选茶品 → 做图 → 做视频 → 审核 → 下载</h3><p>'+(p.workflowRun?'本页列出该商品真实工作流产物：'+imgs.length+' 张套图、'+vs.length+' 条成片。':'每个文件都可单独下载；审核包会读取当前茶品、原稿、改稿与复核状态。')+'</p></div><div class="ws-actions"><button class="btn sm primary" data-download-audit-zip>下载审核包 zip</button>'+(p.workflowRun?'':'<button class="btn sm" data-download-asset="assets/云岫白茶-春节营销包.zip" data-download-name="云岫白茶-素材包.zip">下载素材 zip</button>')+'</div></div>'+
      '<div class="ws-info"><span>茶品：'+p.name+'</span><span>商品编号：'+p.id+'</span>'+(p.sourceHash?'<span>源图摘要：'+p.sourceHash.slice(0,8)+'…</span>':'')+'<span>'+imgs.length+' 张商品图</span><span>'+vs.length+' 条视频</span><span>审核状态：'+(state.auditRecord?'已提交人工复核':'待人工复核')+'</span></div>'+
      '<div class="done-grid"><div class="done-box"><h4>交付清单</h4><div class="file-list">'+(imgRows||'<div class="task-note">当前商品暂无图片工作流产物。</div>')+(vRows||'')+'</div></div><div class="done-box"><h4>审核与发布状态</h4><div class="done-status"><div><span class="pill done">'+(p.workflowRun?'工作流产物已归档':'已过图')+'</span><p>'+imgs.length+' 张商品图'+(p.workflowRun?'来自图生图工作流，保留真实包装与品牌文字。':'保留真实包装，已通过包装与文字检查。')+'</p></div><div><span class="pill wait">待人工复核</span><p>'+(state.auditRecord?'已提交人工复核：'+state.auditRecord.time+'，记录已保存。':'尚未提交人工复核；发布前需确认并留存记录。')+'</p></div><div><span class="pill">发布</span><p>未授权渠道，不显示发布成功；接入渠道后可排期并获取回执。</p></div></div><div class="btn-row" style="margin-top:12px"><button class="btn primary" data-focus-input>继续修改</button></div></div></div>';
  }
  function chiefResult(){
    if(state.planConfirmed){
      return '<div class="ws-head"><div><span class="eyebrow">大掌柜 · 任务编排</span><h3>计划已确认 · 正在执行</h3><p>6 位伙计协作；每项交付可单独重做、下载与继续修改。</p></div><div class="ws-actions"><button class="btn sm primary" data-step-go="image">进入下一步：商品图 →</button></div></div>'+execSummary();
    }
    return '<div class="ws-head"><div><span class="eyebrow">大掌柜 · 任务编排</span><h3>福鼎白茶 · 春节销售</h3><p>先读取已授权商品档案和图片，只追问必需信息；确认后再执行。</p></div><div class="ws-actions"><button class="btn sm primary" data-chief-confirm>确认执行计划</button></div></div>'+
      '<div class="ws-info"><span>需确认后执行</span><span>6 位伙计协同</span><span>预计 8 分钟</span><span>预计 6 额度</span><span>已读取档案：'+PRODUCTS[state.product].name+'</span></div>'+
      '<div class="clarify-box"><h4>执行前只确认 4 件事</h4><div class="clarify-grid"><label><span>目标销量</span><input value="60 罐"></label><label><span>实际售价</span><input value="'+PRODUCTS[state.product].price+'"></label><label><span>主要渠道</span><input value="门店到店 / 朋友圈 / 企业团购"></label><label><span>新老客偏好</span><input value="送礼 / 自饮"></label></div><p class="tiny-note">已从档案读取：规格 '+PRODUCTS[state.product].spec+'、真实包装图、品牌口径。</p></div>'+
      '<div class="plan-table"><table class="table"><thead><tr><th>分工</th><th>交付物</th><th>关键检查</th></tr></thead><tbody><tr><td><b>生意军师</b></td><td>1 份销售计划</td><td>目标、渠道、客群与售价明确</td></tr><tr><td><b>丹青画师</b></td><td>4 张商品图</td><td>不重复，包装与实物一致</td></tr><tr><td><b>茶影导演</b></td><td>1 条竖屏视频</td><td>可播放，1080×1920 · 30 秒 · 无配音</td></tr><tr><td><b>文案先生</b></td><td>7 天推广文案</td><td>每条对应渠道、客群与行动</td></tr><tr><td><b>把关掌柜</b></td><td>1 份审核记录</td><td>待补证据与人工确认项可追溯</td></tr></tbody></table></div>';
  }
  function execSummary(){
    return '<div class="ws-info"><span>状态：执行中</span><span>6 位伙计</span><span>预计 8 分钟</span><span>费用按实际生成结算</span></div><div class="exec-list"><div class="exec-item"><div class="exec-top"><b>生意军师 · 1 份销售计划</b><span class="pill done">已完成</span></div><small>目标、渠道、客群与售价已明确</small></div><div class="exec-item"><div class="exec-top"><b>丹青画师 · 4 张商品图</b><span class="pill run">可查看</span></div><small>不重复，包装与实物一致</small></div><div class="exec-item"><div class="exec-top"><b>茶影导演 · 1 条竖屏视频</b><span class="pill run">可查看</span></div><small>1080×1920 · 30 秒 · 无配音（字幕版）</small></div><div class="exec-item"><div class="exec-top"><b>文案先生 · 7 天推广文案</b><span class="pill run">可查看</span></div><small>每条对应渠道、客群与行动</small></div><div class="exec-item"><div class="exec-top"><b>把关掌柜 · 1 份审核记录</b><span class="pill wait">待人工复核</span></div><small>标出证据缺口与改稿，不直接承诺可发布</small></div></div>';
  }
  function strategistResult(){
    return '<div class="ws-head"><div><span class="eyebrow">生意军师 · 交付</span><h3>'+PRODUCTS[state.product].name+' · 春节销售计划</h3><p>基于已授权茶品档案；客户联系与付费动作先获授权。</p></div><div class="ws-actions"><button class="btn sm" data-toast="已生成可发送话术，需您确认后发送">生成客户话术</button><button class="btn sm primary" data-step-go="audit">送把关掌柜审核 →</button></div></div>'+
      '<div class="ws-info"><span>交付：1 份销售计划</span><span>缺少：目标销量 / 主要渠道</span><span>客户：仅已授权</span></div>'+
      '<div class="plan-grid"><div class="plan-box"><h4>计划要素</h4><dl><dt>目标</dt><dd>春节前售出 60 罐 · 目标 1.19 万</dd><dt>售价</dt><dd>建议零售 '+PRODUCTS[state.product].price+'</dd><dt>渠道</dt><dd>门店到店 · 朋友圈 · 企业团购</dd><dt>客群</dt><dd>老客复购 · 新客送礼 / 自饮</dd></dl></div><div class="plan-box"><h4>客户跟进（仅已授权）</h4><div class="follow-list"><div><b>林女士 · 高意向</b><small>昨天试饮白茶 · 预算 800 元</small><button class="btn sm" data-toast="已生成专属话术，发送前需您确认">生成话术</button></div><div><b>陈先生 · 企业团购</b><small>年会伴手礼 80 份 · 待提案</small><button class="btn sm" data-toast="已生成企业提案">生成提案</button></div><div><b>周女士 · 老客</b><small>32 天未回 · 常买明前龙井</small><button class="btn sm" data-toast="已生成复购提醒">复购提醒</button></div></div></div></div>';
  }
  function teaResult(){
    return '<div class="ws-head"><div><span class="eyebrow">茶养先生 · 交付</span><h3>8 人茶养体验 · 冬至围炉白茶席</h3><p>服务前准备 → 器具物料 → 偏好记录 → 现场流程 → 主持稿 → 注意事项 → 回访表</p></div><div class="ws-actions"><button class="btn sm" data-download-text="tea">下载方案 ↓</button><button class="btn sm primary" data-step-go="audit">送把关掌柜审核 →</button></div></div>'+
      '<div class="ws-info"><span>8 人 / 90 分钟</span><span>依据：内部服务规范（待核实正式标准编号）</span><span>普通茶饮不承诺治疗</span></div>'+
      '<div class="standard-box"><b>依据说明</b><p>以下“规范依据”仅引用内部服务规范 v1.0 的流程条款，正式标准名称、编号、版本、适用范围与具体条款需核实后再标注；未核实内容作为活动建议，不写成强制要求。<br><span class="ai-idea">茶点搭配与主持串词为 AI 创意建议，不代表标准条款。</span></p></div>'+
      '<div class="tea-grid"><div class="tea-box"><h4>服务前准备清单</h4><ul><li>确认 8 位客人人数与饮茶偏好</li><li>确认无咖啡因 / 无茶选项</li><li>核对茶品批次与真实包装</li><li>准备偏好记录表与品鉴卡</li></ul></div><div class="tea-box"><h4>器具物料</h4><ul><li>品茗杯 8 只 · 盖碗 2 只</li><li>公道杯 · 饮用水 · 温水壶</li><li>干茶盘 · 茶巾 · 纸笔</li><li>清淡茶点（AI 建议：米糕）</li></ul></div><div class="tea-box"><h4>现场流程 · 90 分钟</h4><ul><li>00–10 入席 · 询问偏好</li><li>10–30 观干茶 · 闻香</li><li>30–60 两种冲泡对照品饮</li><li>60–90 交流风味 · 自愿预约</li></ul></div><div class="tea-box"><h4>注意事项与回访</h4><ul><li>席间备温水与无茶选项</li><li>不以饮茶替代诊疗</li><li>不承诺治疗效果</li><li>回访表：口味偏好 / 是否再次预约</li></ul></div></div>';
  }
  function promoResult(name){
    const missing=name.includes('武夷岩茶');
    const rockSku=name.includes('武夷岩韵');
    let data;
    if(missing)data={img:'',price:'待核',commission:'待核',stock:'38 罐',title:'武夷岩茶 · 肉桂',mode:'missing'};
    else if(rockSku)data={img:'',price:'¥268',commission:'15%',stock:'38 罐',title:'武夷岩韵 · 肉桂',mode:'partial'};
    else if(name.includes('礼盒'))data={img:'',price:'¥298',commission:'20%',stock:'24 盒',title:'冬日茶礼 · 双罐礼盒',mode:'novideo'};
    else data={img:'assets/work-1.jpg',price:'¥198',commission:'18%',stock:'60 罐',title:name,mode:'full'};
    let head;
    if(data.mode==='missing')head='<div class="ws-head"><div><span class="eyebrow">大掌柜 · 推广包</span><h3>'+data.title+' · 推广包待补齐</h3><p>缺少真实包装照与素材许可信息：暂不能生成可下载的海报与视频，也不借用其他茶品的成片。</p></div></div>';
    else if(data.mode==='partial')head='<div class="ws-head"><div><span class="eyebrow">大掌柜 · 推广包</span><h3>'+data.title+' · 个人推广包</h3><p>已核验授权：该商品素材许可为图 / 文案，不含视频；报价与佣金口径与所选商品一致。</p></div></div>';
    else if(data.mode==='novideo')head='<div class="ws-head"><div><span class="eyebrow">大掌柜 · 推广包</span><h3>'+data.title+' · 个人推广包</h3><p>已核验授权：该礼盒许可含图 / 视频 / 文案，但目前没有对应成片，视频暂不提供；不借用云岫白茶的成片。</p></div></div>';
    else head='<div class="ws-head"><div><span class="eyebrow">大掌柜 · 推广包</span><h3>'+data.title+' · 个人推广包</h3><p>已核验授权：该商品的图 / 视频 / 文案许可范围，报价与佣金口径与所选商品一致。</p></div></div>';
    let info;
    if(data.mode==='missing')info='<div class="ws-info"><span>授权：待补资料</span><span>参考价：待核</span><span>佣金：待核</span><span>库存 38 罐</span><span>素材：尚未接入</span></div>';
    else info='<div class="ws-info"><span>授权：已核验'+(data.mode==='partial'?'（图 / 文案）':'（图 / 视频 / 文案）')+'</span>'+(data.mode==='novideo'?'<span>成片：暂无</span>':'')+'<span>建议零售价 '+data.price+'</span><span>佣金 '+data.commission+'（按实付）</span><span>库存 '+data.stock+'</span></div>';
    let inbox;
    if(data.mode==='missing')inbox='<ul class="promo-list"><li>商品海报 3 张 — 待补实拍图后生成</li><li>竖屏带货视频 1 条 — 尚未制作，不借用其他茶品成片</li><li>朋友圈文案 7 条 — 可先生成草稿，发布前待审</li><li>专属推广链接 — 未授权渠道，接入后生成</li></ul>';
    else if(data.mode==='partial')inbox='<ul class="promo-list"><li>商品海报 — 待补该商品包装图</li><li>竖屏带货视频 1 条 — <b>该商品未授权视频素材</b>，暂不提供</li><li>朋友圈文案 7 条 — 按图 / 文案许可生成</li><li>专属推广链接（接入后生成）</li></ul>';
    else if(data.mode==='novideo')inbox='<ul class="promo-list"><li>商品海报 — 待补该礼盒包装图</li><li>竖屏带货视频 1 条 — <b>暂无对应成片</b>，不借用云岫视频</li><li>朋友圈文案 7 条 — 按授权生成</li><li>专属推广链接（接入后生成）</li></ul>';
    else inbox='<ul class="promo-list"><li>商品海报 3 张</li><li>竖屏带货视频 1 条（1080×1920 · 30 秒 · 无配音）</li><li>朋友圈文案 7 条</li><li>专属推广链接（接入后生成）</li></ul>';
    let actions;
    if(data.mode==='missing')actions='<button class="btn sm primary" data-toast="已打开补图入口：请上传真实包装照，授权信息由门店确认">补实拍图与授权 →</button><button class="btn sm" data-toast="已生成文案草稿（7 条），发布前需送把关掌柜审核">生成文案草稿</button>';
    else if(data.mode==='partial')actions='<button class="btn sm primary" data-upload-cta>补充商品实拍图</button><button class="btn sm" data-toast="该商品素材许可不含视频；需先取得授权">视频未授权</button><button class="btn sm" data-toast="已复制朋友圈文案 7 条">复制文案</button>';
    else if(data.mode==='novideo')actions='<button class="btn sm primary" data-upload-cta>补充商品实拍图</button><button class="btn sm" data-toast="该礼盒暂无对应成片；视频待拍摄，不借用云岫视频">视频待拍摄</button><button class="btn sm" data-toast="已复制朋友圈文案 7 条">复制文案</button>';
    else actions='<button class="btn sm primary" data-download-asset="'+data.img+'" data-download-name="'+esc(data.title)+'-推广海报.jpg">下载海报 ↓</button><button class="btn sm" data-download-asset="assets/clip-vertical.mp4" data-download-name="'+esc(data.title)+'-带货视频.mp4">下载视频 ↓</button><button class="btn sm" data-toast="已复制朋友圈文案 7 条">复制文案</button>';
    return head+info+'<div class="promo-grid">'+(data.img?'<img src="'+data.img+'" alt="">':'<div class="promo-noimg">该商品实拍图待补充</div>')+'<div class="plan-box"><h4>'+(data.mode==='missing'?'推广包待补齐':'推广包内含')+'</h4>'+inbox+'<div class="btn-row" style="margin-top:10px">'+actions+'</div></div></div>';
  }

  /* 动作 */
  function stepGo(step,customText){
    state.task=null;
    if(step==='image'){
      state.agent='painter';state.step='image';
      appendUser(customText||'开始做图。',state.attachments);appendAssistant(agentReply('painter',customText||''),painterResult(),{title:'商品图 4 张',desc:'丹青画师 · 已有素材',img:PRODUCTS[state.product].img||'',downloadPath:PRODUCTS[state.product].img||''});
    } else if(step==='video'){
      state.agent='director';state.step='video';
      const imgs=imagesForProduct();const p=PRODUCTS[state.product];
      if(state.selectedImage>=imgs.length)state.selectedImage=0;
      const sel=imgs[state.selectedImage];
      const label=sel?'用第 '+(state.selectedImage+1)+' 张图（'+sel.name+'）做一条带货视频。':'查看该商品的视频能力。';
      appendUser(customText||label,state.attachments);
      appendAssistant(agentReply('director',customText||''),directorResult(),{title:'图生视频 · 约 6 秒',desc:'茶影导演 · '+(sel?'第 '+(state.selectedImage+1)+' 张图':'待核授权'),video:true,img:VIDEO.poster,downloadPath:p.videoAsset||''});
    } else if(step==='audit'){
      state.agent='guard';state.step='audit';
      state.auditOriginal=state.auditText;state.auditRevised='';state.auditApproved=false;state.auditRecord=null;
      appendUser(customText||'请把关掌柜审核即将发布的文案与素材。');
      appendAssistant('我已检查这段原文。风险、证据缺口与改稿放在下面；不直接承诺可以发布。',guardResult(),{title:'宣传审核记录',desc:'把关掌柜 · '+PRODUCTS[state.product].name,ico:'审'});
    } else if(step==='done'){
      state.agent='guard';state.step='done';
      appendAssistant('整套文件已备齐，可在下方逐项下载；审核包会读取当前审核记录。发布前请完成人工复核。',doneResult(),{title:'交付清单',desc:'当前任务 · '+PRODUCTS[state.product].name,ico:'包'});
    }
    $('#workTitle').textContent=AGENTS[state.agent].name;$('#workSub').textContent=AGENTS[state.agent].role;$('#wrAvatar').src=AGENTS[state.agent].img;
  }

  /* 下载 */
  function downloadBlob(name,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
  function downloadAsset(path,name){
    const abs=new URL(path,location.href).href;
    const inline=window.CZG_ASSETS&&window.CZG_ASSETS[path];
    function fromInline(){return fetch(inline).then(r=>r.blob()).then(b=>downloadBlob(name||path.split('/').pop(),b));}
    if(location.protocol==='http:'||location.protocol==='https:'){
      fetch(abs).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.blob()}).then(b=>downloadBlob(name||path.split('/').pop(),b)).catch(()=>{if(inline)fromInline().catch(()=>toast('下载失败：文件读取不到，作品仍保留在工作台'));else toast('下载失败：文件读取不到，作品仍保留在工作台')});
    } else if(inline){
      fromInline().catch(()=>toast('下载失败：离线数据读取失败，作品仍保留'));
    } else {
      toast('离线版未内置该文件；请改用本地预览服务下载，当前对话不会丢失');
    }
  }
  function downloadText(name,text){downloadBlob(name,new Blob([text],{type:'text/plain;charset=utf-8'}))}
  /* 最小 zip（store） */
  function crc32(u8){let crc=0xffffffff;for(let i=0;i<u8.length;i++){crc^=u8[i];for(let j=0;j<8;j++)crc=(crc>>>1)^(0xEDB88320&-(crc&1))}return (crc^0xffffffff)>>>0}
  function makeZip(files){
    const enc=new TextEncoder();const locals=[],centrals=[];let offset=0;
    files.forEach(f=>{
      const nb=enc.encode(f.name),data=enc.encode(f.data),crc=crc32(data);
      const lh=new Uint8Array(30+nb.length);const dv=new DataView(lh.buffer);
      dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(6,0x0800,true);dv.setUint16(8,0,true);dv.setUint16(10,0,true);dv.setUint16(12,0,true);dv.setUint32(14,crc,true);dv.setUint32(18,data.length,true);dv.setUint32(22,data.length,true);dv.setUint16(26,nb.length,true);dv.setUint16(28,0,true);lh.set(nb,30);
      const ch=new Uint8Array(46+nb.length);const dc=new DataView(ch.buffer);dc.setUint32(0,0x02014b50,true);dc.setUint16(4,20,true);dc.setUint16(6,20,true);dc.setUint16(8,0x0800,true);dc.setUint16(10,0,true);dc.setUint16(12,0,true);dc.setUint16(14,0,true);dc.setUint32(16,crc,true);dc.setUint32(20,data.length,true);dc.setUint32(24,data.length,true);dc.setUint16(28,nb.length,true);dc.setUint16(30,0,true);dc.setUint16(32,0,true);dc.setUint16(34,0,true);dc.setUint16(36,0,true);dc.setUint32(38,0,true);dc.setUint32(42,offset,true);ch.set(nb,46);
      locals.push(lh,data);centrals.push(ch);offset+=lh.length+data.length;
    });
    const cdSize=centrals.reduce((a,b)=>a+b.length,0);const end=new Uint8Array(22);const de=new DataView(end.buffer);de.setUint32(0,0x06054b50,true);de.setUint16(8,files.length,true);de.setUint16(10,files.length,true);de.setUint32(12,cdSize,true);de.setUint32(16,offset,true);
    return new Blob(locals.concat(centrals,[end]),{type:'application/zip'});
  }
  function downloadAuditZip(){
    const res=auditCheck(state.auditText);
    const date=new Date().toLocaleString('zh-CN',{hour12:false});
    const risks=res.hit?res.risks.map(r=>r.label+'：'+r.reason).join('\n'):'未发现已覆盖规则中的明显风险';
    const files=[
      {name:'任务信息.txt',data:'商品编号：'+PRODUCTS[state.product].id+'\n茶品：'+PRODUCTS[state.product].name+'\n品牌 / 规格：'+(PRODUCTS[state.product].brand||'—')+' / '+(PRODUCTS[state.product].spec||'—')+'\n源图摘要：'+(PRODUCTS[state.product].sourceHash||'—')+'\n选图编号：第 '+(state.selectedImage+1)+' 张\n活动主题：'+(state.theme||'未限定')+'\n作品版本：v1\n工作流任务：'+(PRODUCTS[state.product].workflowRun||'—')+'\n导出时间：'+date},
      {name:'审核原稿.txt',data:'原稿：'+state.auditOriginal+'\n当前待审：'+state.auditText},
      {name:'审核记录.txt',data:'审核结果：'+(res.hit?'发现风险':'暂未发现已覆盖规则中的明显风险')+'\n风险：'+risks+'\n改稿：'+(state.auditRevised||res.fix||'无')+'\n人工复核状态：'+(state.auditRecord?state.auditRecord.status+'（'+state.auditRecord.time+'）':'未提交人工复核')+'\n说明：本次检查不构成可以发布的承诺。'}
    ];
    downloadBlob('审核记录-'+PRODUCTS[state.product].name.replace(/\s|·/g,'')+'.zip',makeZip(files));
    toast('已导出当前任务的审核包（含最新原稿、改稿与复核状态）');
  }

  function permToggle(pid,key){
    const p=PRODUCTS[pid];if(!p)return;
    ensureServerProduct(p).then(()=>{
      const k=Object.assign({},permOf(p));k[key]=!k[key];k.archive=true;k.publish=false;
      return fetch(wfUrl('/api/products/'+encodeURIComponent(pid)+'/permissions'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({permissions:k})});
    }).then(r=>r&&r.json()).then(j=>{
      if(!j||!j.ok){wfToast('授权更新失败',(j&&j.error)||'服务不可达');return}
      const sp=j.product;registerProduct(sp,isCustomProduct(p));renderProducts();renderProductBar();
      toast('已更新授权：'+permText(sp)+' · 版本 v'+sp.version);
    }).catch(e=>wfToast('授权更新失败',String(e).slice(0,100)));
  }
  function prodSave(pid){
    const p=PRODUCTS[pid];if(!p)return;
    const box=document.querySelector('[data-pedit="'+pid+'"]');if(!box)return;
    const get=k=>{const el=box.querySelector('[data-pf="'+k+'"]');return el?el.value.trim():''};
    const payload={id:pid,account:auth.phone||'',name:get('name'),brand:get('brand'),category:get('category'),spec:get('spec'),
      source_path:p.sourcePath||'',source_hash:p.sourceHash||'',permissions:permOf(p),note:'人工修订'};
    if(!payload.name){wfToast('缺少品名','完整品名不能为空');return}
    if(!WF.online||!WF.versionOk){wfToast('无法保存','服务不可达或版本不符，未写入版本记录');return}
    fetch(wfUrl('/api/products'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
      .then(r=>r.json()).then(j=>{
        if(!j||!j.ok){wfToast('保存失败',(j&&j.error)||'未知错误');return}
        registerProduct(j.product,isCustomProduct(p));renderProducts();renderProductBar();
        toast('已保存 · 商品 v'+j.product.version+'（历史版本保留）');
      }).catch(e=>wfToast('保存失败',String(e).slice(0,100)));
  }

  /* 事件委托 */
  document.addEventListener('click',e=>{
    const cpf=e.target.closest('[data-copy-fix]');if(cpf){const r=auditCheck(state.auditText);copyText(state.auditRevised||r.fix||state.auditText);return}
    const stp=e.target.closest('[data-start-pending]');if(stp){if(pendingTask.id){runTaskById(pendingTask.id,pendingTask.text);}return}
    const dl=e.target.closest('[data-download-asset]');if(dl){e.preventDefault();downloadAsset(dl.dataset.downloadAsset,dl.dataset.downloadName);return}
    const daz=e.target.closest('[data-download-audit-zip]');if(daz){downloadAuditZip();return}
    const pan=e.target.closest('[data-panel-scroll]');if(pan){const el=document.querySelector('[data-msgid="'+pan.dataset.panelScroll+'"]');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
    const fav=e.target.closest('[data-fav]');if(fav){const id=fav.dataset.fav;const i=state.favs.indexOf(id);if(i>=0)state.favs.splice(i,1);else state.favs.push(id);saveStore();renderWorkshops(($('#wsSearch')&&$('#wsSearch').value)||'');return}
    const tid=e.target.closest('[data-task-id]');if(tid){runTaskById(tid.dataset.taskId);return}
    const dtk=e.target.closest('[data-download-task]');if(dtk){taskDownloadText();return}
    const act=e.target.closest('[data-action]');if(act){handleAction(act.dataset.action);return}
    const wo=e.target.closest('[data-work-open]');if(wo){handleWorkOpen(wo.dataset.workOpen);return}
    const wm=e.target.closest('[data-work]');if(wm){handleWorkOpen(wm.dataset.work+':'+DEFAULT_STEP[wm.dataset.work]);return}
    const vEl=e.target.closest('[data-v]');if(vEl){go(vEl.dataset.v);return}
    const taskEl=e.target.closest('[data-task]');if(taskEl){doTask(taskEl.dataset.task);closePalette();return}
    const stepEl=e.target.closest('[data-step-go]');if(stepEl){if(stepEl.dataset.stepGo==='audit'){const draft=stepEl.closest('.result-inline')?.querySelector('textarea.ws-draft:not(.audit-input)');state.auditText=(draft?draft.value:wtext(state.channel||'moments')).trim();if(!state.auditText||state.auditText.startsWith('【待生成】')){toast('请先提交要审核的文案；图片文字需人工核对');return;}}stepGo(stepEl.dataset.stepGo);return}
    const sel=e.target.closest('[data-select-image]');if(sel){state.selectedImage=+sel.dataset.selectImage;const imgs=imagesForProduct();const im=imgs[state.selectedImage];const ri=sel.closest('.result-inline');if(ri)ri.innerHTML=painterResult();appendAssistant('已选中第 '+(state.selectedImage+1)+' 张：'+(im?im.name:'')+'（'+(im?im.spec:'')+'）。后续做视频会使用这张作为参考图（是否生成看该商品视频授权）。','');return}
    const zoom=e.target.closest('[data-zoom]');if(zoom){const lb=$('#lightbox');$('#lightboxImg').src=zoom.dataset.zoom;lb.classList.add('on');return}
    const aud=e.target.closest('[data-audit-run]');if(aud){const inp=document.querySelector('.audit-input');if(inp)state.auditText=inp.value.trim()||state.auditText;const res=auditCheck(state.auditText);const ri=aud.closest('.result-inline');if(ri)ri.innerHTML=guardResult();toast(res.hit?'发现风险：'+res.risks[0].label:'本次检查暂未发现已覆盖规则中的明显风险');return}
    const adet=e.target.closest('[data-audit-details]');if(adet){const d=adet.closest('.result-inline').querySelector('.audit-details');if(d){d.open=!d.open;adet.textContent=d.open?'收起依据':'查看依据';if(d.open)d.scrollIntoView({block:'nearest'})}return}
    const adopt=e.target.closest('[data-audit-adopt]');if(adopt){const r=auditCheck(state.auditText);if(!r.hit)return;state.auditRevised=r.fix;state.auditText=r.fix;state.auditApproved=true;const ri=adopt.closest('.result-inline');if(ri)ri.innerHTML=guardResult();toast('已采用改稿；仍需人工复核后发布');return}
    const rev=e.target.closest('[data-audit-review]');if(rev){state.auditRecord={status:'待人工复核',time:new Date().toLocaleTimeString('zh-CN',{hour12:false})};const ri=rev.closest('.result-inline');if(ri)ri.innerHTML=guardResult();appendAssistant('已提交人工复核，记录已保存：'+state.auditRecord.time+' · 待人工复核。','',{title:'人工复核记录',desc:'待人工复核 · '+state.auditRecord.time,ico:'核'});return}
    const cc=e.target.closest('[data-chief-confirm]');if(cc){state.planConfirmed=true;const ri=cc.closest('.result-inline');if(ri)ri.innerHTML=chiefResult();appendAssistant('已确认计划，东家。先由丹青画师做 4 张商品图；点“进入下一步”可查看成果。','');return}
    const ch=e.target.closest('[data-channel]');if(ch){state.channel=ch.dataset.channel;state.step=state.channel;appendUser('换成'+({moments:'朋友圈',xhs:'小红书',live:'直播话术'}[state.channel])+'。');appendAssistant(agentReply('writer',''),writerResult(),{title:'文案 · '+({moments:'朋友圈',xhs:'小红书',live:'直播话术'}[state.channel]),desc:'文案先生 · 可直接修改',ico:'文',text:wtext(state.channel)});return}
    const cp=e.target.closest('[data-copy-draft]');if(cp){const ta=cp.closest('.result-inline').querySelector('.ws-draft');copyText(ta?ta.value:wtext(state.channel));return}
    const dt=e.target.closest('[data-download-text]');if(dt){if(dt.dataset.downloadText==='tea'){downloadText('冬至茶会方案-8人.txt','冬日围炉白茶席 · 8 人 / 90 分钟\n\n依据：内部服务规范 v1.0（待核实正式标准编号与条款）\nAI 创意建议：米糕搭配与主持串词\n服务前准备、器具物料、现场流程、注意事项、回访表详见方案。')}else{const ta=dt.closest('.result-inline').querySelector('.ws-draft');downloadText('文案-'+state.channel+'.txt',ta?ta.value:wtext(state.channel))}toast('文稿已下载');return}
    const pt=e.target.closest('[data-product-toggle]');if(pt){const box=$('#currentProduct');box.classList.toggle('open');renderProductBar();return}
    const ps=e.target.closest('[data-product-switch]');if(ps){const ids=Object.keys(PRODUCTS).filter(id=>id!=='unknown');const i=ids.indexOf(state.product);state.product=ids[(i+1)%ids.length];state.selectedImage=0;try{if(auth.phone)localStorage.setItem('czg_v16_product_'+auth.phone,state.product)}catch(e){}renderProductBar();toast('已切换茶品：'+PRODUCTS[state.product].name+' · 素材与授权已重新核对（不回写进行中的任务）');return}
    const up=e.target.closest('[data-upload-cta]');if(up){pickFile('image/*');return}
    const rm=e.target.closest('[data-remove-attach]');if(rm){state.attachments.splice(+rm.dataset.removeAttach,1);renderAttachChips();renderProductBar();return}
    const fi=e.target.closest('[data-focus-input]');if(fi){const w=$('#workInput');if(w){w.focus();w.scrollIntoView({block:'nearest'})}return}
    const wfs=e.target.closest('[data-wf-start]');if(wfs){wfStart(wfs.dataset.wfStart);return}
    const sus=e.target.closest('[data-suite-start]');if(sus){startSuite();return}
    const sup=e.target.closest('[data-suite-pick]');if(sup){pickSuiteStyle(sup.dataset.suitePick,sup.dataset.suiteStyle);return}
    const fls=e.target.closest('[data-film-start]');if(fls){startFilm();return}
    const wfc=e.target.closest('[data-wf-copy]');if(wfc){wfCopyGenerate();return}
    const ptg=e.target.closest('[data-perm-toggle]');if(ptg){const a=ptg.dataset.permToggle.split(':');permToggle(a[0],a[1]);return}
    const pcu=e.target.closest('[data-prod-current]');if(pcu){const id=pcu.dataset.prodCurrent;if(PRODUCTS[id]){state.product=id;state.selectedImage=0;try{if(auth.phone)localStorage.setItem('czg_v16_product_'+auth.phone,id)}catch(e){}renderProductBar();renderProducts();toast('已切换当前商品：'+PRODUCTS[id].name+'（进行中的任务仍归属原商品）')}return}
    const ped=e.target.closest('[data-prod-edit]');if(ped){const box=document.querySelector('[data-pedit="'+ped.dataset.prodEdit+'"]');if(box)box.hidden=!box.hidden;return}
    const psv=e.target.closest('[data-prod-save]');if(psv){prodSave(psv.dataset.prodSave);return}
    const prf=e.target.closest('[data-products-refresh]');if(prf){loadProducts().then(()=>{renderProducts();toast('商品列表已刷新')});return}
    const trf=e.target.closest('[data-tasks-refresh]');if(trf){loadTasks().then(()=>{renderTasks();toast('任务列表已刷新')});return}
    const pop=e.target.closest('[data-perm-open]');if(pop){go('products');renderProducts();toast('请在商品卡里勾选对应授权');return}
    const sbtn=e.target.closest('#statusToggle');if(sbtn){const sp=$('#statusPop');if(sp){sp.hidden=!sp.hidden}return}
    const tEl=e.target.closest('[data-toast]');if(tEl){toast(tEl.dataset.toast);return}
    const prom=e.target.closest('[data-promote]');if(prom){openPromote(prom.dataset.promote);return}
  });
  function handleAction(action){
    const p=action.split(':');if(p[0]==='task'){runTaskById(p[1]);return}if(p[0]==='view')go(p[1]);else if(p[0]==='open')handleWorkOpen(p[1]+':'+p[2]);
  }
  function handleWorkOpen(spec){
    const [agent,step]=spec.split(':');let prompt='';
    if(agent==='painter'&&step==='image')prompt='帮我做几张电商商品图，保留真实包装。';
    else if(agent==='painter'&&step==='poster')prompt='帮我做一张春节茶礼海报。';
    else if(agent==='director'){prompt='用所选图片做一条带货视频。';}
    else if(agent==='writer'&&step==='moments')prompt='帮我写这周的朋友圈内容。';
    else if(agent==='writer'&&step==='xhs')prompt='帮我写一篇小红书种草笔记。';
    else if(agent==='writer'&&step==='live')prompt='帮我准备今晚直播的讲品话术。';
    else if(agent==='strategist')prompt='帮我出一份春节茶礼销售计划。';
    else if(agent==='tea')prompt=step==='qa'?'客人问：晚上想喝白茶，怎么安排？':'帮我策划一场 8 人的冬至茶会。';
    else if(agent==='guard'){state.auditText='喝这款茶可以降三高，送长辈最合适。';state.auditOriginal=state.auditText;state.auditRevised='';state.auditApproved=false;state.auditRecord=null;prompt='帮我审核这段文案：喝这款茶可以降三高，送长辈最合适。';}
    else if(agent==='chief')prompt='我这批新到的福鼎白茶想赶在春节前卖掉，你帮我安排一下。';
    if(agent==='director'){runTaskById('t02',prompt);return;}
    if(agent==='painter'){runTaskById(step==='poster'?'t03':'t01',prompt);return;}
    if(agent==='writer'){runTaskById(step==='xhs'?'t05':(step==='live'?'t06':'t04'),prompt);return;}
    if(agent==='tea'){runTaskById(step==='qa'?'t18':'t17',prompt);return;}
    if(agent==='guard'){runTaskById('t22',prompt);return;}
    openWork(agent,step||DEFAULT_STEP[agent],prompt);
  }
  function openPromote(name){
    const pname=name.includes('武夷岩韵')?'rock':(name.includes('武夷岩茶')?'yancha':(name.includes('礼盒')?'gift':'cloud'));state.product=pname;
    state.agent='chief';state.step='promote';go('work');if(window.innerWidth<=900)document.body.classList.add('chat-mode');
    $('#wrAvatar').src=AGENTS.chief.img;$('#workTitle').textContent='大掌柜';$('#workSub').textContent='推广包';setPanel(false);resetFeed();renderProductBar();
    const missing=name.includes('武夷岩茶'),rockSku=name.includes('武夷岩韵');
    appendUser('我要推广：'+name);
    if(missing)appendAssistant('「'+name+'」暂缺真实包装照与素材许可，先列出待补项；不借用其他茶品的图片或视频。',promoResult(name),{title:name+' · 推广包待补资料',desc:'待补实拍图与授权 · 暂无可下载素材',img:''});
    else if(rockSku)appendAssistant('已核验「'+name+'」的授权范围：图 / 文案可用，视频未授权；推广包只提供已授权素材。',promoResult(name),{title:name+' · 推广包',desc:'已核验授权 · 图 / 文案素材',img:'',downloadPath:''});
    else appendAssistant('已核验「'+name+'」的推广授权，生成独立推广包如下；下载与素材均对应所选商品。',promoResult(name),{title:name+' · 推广包',desc:'已核验授权 · 素材 4 件',img:'',downloadPath:''});
  }

  function parseImageRef(text){
    const map={'一':0,'二':1,'三':2,'四':3};
    const imgs=imagesForProduct();
    const m=(text||'').match(/第?\s*([一二三四1-4])\s*张/);
    if(!m)return {idx:null,missing:false,count:imgs.length};
    const idx=(map[m[1]]!==undefined)?map[m[1]]:(+m[1]-1);
    if(idx<0||idx>=imgs.length)return {idx,missing:true,count:imgs.length};
    return {idx,missing:false,count:imgs.length};
  }

  /* 首页命令 */
  $('#homeCmd').addEventListener('submit',e=>{e.preventDefault();const inp=$('#homeCmdInput');const v=inp.value.trim();if(!v)return;inp.value='';routeAndOpen(v)});
  /* 对话输入 */
  $('#workForm').addEventListener('submit',e=>{
    e.preventDefault();const inp=$('#workInput');const v=inp.value.trim();if(!v)return;inp.value='';
    if(teaQuestion(v)&&state.task!=='t18'){runTaskById('t18',v);return;}
    if(state.task==='t18'&&!/视频|文案|海报|图片|茶会|审核/.test(v)){appendUser(v);askTea(v);return;}
    if(state.task==='t18'){routeAndOpen(v);return;}
    if(/品牌短片|品牌片/.test(v)){runTaskById('brandfilm',v);return;}
    if(/视频|短片/.test(v)){
      const ref=parseImageRef(v);
      if(ref.missing){
        appendUser(v,state.attachments);
        appendAssistant('当前「'+PRODUCTS[state.product].name+'」只有 '+ref.count+' 张已授权图片，找不到第 '+(ref.idx+1)+' 张。请先重新选图，或改用商品现有图片；不会擅自改用第 1 张。','',{title:'需要重选图片',desc:'当前商品可用图 '+ref.count+' 张',ico:'图'});
        return;
      }
      if(ref.idx!==null)state.selectedImage=ref.idx;
      if(state.task!=='t02'||ref.idx!==null){runTaskById('t02',v);return;}
    }
    if(state.task){const t=TASK_MAP[state.task];if(t){state.prompt=v;if(t.kind==='audit'){state.auditText=extractAuditText(v);state.auditOriginal=state.auditText;state.auditRevised='';state.auditApproved=false;state.auditRecord=null;}const p=taskParams(t,v);state.params=p;appendUser(v,state.attachments);const out=taskResult(t,p);appendAssistant(taskReply(t,p),out.html,out.meta);markRecent(t.id);return;}}
    parseContext(v);
    if(/审核|检查|违规/.test(v)){state.auditText=extractAuditText(v);state.auditOriginal=state.auditText;state.auditRevised='';state.auditApproved=false;state.auditRecord=null;appendUser(v,state.attachments);state.agent='guard';state.step='audit';appendAssistant(agentReply('guard',v),guardResult(),{title:'宣传审核记录',desc:'把关掌柜 · '+PRODUCTS[state.product].name,ico:'审'});$('#workTitle').textContent='把关掌柜';$('#workSub').textContent=AGENTS.guard.role;return}
    if(/第二张|第2张/.test(v))state.selectedImage=1;
    if(/第二张|第2张|这张|用这张|用它/.test(v)&&/视频|短片/.test(v)){stepGo('video',/用/.test(v)?v:null);return}
    if(/视频|短片/.test(v)){stepGo('video',v);return}
    if(/海报|主图|生图|图片|照片/.test(v)){state.agent='painter';state.step=/海报/.test(v)?'poster':'image';appendUser(v,state.attachments);appendAssistant(agentReply('painter',v),painterResult(),{title:'商品图 4 张',desc:'丹青画师 · 已有素材',img:PRODUCTS[state.product].img||'',downloadPath:PRODUCTS[state.product].img||''});$('#workTitle').textContent='丹青画师';$('#workSub').textContent=AGENTS.painter.role;return}
    if(/茶会|茶养/.test(v)){state.agent='tea';state.step='meeting';appendUser(v,state.attachments);appendAssistant(agentReply('tea',v),teaResult(),{title:'冬至茶会方案',desc:'茶养先生 · 8 人 / 90 分钟',ico:'茶'});$('#workTitle').textContent='茶养先生';$('#workSub').textContent=AGENTS.tea.role;return}
    if(/朋友圈|小红书|直播|文案/.test(v)){state.agent='writer';state.channel=/小红书/.test(v)?'xhs':(/直播/.test(v)?'live':'moments');state.step=state.channel;appendUser(v,state.attachments);appendAssistant(agentReply('writer',v),writerResult(),{title:'文案 · '+({moments:'朋友圈',xhs:'小红书',live:'直播话术'}[state.channel]),desc:'文案先生 · 可直接修改',ico:'文',text:wtext(state.channel)});$('#workTitle').textContent='文案先生';$('#workSub').textContent=AGENTS.writer.role;return}
    if(/确认|开始执行/.test(v)&&state.agent==='chief'){state.planConfirmed=true;appendUser(v);appendAssistant('已确认计划，先进入商品图环节。',chiefResult(),{title:'福鼎白茶 · 春节销售',desc:'计划已确认',ico:'掌'});return}
    if(/卖|安排|营销/.test(v)&&state.agent==='chief'){state.planConfirmed=false;appendUser(v);appendAssistant(agentReply('chief',v),chiefResult(),{title:'福鼎白茶 · 春节销售',desc:'大掌柜 · 任务编排',ico:'掌'});return}
    appendUser(v,state.attachments);appendAssistant(agentReply(state.agent,v),'');
  });
  $('#workInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#workForm').requestSubmit()}});
  $('#workInput').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,150)+'px';saveDraft()});
  document.addEventListener('input',e=>{if(e.target.classList.contains('ws-draft')&&!e.target.classList.contains('audit-input'))(PRODUCTS[state.product].drafts??={})[state.channel]=e.target.value;if(e.target.classList.contains('audit-input'))state.auditText=e.target.value});

  /* 角色、面板、字体、语音、palette */
  let pendingRole=null;
  function closeRoleModal(){const m=$('#roleMask'),d=$('#roleModal');if(m)m.classList.remove('on');if(d)d.classList.remove('on');pendingRole=null}
  function openRoleModal(role){pendingRole=role;const d=$('#roleModal'),m=$('#roleMask'),r=$('#rmRole');if(r)r.textContent=ROLES[role].label;if(m)m.classList.add('on');if(d)d.classList.add('on')}
  $$('#roleSwitch [data-role]').forEach(b=>b.onclick=()=>{
    const role=b.dataset.role;if(role===state.role)return;
    const inWork=$('#v-work')&&$('#v-work').classList.contains('on');
    if(inWork&&(state.task||($('#workFeed')&&$('#workFeed').children.length))){openRoleModal(role);return}
    applyRole(role);toast('已切换身份：'+ROLES[role].label+' · 常用团队与推荐已更新');
  });
  if($('#rmClose'))$('#rmClose').addEventListener('click',closeRoleModal);
  if($('#roleMask'))$('#roleMask').addEventListener('click',closeRoleModal);
  if($('#rmContinue'))$('#rmContinue').addEventListener('click',()=>{const role=pendingRole;const old=ROLES[state.role].label;closeRoleModal();if(!role)return;applyRole(role);appendAssistant('已切换为'+ROLES[role].label+'；当前任务保留并继续归属原身份「'+old+'」，未把客户与素材自动交给新主体。','',{title:'身份切换记录',desc:old+' → '+ROLES[role].label+' · 继续原任务',ico:'换'});toast('身份已切换 · 继续原任务');});
  if($('#rmNew'))$('#rmNew').addEventListener('click',()=>{const role=pendingRole;closeRoleModal();if(!role)return;const draft=$('#workInput')?$('#workInput').value:'';applyRole(role);state.task=null;resetFeed();go('home');document.body.classList.remove('chat-mode');if($('#workInput'))$('#workInput').value=draft;toast('已切换为'+ROLES[role].label+' · 草稿保留，请以新身份新建任务');});
  $('#workspaceToggle').addEventListener('click',()=>setPanel(!state.panelOpen));
  $('#panelCollapse').addEventListener('click',()=>setPanel(false));
  $('#workBackHome').addEventListener('click',()=>{go('home');document.body.classList.remove('chat-mode')});
  const ft=$('#fontToggle');if(ft)ft.addEventListener('click',()=>{document.body.classList.toggle('large');ft.classList.toggle('on');toast(document.body.classList.contains('large')?'已切换大字模式':'已恢复标准字号')});

  const pal=$('#palette'),palMask=$('#paletteMask'),palInput=$('#palInput');
  function openPalette(){pal.classList.add('on');palMask.classList.add('on');setTimeout(()=>palInput&&palInput.focus(),60)}
  function closePalette(){pal.classList.remove('on');palMask.classList.remove('on')}
  $('#openPalette').addEventListener('click',openPalette);$('#palClose').addEventListener('click',closePalette);palMask.addEventListener('click',closePalette);
  $('#palForm').addEventListener('submit',e=>{e.preventDefault();const v=palInput.value.trim();if(!v)return;closePalette();palInput.value='';routeAndOpen(v)});

  const voiceMask=$('#voiceMask'),voiceModal=$('#voiceModal');
  function openVoice(){voiceModal.classList.add('on');voiceMask.classList.add('on')}
  function closeVoice(){voiceModal.classList.remove('on');voiceMask.classList.remove('on')}
  $('#voiceBtnTop').addEventListener('click',openVoice);$('#voiceBtn').addEventListener('click',openVoice);
  $('#voiceClose').addEventListener('click',closeVoice);if($('#voiceClose2'))$('#voiceClose2').addEventListener('click',closeVoice);voiceMask.addEventListener('click',closeVoice);
  $('#vmEdit').addEventListener('click',()=>{closeVoice();go('home');document.body.classList.remove('chat-mode');setTimeout(()=>{const i=$('#homeCmdInput');if(i)i.focus()},100)});

  $('#lightboxClose').addEventListener('click',()=>$('#lightbox').classList.remove('on'));$('#lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')$('#lightbox').classList.remove('on')});
  const gs=$('#globalSearch');if(gs)gs.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const v=gs.value.trim();if(!v)return;if(/工作坊|能力|任务/.test(v))go('workshops');else if(/作品/.test(v))go('works');else if(/茶馆|茶品|品牌|客户/.test(v))go('house');else if(/订单|结算|佣金/.test(v))go('orders');else if(/选品|协作|代理|招商/.test(v))go('collab');else if(/成长|培训|证书/.test(v))go('growth');else routeAndOpen(v);gs.value=''});
  const bell=$('.icon-btn');if(bell&&!bell.id)bell.addEventListener('click',()=>toast('3 条新消息：1 件待选图，1 条审核提醒，1 条回访提醒'));
  const td=$('.top-date');if(td){const d=new Date(),wk=['周日','周一','周二','周三','周四','周五','周六'][d.getDay()],p=n=>String(n).padStart(2,'0');td.textContent=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+wk}
  /* 复制 */
  function copyText(t){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(()=>toast('已复制文案，可直接粘贴发布')).catch(()=>fallback())}else fallback();function fallback(){const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();toast('已复制文案，可直接粘贴发布')}}

  /* 登录与门禁 */
  function isLoggedIn(){return !!auth.loggedIn}
  function loadSession(){
    try{const o=JSON.parse(localStorage.getItem(AUTH_KEY)||'{}');if(o&&o.phone){auth.phone=o.phone;auth.loggedIn=true}}catch(e){}
  }
  function saveSession(){try{localStorage.setItem(AUTH_KEY,JSON.stringify({phone:auth.phone,at:Date.now()}))}catch(e){}}
  function updateAuthUI(){
    const a=$('#avatarBtn');if(!a)return;
    a.classList.toggle('logged',auth.loggedIn);
    a.textContent=auth.loggedIn?'我':'未';
    a.title=auth.loggedIn?'账号：'+auth.phone:'登录 / 注册';
    a.setAttribute('aria-label',a.title);
    const st=$('#loginState');if(st){st.textContent=auth.loggedIn?'已登录':'未登录';st.classList.toggle('on',auth.loggedIn);st.title=auth.loggedIn?'账号：'+auth.phone:'点击登录 / 注册'}
    if($('#accountPhone'))$('#accountPhone').textContent=auth.loggedIn?('+86 '+auth.phone.slice(0,3)+' **** '+auth.phone.slice(7)):'未登录';
  }
  function loginErr(msg,field){
    const e=$('#loginError');if(e){e.hidden=!msg;e.textContent=msg||''}
    ['#loginPhone','#loginCode'].forEach(id=>{const el=$(id);if(el)el.classList.remove('invalid')});
    if(field){const el=(typeof field==='string')?$(field):field;if(el){el.classList.add('invalid');try{el.focus()}catch(x){}}}
  }
  function openLogin(pending){
    auth.pending=pending||null;
    const m=$('#loginModal'),mask=$('#loginMask');if(!m||!mask)return;
    m.hidden=false;m.classList.add('on');mask.classList.add('on');
    loginErr('');
    drawCode();$('#loginAgree').checked=false;
    setTimeout(()=>{const p=$('#loginPhone');if(p)p.focus()},80);
  }
  function closeLogin(){
    const m=$('#loginModal'),mask=$('#loginMask');if(!m||!mask)return;
    m.classList.remove('on');mask.classList.remove('on');auth.pending=null;setTimeout(()=>{m.hidden=true},180);
  }
  function openAccount(){
    if(!isLoggedIn()){openLogin({type:'login'});return}
    updateAuthUI();const m=$('#accountModal'),mask=$('#accountMask');if(!m||!mask)return;
    m.hidden=false;m.classList.add('on');mask.classList.add('on');
  }
  function closeAccount(){const m=$('#accountModal'),mask=$('#accountMask');if(!m||!mask)return;m.classList.remove('on');mask.classList.remove('on');setTimeout(()=>{m.hidden=true},180)}
  function drawCode(){
    const ctx=$('#codePic').getContext('2d'),r=Math.random;
    let digits;do{digits=Array.from(crypto.getRandomValues(new Uint8Array(4)),v=>v%10).join('')}while(digits===auth.code);
    auth.code=digits;auth.codeExp=Date.now()+300000;$('#loginCode').value='';
    const buf=document.createElement('canvas');buf.width=272;buf.height=104;
    const c=buf.getContext('2d');c.font='bold 72px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    [...digits].forEach((n,i)=>{c.save();c.translate(44+61*i,55+r()*8-4);c.rotate((r()-.5)*.4);c.fillStyle=['#683819','#254e42','#903e20','#433025'][i];c.fillText(n,0,0);c.restore()});
    ctx.fillStyle='#f5e8d3';ctx.fillRect(0,0,272,104);ctx.fillStyle='#bc905c88';for(let i=0;i<110;i++)ctx.fillRect(r()*272,r()*104,2,2);
    const phase=r()*6.28;for(let x=0;x<272;x++)ctx.drawImage(buf,x,0,1,104,x,Math.round(4*Math.sin(phase+x/19)),1,104);
  }
  function resumePending(){
    const p=auth.pending;auth.pending=null;
    if(!p||p.type==='login'){toast('已登录');return}
    if(p.type==='view'){go(p.view);toast('已登录，已打开'+(TITLES[p.view]?TITLES[p.view][0]:'原页面'))}
    else if(p.type==='upload'){toast('已登录，请选择要上传的素材');setTimeout(()=>pickFile(p.accept||''),80)}
    else if(p.type==='task'){openPendingTask(p.id,p.text||'')}
    else if(p.type==='prompt'){go('home');const i=$('#homeCmdInput');if(i){i.value=p.text||'';i.focus()}toast('已登录，原话已保留，请确认后再吩咐')}
    else toast('已登录');
  }
  function openPendingTask(id,text){
    const task=TASK_MAP[id];if(!task)return;
    pendingTask={id:id,text:text||''};
    state.task=id;state.agent=task.agent;state.prompt=text||task.prompt;
    if(task.kind==='copy'){state.channel=task.channel;state.step=task.channel}
    else if(task.kind==='image')state.step='image';
    else if(task.kind==='poster'){state.step='poster';state.selectedImage=2}
    else if(task.kind==='video'){state.step='video';}
    else state.step='task';
    go('work');if(window.innerWidth<=900)document.body.classList.add('chat-mode');
    $('#wrAvatar').src=AGENTS[task.agent].img;$('#workTitle').textContent=task.title;$('#workSub').textContent=workshopName(task.workshop)+' · '+task.no;
    setPanel(false);resetFeed();renderProductBar();
    appendUser(text||task.prompt,state.attachments);
    appendAssistant('已登录，任务已恢复。请点击下方按钮开始制作；不会自动提交，也不会自动扣费。','<div class="ctx-line"><span>任务 '+task.no+' · '+esc(task.title)+'</span><span>待您确认</span></div><div class="btn-row"><button class="btn primary" data-start-pending>开始制作</button></div>');
  }
  function logout(){
    auth.loggedIn=false;auth.phone='';auth.code='';auth.codeExp=0;$('#loginForm').reset();
    try{localStorage.removeItem(AUTH_KEY)}catch(e){}
    state.recent=[];state.favs=[];state.attachments=[];state.tasks=[];state.products=[];state.product='cloud';state.view='home';
    Object.keys(PRODUCTS).forEach(id=>{if(isCustomProduct(PRODUCTS[id])){delete PRODUCTS[id];delete PRODUCT_IMAGES[id];}});
    if($('#workInput'))$('#workInput').value='';if($('#homeCmdInput'))$('#homeCmdInput').value='';
    closeAccount();state.task=null;state.versions=[];resetFeed();loadStore();renderWorkshops('');renderAttachChips();renderProductBar();go('home');document.body.classList.remove('chat-mode');updateAuthUI();toast('已退出登录 · 个人内容不可见');
  }

  function restoreCurrentProduct(){
    try{
      const id=localStorage.getItem('czg_v16_product_'+(auth.phone||'guest'))||localStorage.getItem('czg_v13_product_'+(auth.phone||'guest'));
      if(id&&PRODUCTS[id])state.product=id;
      else if(id)state._pendingProduct=id;
    }catch(e){}
  }

  /* 初始化 */
  let saved=null;try{saved=localStorage.getItem('czg_v61_role')}catch(e){}
  loadSession();loadStore();if(isLoggedIn()){restoreCurrentProduct();loadDraft();}updateAuthUI();
  const avatarBtn=$('#avatarBtn');const authClick=()=>{if(isLoggedIn())openAccount();else openLogin({type:'login'})};
  if(avatarBtn)avatarBtn.addEventListener('click',authClick);
  if($('#loginState'))$('#loginState').addEventListener('click',authClick);
  if($('#loginMask'))$('#loginMask').addEventListener('click',closeLogin);
  if($('#loginClose'))$('#loginClose').addEventListener('click',closeLogin);
  if($('#accountMask'))$('#accountMask').addEventListener('click',closeAccount);
  if($('#accountClose'))$('#accountClose').addEventListener('click',closeAccount);
  if($('#logoutBtn'))$('#logoutBtn').addEventListener('click',logout);
  if($('#pcConfirm'))$('#pcConfirm').addEventListener('click',confirmProduct);
  if($('#pcClose'))$('#pcClose').addEventListener('click',closeProductConfirm);
  if($('#pcMask'))$('#pcMask').addEventListener('click',closeProductConfirm);
  if($('#pcEdit'))$('#pcEdit').addEventListener('click',()=>{const n=$('#pcName');if(n){n.focus();n.select()}});
  if($('#pcRetake'))$('#pcRetake').addEventListener('click',()=>{closeProductConfirm();state.pendingUpload=null;setTimeout(()=>pickFile('image/*'),180)});
  $('#refreshCode').onclick=()=>{drawCode();loginErr('');$('#loginCode').focus()};
  ['#loginPhone','#loginCode'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',()=>{el.value=el.value.replace(/\D/g,'').slice(0,el.id==='loginPhone'?11:4);loginErr('')})});
  if($('#loginForm'))$('#loginForm').addEventListener('submit',e=>{
    e.preventDefault();
    const phone=($('#loginPhone').value||'').replace(/\D/g,'');
    const code=($('#loginCode').value||'').replace(/\D/g,'');
    if(!/^1[3-9]\d{9}$/.test(phone)){loginErr('请输入正确的 11 位手机号','#loginPhone');return}
    if(location.protocol!=='file:'&&!['127.0.0.1','localhost','[::1]'].includes(location.hostname)){loginErr('仅限本机体验，尚未开通正式登录。');return}
    if(!auth.code||Date.now()>auth.codeExp){drawCode();loginErr('图片已更新，请输入新图中的数字','#loginCode');return}
    if(!/^\d{4}$/.test(code)){loginErr('请输入图中 4 位数字','#loginCode');return}
    if(code!==auth.code){drawCode();loginErr('数字不正确，请按新图重新输入','#loginCode');return}
    if(!$('#loginAgree').checked){loginErr('请先阅读并同意服务协议与隐私政策');return}
    auth.code='';auth.loggedIn=true;auth.phone=phone;saveSession();updateAuthUI();loadStore();restoreCurrentProduct();loadDraft();renderWorkshops(($('#wsSearch')&&$('#wsSearch').value)||'');
    const m=$('#loginModal'),mask=$('#loginMask');m.classList.remove('on');mask.classList.remove('on');setTimeout(()=>{m.hidden=true},180);
    const p=auth.pending;auth.pending=p;toast('登录成功');
    if(WF.online&&WF.versionOk){loadProducts().then(()=>{if(state._pendingProduct&&PRODUCTS[state._pendingProduct]){state.product=state._pendingProduct;delete state._pendingProduct;renderProductBar();}});loadTasks().then(()=>{if(state.view==='tasks')renderTasks();});}
    resumePending();
  });
  applyRole(ROLES[saved]?saved:'tea');
  wfDetect().then(ok=>{state.wf.online=ok;wfBanner();if(ok&&WF.versionOk&&isLoggedIn()){loadProducts().then(()=>{if(state._pendingProduct&&PRODUCTS[state._pendingProduct]){state.product=state._pendingProduct;delete state._pendingProduct;}renderProductBar();if(state.view==='products')renderProducts();});loadTasks().then(()=>{if(state.view==='tasks')renderTasks();});}});
  if($('#statusToggle'))$('#statusToggle').addEventListener('click',()=>{const sp=$('#statusPop');if(sp)sp.hidden=!sp.hidden});
  document.addEventListener('click',e=>{const sp=$('#statusPop');if(sp&&!sp.hidden&&!e.target.closest('#statusPop')&&!e.target.closest('#statusToggle'))sp.hidden=true;});
  const wsi=$('#wsSearch');if(wsi)wsi.addEventListener('input',()=>renderWorkshops(wsi.value));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePalette();closeVoice();closeSide();closeLogin();closeAccount();$('#lightbox').classList.remove('on');if(document.body.classList.contains('chat-mode')&&state.panelOpen)setPanel(false)}});
})();