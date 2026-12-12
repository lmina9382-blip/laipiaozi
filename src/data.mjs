export const site = {
  name: '矮子技术',
  title: '全栈开发者',
  bio: '我从 Rust 后端到 Vue 前端完整交付交易平台、多商家商城和管理后台，并稳定上线运行。',
  location: '远程 · UTC+8',
  available: true,
  avatar: 'assets/avatar.jpg',
  copyright: '© 2006-2026 laipiaozii.com',
  domain: 'laipiaozii.com',
};

export const contacts = [
  { icon: 'telegram', label: 'Telegram', value: '@aizidage1', url: 'https://t.me/aizidage1' },
  { icon: 'signal', label: 'Signal', value: 'aizii.66', url: 'https://signal.me/' },
  { icon: 'mail', label: 'Email', value: 'aipiaozi1@gmail.com', url: 'mailto:aipiaozi1@gmail.com' },
];

export const about = [
  '过去几年我一直在做对稳定性要求很高的生产系统：结算真实资金的交易所、上千商家入驻的商城，以及支撑它们运营的管理后台。',
  '我关注从数据库设计到最后一个像素的完整链路。后端主要用 Rust，前端用 Vue，部署和监控也由我自己负责。',
];

export const experience = [
  { period: '2024 — Now', title: '独立开发者', org: '自由职业', description: '为客户端到端设计并交付交易平台和多商家商城。' },
  { period: '2021 — 2024', title: '后端负责人', org: '金融科技创业公司', description: '负责撮合引擎和风控服务，把核心技术栈迁移到 Rust。' },
  { period: '2018 — 2021', title: '全栈开发', org: '电商服务公司', description: '为零售品牌开发商城前台、管理后台和支付对接。' },
];

export const skills = ['Rust', 'Axum', 'PHP', 'Laravel', 'ThinkPHP', 'Java', 'Spring Boot', 'Go', 'Python', 'Node.js', 'Vue 3', 'React', 'TypeScript', 'uni-app', 'Tailwind CSS', 'MySQL', 'PostgreSQL', 'Redis', 'MongoDB', 'Elasticsearch', 'RabbitMQ', 'WebSocket', 'Nginx', 'Docker', 'Kubernetes', 'Linux', 'Git', 'CI/CD'];

export const stats = [
  { value: '20', suffix: '+', label: '年生产系统开发经验' },
  { value: '30', suffix: '+', label: '个上线项目' },
  { value: '99.9', suffix: '%', label: '托管平台可用性' },
  { value: '24', suffix: 'h', label: '内响应' },
];

export const clients = ['Northwind', 'Contoso', 'Fabrikam', 'Tailspin', 'Litware', 'Proseware'];

export const services = [
  { icon: 'candlestick', title: '交易所定制', description: '现货、合约、C2C 交易，含撮合引擎、钱包与风控。' },
  { icon: 'store', title: '商城开发', description: '多商家商城，含支付、物流与商家后台。' },
  { icon: 'dashboard', title: '后台管理系统', description: '权限、报表与运营工具一体的管理后台。' },
  { icon: 'server', title: '运维部署', description: '服务器搭建、自动化部署、监控与维护。' },
];

export const process = [
  { icon: 'messages', title: '需求沟通', description: '了解目标、范围与限制条件。' },
  { icon: 'file', title: '方案报价', description: '给出书面方案、排期与报价。' },
  { icon: 'code', title: '开发迭代', description: '每周演示，随时看到真实进度。' },
  { icon: 'rocket', title: '交付上线', description: '部署、数据迁移与交接文档。' },
  { icon: 'lifebuoy', title: '售后维护', description: '上线后的问题修复与监控。' },
];

export const testimonials = [
  { name: 'Michael Chen', role: '金融科技公司 CTO', quote: '矮子技术资源 重写了我们的撮合引擎，延迟降低了 80%，上线后一直非常稳定。' },
  { name: 'Sarah Lin', role: '电商平台创始人', quote: '沟通清晰，每周都有演示，还提前完成了交付。' },
  { name: 'David Wu', role: '运营负责人', quote: '这套后台每天都能为我们团队节省好几个小时。' },
];

export const pricing = [
  {
    name: '技术咨询',
    description: '架构评审、代码审计与问题排查。',
    price: '80.00 USDT',
    unit: '/ 小时',
    features: ['远程会议', '书面报告', '后续答疑'],
    cta: '立即购买',
    plan: '技术咨询',
    slug: 'technical-consulting',
    highlight: false,
  },
  {
    name: '项目开发',
    description: '固定范围，从需求到上线。',
    price: '3000.00 USDT',
    unit: '起',
    features: ['固定报价', '每周演示', '交付源码', '30 天售后'],
    cta: '立即购买',
    plan: '项目开发',
    slug: 'project-development',
    highlight: true,
    badge: '最受欢迎',
  },
  {
    name: '长期合作',
    description: '持续开发与维护。',
    price: '1500.00 USDT',
    unit: '/ 月',
    features: ['优先响应', '月度规划', '服务器监控'],
    cta: '立即购买',
    plan: '长期合作',
    slug: 'monthly-retainer',
    highlight: false,
  },
];

export const faq = [
  { question: '项目怎么报价？', answer: '大部分项目在沟通需求后给出固定报价，小任务也可以按小时计费。' },
  { question: '一般需要多长时间？', answer: '落地页 1–2 周；完整平台通常 1–3 个月。' },
  { question: '会交付源码吗？', answer: '会。代码归你所有，同时交付文档和部署脚本。' },
  { question: '上线后提供维护吗？', answer: '每个项目含 30 天售后，也可以选择按月长期维护。' },
];

export const projects = [
  {
    slug: 'multi-vendor-mall',
    name: '多商家商城',
    category: '电商',
    year: '2026',
    icon: 'home',
    featured: true,
    summary: 'B2B2C 多商家商城，含卖家中心、钱包、贷款、限时活动和 Amazon 商品导入。',
    tags: ['Rust', 'Vue 3', 'MySQL'],
    demo: 'https://example.com',
    docs: true,
    content: '## 概述\n\n多商家电商平台，包含买家前台、卖家中心与管理后台。\n\n## 亮点\n\n- 店铺等级、流量推广与卖家贷款\n- Amazon 商品导入与共享商品池\n- 基于数据指纹的重统计缓存\n\n## 技术栈\n\nRust、MySQL、Redis、Vue 3、Tailwind CSS。',
  },
  {
    slug: 'crypto-exchange',
    name: '加密货币交易所',
    category: '金融科技',
    year: '2026',
    icon: 'candlestick',
    featured: true,
    summary: '现货、合约、C2C 与 NFT 交易，实时行情与完整风控后台。',
    tags: ['Rust', 'Vue 3', 'WebSocket', 'Redis'],
    demo: 'https://example.com',
    docs: true,
    content: '## 概述\n\n完整的数字资产交易所：现货与合约交易、C2C、NFT 市场、挖矿与借贷。\n\n## 亮点\n\n- WebSocket 实时盘口、成交与 K 线\n- 同机多站点共享上游行情\n- 运营端趋势控制与风控面板\n- 多语言前端，翻译由后台管理\n\n## 技术栈\n\nRust (Axum, SeaORM)、MySQL、Redis、Vue 3、Tailwind CSS。',
  },
  {
    slug: 'order-task-platform',
    name: '刷单',
    category: '平台',
    year: '2026',
    icon: 'zap',
    featured: true,
    summary: '任务派单平台，含派单规则、会员等级、签到奖励和手机端。',
    tags: ['Rust', 'Vue 3', 'MySQL'],
    demo: null,
    docs: true,
    content: '## 概览\n\n任务派单平台：会员在手机端接单，后台配置派单规则、会员等级和奖励。',
  },
];

export const posts = [
  {
    slug: 'rust-matching-engine-latency',
    title: '用 Rust 把撮合引擎延迟降低 80%',
    summary: '无锁订单簿、内存池分配，以及真正起作用的那几件事。',
    date: '2026-11-20',
    dateText: '2026年11月20日',
    reading: '1 分钟阅读',
    tags: ['Rust', 'Performance'],
    content: '## 背景\n\n原来的订单簿只用一把互斥锁保护，压测时 p99 延迟达到 40ms。\n\n## 改了什么\n\n- 每个交易对单线程写入\n- 订单预分配内存池\n- 对外事件批量推送\n\n```rust\nlet mut book = OrderBook::with_capacity(1 << 20);\nwhile let Some(cmd) = rx.recv().await {\n    book.apply(cmd);\n}\n```\n\n## 结果\n\n同样的硬件，p99 从 40ms 降到 8ms。',
  },
  {
    slug: 'vue-admin-permissions',
    title: 'Vue 后台的按钮级权限设计',
    summary: '如何让菜单、路由、按钮和后端角色保持一致。',
    date: '2026-10-08',
    dateText: '2026年10月8日',
    reading: '1 分钟阅读',
    tags: ['Vue', 'Admin'],
    content: '## 问题\n\n菜单、路由、按钮三处的权限判断方式各不相同。\n\n## 做法\n\n每个操作对应一个权限码，例如 `ORDER_EDIT`。后端返回当前角色拥有的权限码，前端统一用一个方法判断。\n\n```ts\nconst canEdit = computed(() => hasAccessByCodes([\'ORDER_EDIT\']))\n```',
  },
  {
    slug: 'zero-downtime-deploys',
    title: '单台服务器实现不停机发布',
    summary: '用 Nginx 和 systemd 做蓝绿发布，不需要 Kubernetes。',
    date: '2026-08-15',
    dateText: '2026年8月15日',
    reading: '1 分钟阅读',
    tags: ['DevOps'],
    content: '## 方案\n\n服务跑两份，监听不同端口，Nginx 指向当前生效的那份。\n\n```nginx\nupstream app { server 127.0.0.1:8081; }\n```\n\n新版本部署到空闲端口，健康检查通过后切换 upstream 并重载 Nginx。',
  },
];

export const heroTerminalLines = [
  '$ ssh deploy@edge-01',
  'connecting to 10.0.4.17:22 ...',
  '[ OK ] handshake complete (ed25519)',
  '$ ./deploy --zero-downtime',
  'building release ............. done',
  'uploading artifact 4.2 MB  ██████████ 100%',
  '[ OK ] health check passed',
  'switching traffic -> blue',
  '0x7ffd3a10  4f 52 44 45 52 00 1a 9c  ORDER...',
  '0x7ffd3a20  e3 01 7f 00 00 2c 88 41  ......,.A',
  'sha256 9f2c1e7a4b0d...e01d  verified',
  'GET /orders?page=1  200  3ms',
  'ws: 1,284 clients online',
  'tick 18,422/s  p99 1.8ms',
  'cache hit ratio 98.7%',
  '$ tail -f /var/log/edge.log',
  'worker[3] ready',
  'TLS 1.3 · h2 · brotli',
  'backup snapshot #4127 stored',
  '[WARN] retrying peer node-2 (1/3)',
  '[ OK ] peer node-2 reconnected',
  'migrations up to date',
  '$ uptime',
  'up 214 days, load 0.18 0.22 0.19',
  '$ ping -c 1 gateway',
  '64 bytes from 10.0.0.1: ttl=64 time=0.42 ms',
];
