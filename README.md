# 幸远航纺织 · 独立站（GitHub Pages 版）

深圳幸远航贸易有限公司的纺织纱线独立站。纯静态多页站点，**零构建、零外部 CDN 依赖**，上传到 GitHub 仓库即可通过 GitHub Pages 免费发布。

- **线上地址**：<https://xyhyarn.com/>（根域名，已绑定；`www.xyhyarn.com` 会 301 跳转到根域，全站 `canonical` / `sitemap.xml` / `robots.txt` 已统一为 `https://xyhyarn.com`）
- **GitHub 默认地址**：<https://qiux3946-jpg.github.io/xingyuanhang-textile/>（自动 301 跳转到主域名）
- **GitHub 仓库**：<https://github.com/qiux3946-jpg/xingyuanhang-textile>
- **域名解析**：阿里云云解析 DNS，根域 `@` 为 A 记录指向 `185.199.108.153` / `.109.153` / `.110.153` / `.111.153`，`www` 为 CNAME → `qiux3946-jpg.github.io`；仓库根目录的 `CNAME` 内容为 `xyhyarn.com`，由 GitHub Pages 维护，请勿删除
- **百度站长验证**：根目录 `baidu_verify_codeva-xwD7Ibmfzv.html`（百度搜索资源平台的 HTML 验证文件，请勿删除）
- 品牌：幸远航纺织 / Xingyuanhang Textile
- 公司全称：深圳幸远航贸易有限公司
- 微信：18837628378　｜　WhatsApp：+86 18837628378　｜　邮箱：qiux3946@gmail.com
- 产品线（七大系列）：涤棉混纺纱、竹节纱、色纺纱、包芯纱、喷毛纱、彩点纱、花式纱
- 技术栈：原生 HTML5 + CSS3 + Vanilla JS，零第三方库、零外部请求；产品图采用 2D 悬停放大（`.product-zoom`），轻量快速

---

## 一、参考的开源项目

本站的页面结构、交互与部署方式参考了以下 GitHub 开源项目：

| 项目 | 参考点 |
| --- | --- |
| [J0821/biz-site-template](https://github.com/J0821/biz-site-template) | 小型制造企业官网的七区块结构、FAQ 手风琴、复制厂址/电话、纯静态无构建思路 |
| [Carlprischus/surya-engineering-works](https://github.com/Carlprischus/surya-engineering-works) | 多页工厂站（首页/关于/能力/联系/404）、GitHub Pages 部署、SEO 与可访问性、询盘表单生成邮件 |
| [OdeyFox/Rawafid](https://github.com/OdeyFox/Rawafid) | 工厂产品展示页与纯静态多页组织方式 |
| [ArtechFuz3D/gh-pages-template](https://github.com/ArtechFuz3D/gh-pages-template) | GitHub Pages 起步模板、`.nojekyll`、404 页 |

**为什么选纯静态而不是 Next.js / Vite 模板？**
GitHub Pages 只能托管静态文件。Next.js 类模板需要构建产物或 Vercel 托管；纯静态方案 push 即上线、无构建失败风险、SEO 友好、加载快，最适合工厂展示型独立站。

---

## 二、目录结构

```
yunsha-textile/
├── index.html          # 首页（实景 Hero、七大产品展示、优势、30 年行业脉络、工厂实力、流程、应用、指南、CTA）
├── products.html       # 产品中心（8 个分类筛选 + 7 大系列规格表 + 定制流程）
├── about.html          # 关于我们（公司简介、数据、深圳/中山双基地、30 年发展历程时间线、质检、合作保障、理念）
├── contact.html        # 联系我们（微信/WhatsApp 主卡片、公司特色、次要联系方式、深圳/中山地址面板、在线询盘、FAQ）
├── 404.html            # 自定义 404 页（唯一使用根路径 / 的页面）
├── baidu_verify_codeva-xwD7Ibmfzv.html  # 百度站长 HTML 验证文件
├── .nojekyll           # 告诉 GitHub Pages 不要用 Jekyll 处理（隐藏文件）
├── robots.txt          # 搜索引擎抓取规则
├── sitemap.xml         # 网站地图（21 条 URL，含 lastmod 与 hreflang 互标）
├── products/           # 7 个产品系列独立落地页（产品大图 + 规格表 + 选型建议 + FAQ + 询盘）
│   ├── blend-yarn.html       # 涤棉混纺纱 TC / CVC，21S–45S
│   ├── slub-yarn.html        # 竹节纱 6S–32S
│   ├── colored-yarn.html     # 色纺纱 16S–40S
│   ├── core-spun-yarn.html   # 氨纶包芯纱 16S–40S
│   ├── airjet-yarn.html      # 喷毛纱 1/3.5Nm–1/12Nm
│   ├── fleck-yarn.html       # 彩点纱 8S–32S
│   └── fancy-yarn.html       # 花式纱（圈圈 / 结子 / 毛虫 / 辫子 / 羽毛）
├── guides/             # 纱线采购指南栏目（1 个栏目页 + 5 篇长尾文章）
│   ├── index.html
│   ├── how-to-choose-cotton-yarn-count.html   # 纱线支数怎么选（含纯棉纱支数选型）
│   ├── slub-yarn-customization-guide.html     # 竹节纱定制指南
│   ├── core-spun-yarn-selection-guide.html    # 氨纶包芯纱怎么选
│   ├── cvc-vs-tc-blend-yarn.html              # TC 与 CVC 的区别
│   └── guangdong-yarn-spot-supply.html        # 广东纱线现货采购指南
├── en/                 # 英文站（与中文页 hreflang 互标）
│   ├── index.html      # China Yarn Supplier
│   ├── products.html   # Yarn Products（7 大系列英文规格 + 产品展示）
│   ├── about.html      # About Us
│   └── contact.html    # Contact + 英文询盘表单 + 公司特色 + FAQ
├── css/style.css       # 全站样式（配色变量集中在 :root，改色只改这里）
├── js/
│   └── main.js         # 交互脚本（菜单、动画、筛选、手风琴、复制、微信弹层、中英文询盘表单）
└── assets/
    ├── favicon.png           # 站点图标（64×64，米色圆角底 + 公司 Logo）
    ├── apple-touch-icon.png  # iOS 主屏图标（180×180）
    └── img/                  # 全部本地配图（已压缩，无外链）
        ├── logo.png          # 公司 Logo（512×512 透明底，导航/页脚/JSON-LD 使用）
        ├── logo-192.png      # Logo 192×192（备用/分享）
        ├── hero-workshop.jpg # 首屏实景大图（1920×1080，现代化纺纱车间）
        ├── og-cover.jpg      # 全站默认社交分享封面（1200×630，由首屏图裁出）
        ├── product-blend.jpg     # 涤棉混纺纱（单筒实拍风照片：卡片/产品页/分享图）
        ├── product-slub.jpg      # 竹节纱
        ├── product-colored.jpg   # 色纺纱
        ├── product-core.jpg      # 包芯纱
        ├── product-airjet.jpg    # 喷毛纱
        ├── product-fleck.jpg     # 彩点纱
        ├── product-fancy.jpg     # 花式纱
        ├── about-factory.jpg     # 仓储/工厂实力
        ├── about-lab.jpg         # 质检实验室
        └── cursor-yarn.svg       # 产品图区自定义鼠标光标（小纱线团图标）
```

### 路径规则（改页面时务必注意）

- 根目录页面（`index.html` 等）：资源写 `assets/...`、`css/style.css`、`js/...`，站内链接写 `products.html`、`guides/index.html`。
- 子目录页面（`products/*.html`、`guides/*.html`）：资源写 `../assets/...`、`../js/...`，返回首页写 `../index.html`，产品链接写 `../products/xxx.html`。
- 英文页（`en/*.html`）：资源写 `../assets/...`、`../js/...`，站内链接写 `index.html`、`products.html`，切回中文写 `../index.html`。
- 只有 `404.html` 使用 `/` 开头的根路径（GitHub Pages 会在任意层级的错误地址上返回它）。

### 产品图展示说明（2D 悬停放大）

- 全站产品展示位（首页 7 张卡片、产品中心 7 个产品块、7 个产品落地页、英文首页与产品页）统一使用 2D 产品图：HTML 里写 `<div class="product-zoom"><img class="product-zoom-img" src="..." alt="..." width="900" height="900" loading="lazy" decoding="async"></div>`，由 `build/common.py` 的 `product_zoom()` 生成。
- 交互：桌面端鼠标悬停在产品图上时图片平滑放大到 1.09 倍（`.product-zoom:hover .product-zoom-img`，过渡 0.75s）；触屏端按下时轻微放大；`prefers-reduced-motion` 下关闭过渡动画。
- 自定义光标：`.product-zoom`、`.product-media`、`.pd-media`、`.split-media--viewer` 使用 `assets/img/cursor-yarn.svg`（小纱线团图标），悬停为放大镜样式 `zoom-in`。
- 卡片点击仍由外层 `.product-media[data-href]` 或标题链接跳转到对应产品详情页。
- 说明：本站早期版本曾有 three.js 3D 纱筒查看器（`js/yarn3d.js`、`js/three.min.js`、`assets/img/3d/*`），为了加载更快、移动端更稳，现已整体改为 2D 悬停放大并从仓库移除；如需恢复可参考 git 历史提交 `91100f8`。
- 想换成自己拍的实物照：按「单筒、居中、占画面约 78% 高、米白纯色背景、平视略俯视、正方形 2048px」拍 7 张，命名为 `p3d-{kind}.png`（kind 为 `blend / slub / colored / core / airjet / fleck / fancy`）放进 `gen-img/photo3d/`，运行 `python build/photo3d.py` 会自动压缩为 900×900 的 `assets/img/product-{kind}.jpg`，无需重新生成页面。

### 品牌素材与首屏实景（如何替换）

> 说明：`build/`（页面生成器）与 `gen-img/`（图片源文件）放在站点仓库的**上一级工作目录**，不随站点部署；站点仓库里只有生成好的 HTML、CSS、JS 与 `assets/` 成品图。下文命令均在工作目录（`yunsha-textile` 的上一级）执行。

- **公司 Logo**：源文件为 `gen-img/logo/logo-src.png`（透明底 PNG）。运行 `python build/logo_assets.py` 会自动裁掉透明边、按 1.05 倍方形留白居中，生成 `assets/img/logo.png`(512)、`assets/img/logo-192.png`、`assets/favicon.png`(64) 与 `assets/apple-touch-icon.png`(180)。要换 Logo：把新文件覆盖到 `gen-img/logo/logo-src.png`，再运行该脚本并重新生成页面即可。
- **首屏实景图**：源文件为 `gen-img/hero/hero-workshop-src.jpg`（Pexels 免费可商用照片 #8246483，摄影 Rajesh Verma，Pexels License，无需署名；**为示意实景，非本公司车间实拍**）。运行 `python build/hero_assets.py` 会裁成 16:9、调色（暖白平衡 + S 曲线 + 轻微暗角）并输出 `assets/img/hero-workshop.jpg`(1920×1080) 与 `assets/img/og-cover.jpg`(1200×630)。要换成自己车间的照片：用同名文件覆盖源图（建议横图 ≥ 2400px 宽），运行脚本后重新生成页面即可，页面引用路径不变。
- **页面生成器**：`build/common.py`（页头/页脚/导航/SEO/JSON-LD、地址常量、`JOURNEY` 历程数据）、`build/zh_pages.py`（首页/关于/联系/404）、`build/zh_products.py`（产品中心 + 7 个产品页）、`build/zh_guides.py`（指南栏目）、`build/en_pages.py`（英文站 4 页）、`build/gen_sitemap.py`（站点地图）、`build/validate.py`（上线前自检）。改完 `build/*.py` 后按需运行对应脚本重新生成 HTML。

### SEO 结构说明

- 每个页面都有：唯一 `title` / `description`、`canonical`、`hreflang`（中文页 ↔ 英文页 ↔ x-default）、Open Graph 与 Twitter Card（绝对地址）。
- 结构化数据（JSON-LD）：全站 `Organization` + `WebSite`，首页/产品页 `ItemList`，7 个产品页 `Product`，5 篇指南 `Article`，联系页与产品/指南页 `FAQPage`，各页 `BreadcrumbList`。
- 新增文章或产品页后请同步：`sitemap.xml` 增加一条 `<url>`（带 `lastmod`），并在 `guides/index.html`、`products.html`、相关文章底部与页脚加入链接。

---

## 三、本地预览

- 方式一：直接双击 `index.html` 用浏览器打开（页面与交互可用；若浏览器限制本地脚本则改用方式二）。
- 方式二（推荐，更接近线上环境）：

```bash
cd yunsha-textile
python -m http.server 8080
# 浏览器访问 http://localhost:8080
```

---

## 四、部署到 GitHub Pages（免费）

### 方式 A：网页上传（不会命令行也能做）

1. 登录 GitHub，右上角 **+ → New repository**。
   - 仓库名建议：`xingyuanhang-textile`（如果想用 `https://用户名.github.io` 作为主站，仓库名就填 `用户名.github.io`）。
   - 可见性选 **Public**（免费账号的 Pages 需要公开仓库），点 **Create repository**。
2. 在仓库页点 **Add file → Upload files**，把 `yunsha-textile` 文件夹**里面的全部内容**（不是外层文件夹）拖进上传区，点 **Commit changes**。
   - 注意：`.nojekyll` 是隐藏文件，网页拖拽可能漏掉。漏了也能正常部署（本站没有 `_` 开头的文件），或改用方式 B 上传。
3. 进入仓库 **Settings → Pages**：
   - **Source**：`Deploy from a branch`
   - **Branch**：`main`，目录选 `/ (root)`，点 **Save**。
4. 等待 1–3 分钟，刷新 Settings → Pages 页面，顶部会出现访问地址：
   `https://<你的用户名>.github.io/<仓库名>/`

### 方式 B：Git 命令行（推荐，完整包含隐藏文件）

```bash
cd yunsha-textile
git init
git add .
git commit -m "init: 幸远航纺织独立站"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

推送后按方式 A 的第 3 步开启 Pages 即可。

### 绑定自定义域名（可选，但建议）

1. 在 **Settings → Pages → Custom domain** 填你的域名（本站为根域 `xyhyarn.com`），点 Save。
2. 到域名服务商处添加 DNS 记录：
   - 根域名（`@`）：4 条 A 记录，指向 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
   - `www` 子域名：CNAME 记录，指向 `<你的用户名>.github.io`（访问 www 时 GitHub 会 301 到根域）
3. 回 Pages 设置勾选 **Enforce HTTPS**（证书签发需几分钟到几十分钟）。
4. GitHub 会自动在仓库根目录生成 `CNAME` 文件（内容为 `xyhyarn.com`），不要删；`baidu_verify_*.html` 验证文件也不要删。

---

## 五、上线前必改清单（重要）

本站中部分内容为**示例数据**，上线前请按实际情况逐项核对修改，避免对外展示不实信息：

| 内容 | 位置 | 说明 |
| --- | --- | --- |
| 示例经营数据：20 年+、100,000 锭、**20,000 吨**、10 个+ 国家、12 小时回复 | `index.html`、`about.html`、`contact.html`、`en/index.html`、`en/about.html`、`en/contact.html` | 已按需求把产能改为 **20,000 吨**（中文首页首屏、首页工厂实力、关于页统计；英文首页首屏与关于页统计）；其余数字请按真实规模核对修改 |
| 发展历程（1995–2026，13 个行业节点 + 6 个幸远航足迹） | `about.html#journey`（完整时间线）、首页 `#journey`（4 张年代卡）、`en/about.html` / `en/index.html` | 行业节点参考近 30 年中国纺织纱线行业公开资料整理；**幸远航足迹**（2005 团队起步、2018 品类完善、2022 品质升级、2025 出口 10+ 国家、2026 成立深圳幸远航贸易有限公司 + 深圳/中山双基地/20,000 吨）为叙事示例，请按公司实际年份与事件调整。数据集中在 `build/common.py` 的 `JOURNEY`（中英双语），改完运行 `python build/zh_pages.py` 与 `python build/en_pages.py` |
| 检测与认证说明 | `about.html`「合作保障」区的说明文字 | 当前**未展示任何认证证书**；如后续取得 ISO 9001、OEKO-TEX、GRS、GOTS、BSCI 等证书，可在确认有效后补充到关于页，并同步更新首页优势条 |
| 产品规格（支数、配比、包装、起订量、交期） | `products.html`、`products/*.html`、`guides/*.html`、`contact.html` FAQ、`en/*.html` | 按实际供货能力逐项核对，特别是各产品页规格表、MOQ（如 3 吨起订）、交期（如 15–30 天）与指南中的参数建议 |
| 产品照片（2D 悬停放大） | `assets/img/product-*.jpg` | 当前为统一棚拍风的写实单筒照片（AI 生成的示意产品照，非本公司实物拍摄）；建议换成自己拍的 7 张单筒实物照，处理方式见「产品图展示说明」 |
| 邮箱 `qiux3946@gmail.com` | 所有 html 文件 + `js/main.js` 顶部 `CONFIG.email` | 已全站统一为谷歌邮箱，如需更换请全局搜索替换 |
| 公司 Logo | `assets/img/logo.png`（以及 `favicon.png`、`apple-touch-icon.png`） | 已用提供的公司 Logo 生成；导航、页脚、404、站点图标、JSON-LD `logo` 与文章发布者 Logo 均已同步 |
| 地址：公司 `深圳市龙岗区龙城街道黄阁坑社区沙田围三街20号颐安智富大厦L303`（运营中心）、工厂 `广东省中山市工业大街6号` | 各页页脚 + `about.html` 双基地卡 + `contact.html#locations` + 英文对应页面 + `Organization` JSON-LD | 两个地址均已上线，均含一键复制；公司卡与工厂卡分别有 WhatsApp「预约到访」/「预约参观」。修改地址：改 `build/common.py` 的 `HQ_ADDR_ZH` / `HQ_ADDR_EN`（完整地址）与 `HQ_STREET_ZH` / `HQ_STREET_EN`（JSON-LD 街道字段）及 `FACTORY_*` 常量，再重新生成中英文页面 |
| 首屏实景图 `assets/img/hero-workshop.jpg` | 首页与英文首页 Hero、`og-cover.jpg` | 当前为 Pexels 可商用示意图（非本公司车间实拍）；建议换成自己车间的横图，替换方法见「品牌素材与首屏实景」 |
| 域名 `https://xyhyarn.com` | `build/common.py` 的 `SITE`、`robots.txt`、`sitemap.xml`、各页 `canonical` / `hreflang` / `og:url` / `og:image` / JSON-LD | 已统一为根域 `https://xyhyarn.com`（与 `CNAME` 一致，`www` 301 到根域）；如更换域名，改 `build/common.py` 的 `SITE`、`build/validate.py` 的 `SITE`、`robots.txt`，再把生成器全部跑一遍 |
| 图片 | `assets/img/` | 建议替换为真实工厂/产品照片（保持文件名不变即可，或同步改 html 引用） |

> 联系方式（微信 `18837628378`、WhatsApp `+86 18837628378`、邮箱 `qiux3946@gmail.com`）已全站打通：顶部栏、首屏按钮、悬浮联系条、移动端底栏、联系页微信/WhatsApp 主卡片、页脚、询盘表单与微信弹层。
> 如需换号：全局搜索替换 `18837628378`（微信号）、`8618837628378`（WhatsApp 链接内格式）、`+86 188 3762 8378`（电话显示），并同步 `js/main.js` 的 `CONFIG`。

---

## 六、常见坑与排查

1. **路径必须以相对路径写**：项目仓库会部署在 `用户名.github.io/仓库名/` 子路径下，写 `/css/style.css` 会 404。除 `404.html` 外，本站已全部使用相对路径（子目录页面用 `../`），替换图片或新增页面时请保持同样写法。
2. **文件名区分大小写**：GitHub Pages 区分大小写，图片名统一小写 + 短横线。
3. **`index.html` 必须在仓库根目录**（或 Pages 设置里选择对应目录）。
4. **更新后不生效**：Pages 发布有 1–2 分钟延迟；浏览器用 `Ctrl + F5` 强刷；在仓库 **Actions** 里查看 `pages build and deployment` 是否成功。
5. **国内访问 GitHub Pages 偏慢/偶发不稳定**：这是 GitHub Pages 的常见情况。预算允许时建议绑定自定义域名，或把同一套静态文件迁移到国内云厂商的静态托管/OSS + CDN（国内节点需要 ICP 备案）。
6. **表单不会自动存数据**：纯静态站没有后端。当前方案是提交后生成询盘文本，通过 WhatsApp、微信或邮件发给公司，不依赖服务器。如需「访客直接在线提交、后台收询盘」，可免费接入 [Formspree](https://formspree.io) 或 [Web3Forms](https://web3forms.com)：注册后拿到接口地址，把 `contact.html` 里 `<form id="inquiry-form">` 加上 `action="接口地址" method="POST"`，并删除 `js/main.js` 中对应的 submit 拦截逻辑即可。
7. **WhatsApp 链接格式**：`https://wa.me/8618837628378` 不带 `+`、空格和横线；已按此格式配置。
8. **复制微信号在本地 `file://` 下可能受限**：线上 HTTPS 环境使用 Clipboard API 正常；脚本已内置降级复制方案与失败提示。
9. **产品图悬停放大没有反应**：放大效果只在支持悬停的设备（鼠标/触控板）上触发（CSS `@media (hover: hover)`），手机端是按下时轻微放大，属正常现象；若整站样式异常，先确认 `css/style.css` 末尾第 15.5 / 16 节没有被删改。
10. **替换图片的体积**：建议产品图压到 300KB 以内（1:1，900×900 左右），横图 16:9 左右，避免手机加载慢。
11. **备案**：GitHub Pages 托管无需备案；一旦使用国内服务器或国内 CDN 节点，需要完成 ICP 备案。
12. **换 Logo / 换首屏图后页面没变**：只替换 `assets/` 里的成品图可以立即生效；若替换的是 `gen-img/` 下的源图，需要运行对应脚本（`python build/logo_assets.py` / `python build/hero_assets.py`）重新产出成品图；由于文件名未变，浏览器缓存可能仍显示旧图，`Ctrl + F5` 强刷即可。
13. **改了 `build/*.py` 却只在本地看到部分页面变化**：生成器按文件分工，改 `common.py`（页头/页脚/数据）后需要把 `zh_pages.py`、`zh_products.py`、`zh_guides.py`、`en_pages.py`、`gen_sitemap.py` 全部跑一遍，最后运行 `python build/validate.py` 确认 `errors: 0`。
14. **在 GitHub 网页上直接改过文件**：先在本地 `git pull` 再改，否则 push 会被拒绝（non-fast-forward）；本站 HTML 由 `build/*.py` 生成，如果只改了仓库里的 HTML 而没同步生成器，下次重新生成会把网页上的改动覆盖掉——所以网页上的改动（例如把 3D 换成 2D 悬停放大、改域名）都要同步回 `build/*.py` 与 `css/style.css`。

---

## 七、后续可扩展方向

- **英文产品落地页**：目前英文站 7 个系列集中在 `en/products.html`（锚点定位），后续可为重点系列单独拆 `en/products/xxx.html`，并补上英文指南文章。
- **更多采购指南**：按「一个长尾问题一篇文章」持续更新（如色纺纱对色、喷毛纱与普通花式纱的区别、彩点纱彩点密度控制），每篇都要有目录、表格、FAQ 与询盘入口。
- **接入统计**：百度统计 / Google Analytics / Cloudflare Web Analytics（纯前端一段脚本）；上线后在百度搜索资源平台、Google Search Console、Bing Webmaster Tools 提交 `sitemap.xml`。
- **在线客服**：WhatsApp、微信悬浮按钮已具备；也可加 Tawk.to 等免费在线聊天组件。
- **真实询盘收集**：Formspree / Web3Forms / 企业微信机器人 Webhook；当前静态表单为「生成询盘文本 → WhatsApp / 邮件发送」。
- **真实案例与检测资料**：补充真实工厂照片、出货案例、第三方检测报告（可显著提升 E-E-A-T 与转化率）。
- **3D 纱筒（可选）**：早期版本的 three.js 3D 查看器已移除；如以后想恢复，可从 git 历史提交 `91100f8` 找回 `js/yarn3d.js`、`js/three.min.js` 与 `assets/img/3d/*`，并把 `.product-zoom` 换回 `.yarn3d`（注意会增加约 600KB 脚本与贴图，影响国内访问速度）。

---

© 深圳幸远航贸易有限公司
