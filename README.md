# 幸远航纺织 · 独立站（GitHub Pages 版）

深圳幸远航贸易有限公司的纺织纱线独立站。纯静态多页站点，**零构建、零外部 CDN 依赖**，上传到 GitHub 仓库即可通过 GitHub Pages 免费发布。

- **线上地址**：<https://www.xyhyarn.com/>（自定义域名，已绑定）
- **GitHub 默认地址**：<https://qiux3946-jpg.github.io/xingyuanhang-textile/>（自动 301 跳转到主域名）
- **GitHub 仓库**：<https://github.com/qiux3946-jpg/xingyuanhang-textile>
- **域名解析**：阿里云云解析 DNS，`www` 记录为 CNAME → `qiux3946-jpg.github.io`；仓库根目录的 `CNAME` 文件由 GitHub 自动维护，请勿删除
- 品牌：幸远航纺织 / Xingyuanhang Textile
- 公司全称：深圳幸远航贸易有限公司
- 微信：18837628378　｜　WhatsApp：+86 18837628378　｜　邮箱：qiux3946@gmail.com
- 产品线（七大系列）：涤棉混纺纱、竹节纱、色纺纱、包芯纱、喷毛纱、彩点纱、花式纱
- 技术栈：原生 HTML5 + CSS3 + Vanilla JS；3D 纱筒使用本地内置的 three.js r128（`js/three.min.js`），无任何外部请求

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
├── index.html          # 首页（Hero、七大产品 3D 展示、优势、工厂实力、流程、应用、指南、CTA）
├── products.html       # 产品中心（8 个分类筛选 + 7 大系列规格表 + 定制流程）
├── about.html          # 关于我们（公司简介、数据、发展历程、质检、合作保障、理念）
├── contact.html        # 联系我们（微信/WhatsApp 主卡片、公司特色、次要联系方式、在线询盘、FAQ）
├── 404.html            # 自定义 404 页（唯一使用根路径 / 的页面）
├── .nojekyll           # 告诉 GitHub Pages 不要用 Jekyll 处理（隐藏文件）
├── robots.txt          # 搜索引擎抓取规则
├── sitemap.xml         # 网站地图（21 条 URL，含 lastmod 与 hreflang 互标）
├── products/           # 7 个产品系列独立落地页（3D 纱筒 + 规格表 + 选型建议 + FAQ + 询盘）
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
│   ├── products.html   # Yarn Products（7 大系列英文规格 + 3D 展示）
│   ├── about.html      # About Us
│   └── contact.html    # Contact + 英文询盘表单 + 公司特色 + FAQ
├── css/style.css       # 全站样式（配色变量集中在 :root，改色只改这里）
├── js/
│   ├── main.js         # 交互脚本（菜单、动画、筛选、手风琴、复制、微信弹层、中英文询盘表单）
│   ├── yarn3d.js       # 3D 纱筒展示器（three.js 场景、真实照片贴图 + 程序化回退、拖动/惯性/键盘/懒加载/降级）
│   └── three.min.js    # three.js r128（本地内置，约 603KB，仅 3D 页面加载）
└── assets/
    ├── favicon.svg     # 站点图标 + 导航 Logo
    └── img/            # 全部本地配图（已压缩，无外链）
        ├── hero-factory.jpg      # 首屏大图
        ├── product-blend.jpg     # 涤棉混纺纱（单筒实拍风照片：3D 海报/回退图/分享图）
        ├── product-slub.jpg      # 竹节纱
        ├── product-colored.jpg   # 色纺纱
        ├── product-core.jpg      # 包芯纱
        ├── product-airjet.jpg    # 喷毛纱
        ├── product-fleck.jpg     # 彩点纱
        ├── product-fancy.jpg     # 花式纱
        ├── 3d/                   # 3D 纱筒照片贴图（每个系列 4 张：body / normal / cap / cap-normal）
        ├── about-factory.jpg     # 仓储/工厂实力
        ├── about-lab.jpg         # 质检实验室
        └── cursor-yarn.svg       # 产品 3D 区自定义鼠标光标（小纱线团图标）
```

### 路径规则（改页面时务必注意）

- 根目录页面（`index.html` 等）：资源写 `assets/...`、`css/style.css`、`js/...`，站内链接写 `products.html`、`guides/index.html`。
- 子目录页面（`products/*.html`、`guides/*.html`）：资源写 `../assets/...`、`../js/...`，返回首页写 `../index.html`，产品链接写 `../products/xxx.html`。
- 英文页（`en/*.html`）：资源写 `../assets/...`、`../js/...`，站内链接写 `index.html`、`products.html`，切回中文写 `../index.html`。
- 只有 `404.html` 使用 `/` 开头的根路径（GitHub Pages 会在任意层级的错误地址上返回它）。

### 3D 纱筒展示说明（`js/yarn3d.js`）

- 全站所有产品展示位（首页 7 张卡片、产品中心 7 个产品块、7 个产品落地页、英文首页与产品页）都使用同一套 3D 展示器：HTML 里写 `<div class="yarn3d" data-yarn3d="blend|slub|colored|core|airjet|fleck|fancy" data-lang="zh|en" tabindex="0" role="img" aria-label="...">`，内部放 `.yarn3d-poster`（海报图）、`.yarn3d-badge`（3D 角标）、`.yarn3d-hint`（拖动提示），JS 会自动追加 `<canvas class="yarn3d-canvas">`。
- 交互：鼠标/触屏按住拖动即可 360° 旋转视角（带松手惯性，约 1.6 秒后缓慢自动旋转）；双击或按 `Home` 复位；键盘聚焦后可用方向键旋转；拖动结束会拦截紧随其后的点击，避免误跳转产品页；未拖动时单击展示区进入对应产品详情页。
- 性能：进入视口附近才初始化，真正可见才渲染；不可见时不占帧；WebGL 不可用或上下文丢失时自动回退到静态海报图（`.is-fallback`）；`prefers-reduced-motion` 下关闭自动旋转。
- 自定义光标：`.yarn3d`、`.product-media`、`.pd-media`、`.split-media--viewer` 使用 `assets/img/cursor-yarn.svg`（小纱线团图标），拖动时变为 `grabbing`。
- 真实照片贴图：每个系列有一张统一棚拍风格的单筒大图（`assets/img/product-*.jpg`，同时也是海报/回退图与分享图），由 `build/photo3d.py` 展开成 360° 筒身贴图并自动生成法线贴图、顶盖贴图，存放在 `assets/img/3d/{kind}-body.jpg`、`{kind}-normal.jpg`、`{kind}-cap.jpg`、`{kind}-cap-normal.jpg`。`yarn3d.js` 优先加载这些照片贴图，加载失败时才回退到 Canvas 程序化纹理（`KINDS` 配置里的配色只影响回退效果与 3D 彩点/圈圈配色）。
- 默认视角（`DEFAULT_SPIN = 0`）正对照片正面，看起来就是一张实物单筒照片；拖动旋转后四个方向都是同一批真实纱线纹理环绕而成。
- 想换成自己拍的实物照：按「单筒、居中、占画面约 78% 高、米白纯色背景、平视略俯视、正方形 ≥ 1500px」拍 7 张，命名为 `p3d-{kind}.png` 放进 `gen-img/photo3d/`，在 `build/photo3d.py` 顶部 `GEO` 里按新图量一下中心 x、上下边界与半径（单位 px），运行 `python build/photo3d.py` 即可自动重做全部贴图与海报图。
- 性能：照片贴图加载完成前一直显示海报图，不会闪出无纹理的纱筒；进入视口附近才初始化，真正可见才渲染；WebGL 不可用或上下文丢失时自动回退到静态海报图（`.is-fallback`）；`prefers-reduced-motion` 下关闭自动旋转。

### SEO 结构说明

- 每个页面都有：唯一 `title` / `description`、`canonical`、`hreflang`（中文页 ↔ 英文页 ↔ x-default）、Open Graph 与 Twitter Card（绝对地址）。
- 结构化数据（JSON-LD）：全站 `Organization` + `WebSite`，首页/产品页 `ItemList`，7 个产品页 `Product`，5 篇指南 `Article`，联系页与产品/指南页 `FAQPage`，各页 `BreadcrumbList`。
- 新增文章或产品页后请同步：`sitemap.xml` 增加一条 `<url>`（带 `lastmod`），并在 `guides/index.html`、`products.html`、相关文章底部与页脚加入链接。

---

## 三、本地预览

- 方式一：直接双击 `index.html` 用浏览器打开（页面与交互可用；3D 展示器在 `file://` 下也能运行，若浏览器限制本地脚本则改用方式二）。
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

1. 在 **Settings → Pages → Custom domain** 填你的域名（如 `www.xyhyarn.com`），点 Save。
2. 到域名服务商处添加 DNS 记录：
   - `www` 子域名：CNAME 记录，指向 `<你的用户名>.github.io`
   - 根域名（`@`）：4 条 A 记录，指向 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
3. 回 Pages 设置勾选 **Enforce HTTPS**（证书签发需几分钟到几十分钟）。
4. GitHub 会自动在仓库根目录生成 `CNAME` 文件，不要删。

---

## 五、上线前必改清单（重要）

本站中部分内容为**示例数据**，上线前请按实际情况逐项核对修改，避免对外展示不实信息：

| 内容 | 位置 | 说明 |
| --- | --- | --- |
| 示例经营数据：20 年+、100,000 锭、35,000 吨、10 个+ 国家、12 小时回复 | `index.html`、`about.html`、`contact.html`、`en/index.html`、`en/about.html`、`en/contact.html` | 按公司真实规模修改，或删除对应数字块（「10 个+ 出口国家与地区」已按需求改好） |
| 发展历程（2005 / 2012 / 2018 / 2022 / 2025） | `about.html` | 改为真实年份与事件 |
| 检测与认证说明 | `about.html`「合作保障」区的说明文字 | 当前**未展示任何认证证书**；如后续取得 ISO 9001、OEKO-TEX、GRS、GOTS、BSCI 等证书，可在确认有效后补充到关于页，并同步更新首页优势条 |
| 产品规格（支数、配比、包装、起订量、交期） | `products.html`、`products/*.html`、`guides/*.html`、`contact.html` FAQ、`en/*.html` | 按实际供货能力逐项核对，特别是各产品页规格表、MOQ（如 3 吨起订）、交期（如 15–30 天）与指南中的参数建议 |
| 3D 纱筒照片与贴图 | `assets/img/product-*.jpg`、`assets/img/3d/*.jpg` | 当前为统一棚拍风的写实单筒照片（AI 生成的示意产品照，非本公司实物拍摄）；建议换成自己拍的 7 张单筒实物照，处理方式见「3D 纱筒展示说明」 |
| 邮箱 `qiux3946@gmail.com` | 所有 html 文件 + `js/main.js` 顶部 `CONFIG.email` | 已全站统一为谷歌邮箱，如需更换请全局搜索替换 |
| 地址「广东省深圳市」 | 各页页脚 + `contact.html` + `en/contact.html` | 补充详细办公/仓库地址 |
| 域名 `https://www.xyhyarn.com` | `robots.txt`、`sitemap.xml`、各页 `canonical` / `hreflang` / `og:url` / `og:image` / JSON-LD | 已按 `www.xyhyarn.com` 写好；如更换域名需全局替换 |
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
9. **3D 不显示或卡顿**：极老旧设备/关闭硬件加速的浏览器可能无法创建 WebGL 上下文，此时会自动显示静态海报图（控制台无报错）；`js/three.min.js` 仅在产品展示相关页面按需加载，首屏海报图用 `preload` 预加载，不影响首屏文字加载。
10. **替换图片的体积**：建议产品图压到 300KB 以内（1:1，900×900 左右），横图 16:9 左右，避免手机加载慢。
11. **备案**：GitHub Pages 托管无需备案；一旦使用国内服务器或国内 CDN 节点，需要完成 ICP 备案。

---

## 七、后续可扩展方向

- **英文产品落地页**：目前英文站 7 个系列集中在 `en/products.html`（锚点定位），后续可为重点系列单独拆 `en/products/xxx.html`，并补上英文指南文章。
- **更多采购指南**：按「一个长尾问题一篇文章」持续更新（如色纺纱对色、喷毛纱与普通花式纱的区别、彩点纱彩点密度控制），每篇都要有目录、表格、FAQ 与询盘入口。
- **接入统计**：百度统计 / Google Analytics / Cloudflare Web Analytics（纯前端一段脚本）；上线后在百度搜索资源平台、Google Search Console、Bing Webmaster Tools 提交 `sitemap.xml`。
- **在线客服**：WhatsApp、微信悬浮按钮已具备；也可加 Tawk.to 等免费在线聊天组件。
- **真实询盘收集**：Formspree / Web3Forms / 企业微信机器人 Webhook；当前静态表单为「生成询盘文本 → WhatsApp / 邮件发送」。
- **真实案例与检测资料**：补充真实工厂照片、出货案例、第三方检测报告（可显著提升 E-E-A-T 与转化率）。

---

© 深圳幸远航贸易有限公司
