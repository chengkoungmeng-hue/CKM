# CKM 半年 SEO 體檢與維護

建立於 2026-10-08。規則真本仍是 `.agents/AGENTS.md`;本文件只放**程序**與**台帳**,
不復述規則。衝突時以 AGENTS.md 為準。檔名保留以免改動既有引用。

## 交接頁:下次開工先讀這裡

**狀態:免維護期,2026-11-14 起,下次體檢 2027 年 5 月。** owner 經常在多個專案的視窗之間
切換,視窗會遺失,所以現況寫在這裡,不留在任何對話裡。

**2026-12-25 網站收斂成兩頁行銷頁(§4d)。** 依 owner 方的要求:15 篇文章和配圖撤下;首頁是外燴的
landing page,`/tanghuot/` 是餅店的 landing page(整頁重寫);兩頁都用業主自己 Facebook 上的照片,首頁改成紅金色;
兩邊的門牌地址全部拿掉;文案不替業主承諾
任何服務;按鈕只導向業主自己的電話與 Facebook。**部署狀態:2026-12-25 上午以 `bf92aae` 上線,
當天在正式網站核對過:** 頁面、照片、分享圖、`_redirects` 32 條都對,六篇不轉址的文章回 404。舊文章和
`favicon.svg` 的網址,一週內可能還會從快取回 200(AGENTS.md §3),不用處理。同一天上午再上線一次:
手機第一個畫面的照片與店標改成直接下載,慢速網路上快 1.3 秒(AGENTS.md §6)。當天第三次上線:兩家的
標誌重畫成一對、都沒有文字,頁籤圖示和首頁的分享圖跟著換;幾張在電腦上偏糊的照片改用夠大的檔案;
活動種類照業主自己的寫法(§4d 第七輪)。第四次只改標誌:外燴換成業主 Facebook 上那頂廚師帽,餅店的
蓮花照餅模加上紋路。第五次改用字:Gemini 的兩個模型讀過全站,讀起來不順的
句子查證後改掉(§4d 第八輪)。

**2026-12-23** 另有兩次經 owner 同意的部署:移除 `/pulse/` 與改首頁照片格式(§4c),以及首頁與
共用導覽改版。

現況(2026-12-25 的版本):

- 網站 6 個頁面:首頁、`/tanghuot/`、三個法律頁、404。sitemap 5 條。沒有任何排程 workflow 在跑,
  `Search Report` 與 `Verify Credentials` 都只能手動觸發。沒有東西會自己動,也就沒有東西會自己壞。
- 首頁文案在 `src/data/landingData.ts`,餅店頁文案在 `src/components/MooncakePage.astro` 開頭,菜名、
  照片、兩家的電話與 Facebook 在 `src/data/homeData.ts`。改完要跑 `python devops/generate_llms_txt.py`。
- **會過期的內容**:餅店頁的節日日期寫到 2029-09-22;月餅餡、尺寸和月餅照片取自店家 2026 年的貼文,
  每年八、九月對一次;`នំឡើង` 的三張小圖是 2022 年封面圖上的。首頁的三則 Facebook 貼文都是 2026 年的,
  兩張菜單卡是 2024-12-15 和 2025 年 11 月那兩場的,其他照片是 2024 到 2026 年的。
- 文章原文與圖片收在 `devops/articles_archive/`,不在網站上。
- **`/pulse/` 底下全部、以及文章 02、03、04、08、09、12 回 404,是刻意的。** Search Console 會有
  好幾個月把它們列在「找不到 (404)」。不用處理,不要加轉址;理由在 AGENTS.md §14、§15。
- 套件:astro 6.4.8,`npm audit` 剩 5 項(12-23 的狀態),全都要升 major 才能解。**刻意不升 Astro 7**:
  已部署的靜態站不執行 Astro,弱點都在建置工具鏈,不建置就不曝險。
- `public/_redirects` 33 條,其中 26 條是舊文章網址。
- 兩家標誌的原稿是 `src/assets/images/home/logo-ckm.svg` 與 `src/assets/images/tanghuot/logo-tanghuot.svg`。
  頁籤圖示、頁首圖和外燴的分享圖都由它們產生,要改就一起改(AGENTS.md §7)。招牌和 Facebook 頭像沒有動。
- **Facebook 貼文計畫已停(owner 方 2026-12-25 決定)。** `devops/Marketing/Facebook/` 的草稿原樣留著:
  不要發、不要改、也不要再提(AGENTS.md §21)。

這段期間的規則只有一條:**不要推送。** 任何 push 都是一次正式部署。12-23 的兩次更新與 12-25 的收斂是
例外,規則沒有變。真的要改東西,改完照 §2 驗證,而且 `_redirects` 的改動要在部署後跑
`python devops/verify_redirects_live.py`。

下次開工:

1. 對 Claude 說「做 CKM 半年體檢」,照 §2 的程序跑。
2. 先手動觸發一次 `Verify Credentials` 與 `Search Report`,確認憑證還活著。
3. 看 2026-12-23 與 12-25 的改動有沒有效。基準在 §4c、§4d:
   - `ម្ហូបការ`(khm):90 天平均 5.93;核心更新後 35 天,落在首頁的部分 7.31。
   - `មុខម្ហូបការ`:原本由文章 01 接(63 曝光、3 點擊、位置 5.87)。看首頁有沒有接手。
   - 首頁點擊:收斂前 28 天是 8 次(全國家)。文章同期 6 次,全部來自 01。
   - 圖片搜尋(khm,90 天):1,951 曝光、2 點擊、位置 52.6。看首頁那一列有沒有長出來。
   - 餅店頁:2025-08-30 至 2026-12-23,全國家 4 次點擊、265 次曝光。月餅是季節性的,5 月看不出效果,
     要到八、九月。
   - 用 URL Inspection 抽文章 01、07 與 3 個 pulse 網址,看是否已合併或移出索引。
   - 沒有變好也不要急著補做別的:這類改善可能要等下一次核心更新才看得到,也可能不會來。
4. 再決定要不要升 Astro 7。路徑記在 AGENTS.md:`@astrojs/tailwind` 已不支援 astro 6 以上,
   改用 PostCSS 直接接 Tailwind 3(姊妹專案 Sunder 的做法),不要順手升 Tailwind 4。
5. workflow 裡的 `actions/checkout@v4` 與 `actions/setup-python@v5` 是給 Node 20 用的,GitHub 已停用 Node 20,
   現在強制改用 Node 24 執行(2026-12-25 的執行紀錄有警告,但跑得過)。體檢時一起升版。

留給 owner、這份文件管不到的事:

- 沒有人在看,就沒有人會發現網站掛掉或被移出索引。Search Console 出現索引或安全問題時會寄信
  給資源擁有者,請確認那個信箱有人收。
- 網域續約、Cloudflare 帳務。
- 地址在 Facebook 上仍然公開,網站拿掉不影響那邊:CKM 專頁的簡介有門牌,餅店專頁的封面圖印著兩個門牌、
  簡介寫著所在的區。要收起來得由 owner 自己改。
- 餅店頁與首頁的糕餅照片,取自餅店 Facebook 專頁的公開貼文(編號在 AGENTS.md §6)。
  請 owner 方跟店家說一聲。
- 菜名、電話順序和承接的活動種類,都已照業主自己的廣告、封面圖和簡介核對過,不用再確認(AGENTS.md §11、§12)。
- 鮑魚湯和清蒸石斑的照片,在高解析度的大螢幕上有一點軟;手機和一般電腦上不會。業主公開的貼文裡
  沒有更大的檔案,就這樣放著。
- 兩頁的高棉文請一位母語者讀一遍。Fable 審稿時也這樣建議。
- Khmer24 帳號的簡介還寫著 `លំដាប់ខ្ពស់`(高級),和網站的中性寫法不一致,要改得由 owner 登入。
- Facebook 專頁:分類從 `Advertising Agency` 改成餐飲或外燴;發婚宴照片時,第一句就寫 `ម្ហូបការ`。
  在手機上搜 `ម្ហូបការ`,第一個畫面排的是社群照片,不是網站(§4c)。
- Cloudflare 的 Bot Fight Mode 仍在每頁注入偵測腳本(§4b),關不關都可以。

節奏沿革:每月(2026-10)→ 每季(2026-11-14 上午)→ 每半年(2026-11-14,免維護期)。
每次體檢含一步依賴更新(§2.8)。

## 0. 這份體檢在量什麼

AGENTS.md §18 已經量出這個市場的天花板:柬埔寨境內的高棉文商業搜尋量大約每月 100 次曝光,
排名已在 3 至 6 名。所以體檢**不是為了成長**,而是為了三件事:

1. **偵測退化**:索引被污染、路由 404、標題被截斷、憑證失效、workflow 停擺。
2. **確認既有判斷仍成立**:`ចុងភៅ` 仍是零點擊、`ម៉ឺនុយ` 仍是意圖錯配、品牌搜尋仍是零。
3. **抓住極少數真的可做的事**:某個既有頁面對某個真實查詢排在第 8 至 12 名,而且標題裡沒有那個詞。

每次體檢產出一行台帳(§5),讓趨勢能跨期比較。

## 1. 角色分工

| 角色 | Session | 做什麼 |
| :--- | :--- | :--- |
| 規劃與稽核 | 主 session(Fable) | 跑量測、判讀、決定本月批次、驗收 worker 交付 |
| 執行 | CKM Worker(Opus) | 程式碼與內容改動,依交辦單逐項做、逐項驗證、回報 |
| 量測 | Sonnet 子代理 | 單純跑指令與整理數字:Lighthouse、curl 矩陣等 |

Worker **不 push**。commit 與 push 由 owner 看過 diff 後決定。

## 2. 程序(每半年執行一次,約 60 分鐘)

每一步都寫「指令」與「什麼算發現」。沒有發現就只記一行數字,不要寫分析。

### 2.1 Search Console 數據

```bash
python devops/gsc_query_report.py --days 90
python devops/gsc_query_report.py --days 28
```

- 本機 `devops/.env` 的 `GOOGLE_SERVICE_ACCOUNT_KEY` 可用(2026-10-08 驗證,`npm run check:env` 12 項通過)。
- 總量與查詢表只看 `country = khm`。台灣與美國是團隊與爬蟲。
- **逐頁判斷不要用柬埔寨頁面表。** 2026-11-14 實測(窗口 08-15 至 11-12):khm 總量是
  38 點擊 / 2,473 曝光,但「頁面 × khm」只回傳 17 列共 8 / 820,三種查法結果相同
  (篩選、`["country","page"]` 雙維度、`aggregationType: byPage`),原因未查明。全國家頁面表
  83 列共 47 / 2,973 是完整的。逐頁數字看全國家表,並註明當期 khm 佔比(該期為曝光的 88%)。
- 報表最後一段是 **Google 圖片**(2026-12-23 起)。它是獨立的報表,不要和網頁搜尋的數字相加。
  記錄 khm 的曝光、點擊、位置,以及首頁 `/` 那一列的曝光。
- 第二次執行會覆寫 `devops/reports/gsc_search_queries.json`;兩個窗口都要留就先複製一份。
- 記錄到台帳:khm 點擊、khm 曝光、`ម្ហូបការ` 位置、`មុខម្ហូបការ` 位置、ឡើងផ្ទះ 叢集曝光與位置。
- **什麼算發現**:`ម្ហូបការ` 掉出前 5;某頁某查詢 ≥ 15 次曝光且位置 7 到 12 且標題不含該詞;
  `pages_all` 出現不該存在的 URL(見 2.2;`/pulse/` 底下的除外)。
- **什麼不算發現**:`ចុងភៅ` 叢集的曝光再高也不追(§18);`ម៉ឺនុយ` 零點擊不追;英文查詢落在
  `www.` 不追(Google 已認 apex 為 canonical,見 2.2)。

### 2.2 索引衛生

三個獨立機制,缺一不可(§0:驗證要用不同機制):

**(a) 即時路由矩陣** —— 對下列 URL 做 `curl -sI`,預期值寫在後面:

| URL | 預期 |
| :--- | :--- |
| `https://www.ckmkh.com/` | 301 → apex |
| `http://ckmkh.com/` | 301 → https |
| `/en/`、`/zh/`、`/en/tanghuot/` | 301 → `/` |
| `/pulse/`、`/pulse/pulse-12/`、`/pulse/khmer-red-chicken-curry/` | 404,刻意的(AGENTS.md §15) |
| `/blog/`、`/blog/page/1/` | 301 → `/` |
| `/blog/01-traditional-8-course-wedding-menu/` | 301 → `/#menu` |
| `/blog/03-food-tasting/` | 404,刻意的(AGENTS.md §14) |
| `/sitemap-index.xml`、`/robots.txt`、`/llms.txt` | 200 |

`public/_redirects` 裡的規則不要用抽查的:

```bash
python devops/verify_redirects_live.py
```

它對線上逐條請求並比對狀態碼與 `Location`,任何不符就 exit 非零。**拿 `_redirects` 對 `dist/`
不算驗證**:2026-11-14 兩個這樣的檢查都通過,上線後卻有 110 條規則回 404(§4b)。
每次部署動到 `_redirects` 之後都要跑。

**(b) GSC 回報的每個頁面都還活著** —— 把 `devops/reports/gsc_search_queries.json` 的
`pages_all` 逐一 `curl`,除了 `/pulse/` 底下的與刻意不轉址的 6 篇文章,任何 404 都是發現(Google 仍在爬的死頁)。

**(c) Search Console URL Inspection API** —— 對 canonical 集合(首頁、
/tanghuot/,加上 (a) 裡每個 301 的來源)查 `coverageState` 與
`googleCanonical`。預期:canonical 頁 `Submitted and indexed`,301 來源
`Page with redirect` 且 `googleCanonical` 指向 apex 目標。唯讀 scope
`webmasters.readonly` 就夠,本機金鑰可用。

**sitemap API 的 `indexed: 0` 不是訊號**:Google 自 2020 年起不再填這個欄位,永遠是 0。
看 `errors` / `warnings` 與 `lastDownloaded` 就好。另外手動觸發 `verify_credentials.yml` 也會重送
sitemap 來證明寫入能力,所以 `lastSubmitted` 不代表「有東西改了」。

### 2.3 內容閘門與衍生檔

```bash
python devops/check_content.py
python devops/generate_llms_txt.py --check
```

全部要 0 errors。沒有任何 workflow 會重生 `llms.txt`,改了 `src/data/` 的文案要自己在本機跑
`python devops/generate_llms_txt.py`;漏掉的話 `Content gate` 會紅燈(2026-10 就漂移過一次)。

### 2.4 渲染後的標題與描述預算

`check_content.py` 讀 `src/pages/` 裡寫成純字串的 `const title` / `const description`,以及
`MooncakePage.astro` 的 `seoTitle` / `seoDesc`。每次體檢仍從 live HTML 量一次:用
`check_content.display_width` 量 `<title>` 與 `meta description`,預算 60 / 155 單位。
2026-12-25 首頁是 57.2 / 151.4,`/tanghuot/` 是 55.1 / 133.7;首頁的描述最接近上限。

### 2.5 Core Web Vitals

PageSpeed Insights 匿名配額是全球共用的,經常耗盡(2026-10-08 即是)。改用本機 Lighthouse:

```bash
npx --no-install lighthouse https://ckmkh.com/ --form-factor=mobile --screenEmulation.mobile --output=json --output-path=devops/reports/lighthouse_home_mobile.json --chrome-flags="--headless=new"
```

量首頁、/tanghuot/ 兩頁的行動版,類別加上 accessibility。記錄 LCP、CLS、總位元組,
以及 `color-contrast` 與 `label-content-name-mismatch` 是否為 1(§4 說過 Lighthouse 給後者的
權重是 0,類別 100 分不代表它通過,要看單項)。Chrome 清暫存目錄時在 Windows 會印 EPERM
stack trace,JSON 已完整寫出,忽略。這是量測,交給 Sonnet。

- `--no-install` 只在 npx 快取還留著 Lighthouse 時有效。2026-11-14 快取已清,指令直接失敗
  (`npx canceled due to missing packages`);改用 `npx --yes lighthouse@<版本>`,只進 npm 快取,
  不寫入 `package.json`。
- **Performance 與 TBT 只在機器閒置時才能跨期比較。** 讀報告裡的 `environment.benchmarkIndex`:
  2026-11-14 同時有多個 session 在跑,該值只有 687 至 925,首頁 TBT 量到 4,680 ms(10 月是
  430 ms),而程式碼自 10-08 起一行未改。LCP、CLS、總位元組不受影響,可以比。

### 2.6 Workflow 健康

```bash
gh auth switch --hostname github.com --user chengkoungmeng-hue
gh run list --limit 12
```

自 2026-11-14 起兩個 workflow 都沒有排程,所以這一步改成**手動各觸發一次**再看結果:

```bash
gh workflow run "Verify Credentials"
gh workflow run "Search Report"
```

紅燈即發現。`Verify Credentials` 只剩 Search Console 與 Cloudflare 兩個 job,兩個都要綠。

### 2.7 Cloudflare Web Analytics(owner 手動)

本機 `CLOUDFLARE_API_TOKEN` 只有 zone 層權限,GraphQL 的 `rumPageloadEventsAdaptiveGroups`
回 `not authorized for that account`(2026-10-08 驗證)。要用 API 讀,owner 得在 dashboard
另發一把只帶 `Account Analytics: Read` 的唯讀 token。在那之前,這一項由 owner 在 dashboard
看:30 天 visits、來源網域、國家。重點是看 Facebook / Telegram 的 UTM 有沒有出現。

### 2.8 依賴更新(每季)

```bash
npm outdated
npm audit
```

- 只做 semver 範圍內的更新:`npm update` 加 `npm audit fix`,**不加 `--force`**,不升 major。
- 判準是「更新前後 `dist/` 內容相同」:先在 HEAD 建置留一份基準,更新後再建置,比對頁數、
  sitemap URL 清單,以及首頁、`/tanghuot/` 的 HTML(先把 `/_astro/` 雜湊檔名正規化)。
- 本站是純靜態輸出、沒有不受信任的輸入,建置工具鏈的弱點實際曝險低;這是衛生,不是緊急修補。
  剩餘弱點若只能靠 major 解,列出來交 owner 決定,不要順手升。

## 3. 本月批次怎麼決定

- 索引污染、404、漂移、紅燈:**一律修**,交給 worker。
- 標題改寫:只在 2.1 的「發現」條件成立時做,一次最多一頁。
- 新文章、外鏈、重建 pulse:**不做**。理由在 §14、§15、§18、§19,不要重新推導。

## 4. 2026-10 稽核結果(2026-10-08,窗口 2026-07-09 → 2026-10-06)

### 數字

| 指標 | 90 天 | 28 天 | 上次(09-11 拉,窗口至 09-09) |
| :--- | ---: | ---: | ---: |
| khm 點擊 | 30 | 8 | 27 |
| khm 曝光 | 1,864 | 869 | 1,351 |
| khm CTR | 1.61% | 0.92% | 2.0% |
| `ម្ហូបការ` 位置(khm) | 3.21 | 4.05 | 3.50 |
| `មុខម្ហូបការ` 位置(khm) | 5.73 | 6.12 | 5.27 |
| ឡើងផ្ទះ 叢集曝光 / 位置 | 51 / ~8.5 | 27 / 7.9 | 未分拆 |
| pulse khm 曝光 / 點擊(上線以來) | 16 / 0 | — | 2 / 0 |

曝光漲了,點擊沒漲;漲的曝光多半是 `ចុងភៅ`(162,零點擊)與 `ម៉ឺនុយ`(81,零點擊)。結論不變。

### 發現(交 worker 修)

1. **`/blog/page/1/` 與 `/pulse/1/` 是 `/blog/` 與 `/pulse/` 的完整複本**:相同 12 筆內容、
   各自 self-canonical、都在 sitemap 裡、Google 都已 `Submitted and indexed`。站內連結其實
   已經繞開它們(第 2 頁的「上一頁」指向 `/blog/`),它們只是被 `paginate()` 產出並塞進 sitemap。
2. **兩個舊 blog slug 404 仍被 Google 爬**:`02-khmer-chinese-fusion`、
   `04-temperature-flavor-consistency` 在 `90b9a98`(2026-07-04)被改名刪除,沒留 301。
   Google 8 月仍爬到 404,來源是舊的 `/zh/blog/…` 連結。
3. **`/pulse/pickled-daikon-pulse-19/` 404**,Google 9 月 19 日還在爬,GSC 有 2 次曝光。
   同題材的 `pickled-daikon-pulse-20` 仍在線。
4. **`llms.txt` / `llms-full.txt` 漂移**:`milk-pudding` 標題的 `បច្គេក` → `បច្ចេក` 錯字修正
   沒重生。凍結 pulse 後沒有任何 workflow 會重生它們。
5. **blog 07 是本站唯一的真實機會**:ឡើងផ្ទះ 叢集 4 個查詢共 51 次曝光、位置 8 到 11,
   而文章 `seoTitle` 只含 `ពិធីឡើងផ្ទះថ្មី`,不含曝光最高的 `កម្មវិធីឡើងផ្ទះ`(26)與
   `គេហដ្ឋានថ្មី`(18);內文 `កម្មវិធីឡើងផ្ទះ` 出現 0 次、`ម្ហូបការ` 出現 0 次。

6. **Logo 連結的 `aria-label` 蓋掉可見文字(WCAG 2.5.3,§4 記錄過的同型缺陷)**:
   `Layout.astro` 約第 404 行,`aria-label={isMooncakePage ? "ហាងនំ តាំង ហួត" : "Home"}`,
   而連結內可見文字是 `activeTitle` + `activeSubtitle`。Lighthouse 在 `/tanghuot/` 以
   `label-content-name-mismatch` 失敗;首頁的 `"Home"` 同樣與高棉文可見文字不符,只是沒被抓到。
   拿掉 `aria-label` 即可,`<img alt>` 與可見文字已構成無障礙名稱。
7. **對比度不足(Lighthouse `color-contrast`)**,全是小字標籤,不是主文:
   - 首頁 `span.eyebrow text-slate-400` 在白底(2.56:1),`p.eyebrow text-slate-500` 與
     `span.text-[11px] text-slate-500` 在 onyx 底(3.76:1)。淺底用 `slate-500` 以上,
     深底用 `slate-400` 以上,剛好反過來。
   - `blog/[slug].astro` 第 130、132 行 breadcrumb `text-slate-400`(2.45:1),第 146 行
     `text-amber-600` 作者標籤(3.04:1)——§9 本就禁止 `amber-*`,改 `champagne-dark`。
   - `/tanghuot/` 主 CTA `bg-kh-red`(其實是 `#C5A059` 金色)配白字 2.45:1,是整頁最重要的
     按鈕;改 `champagne-dark`(`#8C6D31`,白字 4.83:1)。

### Lighthouse 行動版(本機 13.5.0,單次,lab 數據)

| 頁 | Perf | SEO | A11y | LCP | CLS | TBT | 總位元組 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 72 | 100 | 96 | 3.6 s | 0 | 430 ms | 1,010 KiB |
| blog 07 | 74 | 100 | 96 | 3.9 s | 0 | 260 ms | 683 KiB |
| `/tanghuot/` | 81 | 100 | 96 | 3.2 s | 0 | 260 ms | 490 KiB |

LCP 是 lab 模擬 4G 的數字,CrUX 沒有欄位資料(流量太低),所以**這組數字只能跟自己比**,
不能當真實使用者體驗。單次執行在 Windows 上會飄 3 到 5 分。唯一的 opportunity 是
server-response-time 34 至 64 ms,沒有可動的東西。

### 不是發現(記錄以免下個月重查)

- `https://www.ckmkh.com/` 在 GSC 以 1 到 3 名承接英文查詢:URL Inspection 顯示
  `Page with redirect`,`googleCanonical = https://ckmkh.com/`。這是 Google 回報 301 來源,不用修。
- sitemap 65 筆、0 errors、`lastDownloaded 2026-10-04`。
- 14 個 live 頁面的 title / description 全在預算內。
- `check_content.py` 0 errors 0 warnings;workflow 近 8 週全綠;本機憑證 12 項通過。
- 外部指向本站的連結來自兩個垃圾部落格(blogspot、nature-health),忽略。

### 驗收(2026-10-08,主 session 以不同機制複驗)

| 項 | Worker 做法 | 複驗機制 | 結果 |
| :--- | :--- | :--- | :--- |
| 1 分頁複本 | 兩個 `[page].astro` 過濾 `currentPage !== 1`;`_redirects` 加 4 條 | 自行 `npm run build`,檢查 `dist/` | page 1 目錄不存在,sitemap 65 → 63,dist 內零 href 指向它們 |
| 2 舊 slug | 3 組 6 條 301 | 目標頁在 `dist/` 存在 | 通過 |
| 3 llms | 重生 + `content_gate.yml` 加 `--check` 步驟與觸發路徑 | `generate_llms_txt.py --check` | exit 0 |
| 4 blog 07 | 只改 seoTitle、description、快答兩處 | 從 `dist/` HTML 量 | title 55.4u、desc 140.3u、`datePublished` 不變、無 `dateModified`;`check_content.py` 0/0 |
| 6a aria-label | 整行刪除 | grep `dist/` 三頁 | 零 aria-label |
| 6b 對比度 | 見 diff;MooncakePage 只改 CTA class(`--kh-red` 是死碼,改它無效) | Worker 的 Lighthouse JSON | `/` 與 blog 07 兩項皆 1;`/tanghuot/` Facebook 按鈕 `#1877F2` 4.23:1 → `#166FE5` 4.73:1,複跑後三頁兩項皆 1 |

Worker 另外觀察到:`90b9a98` 還刪了 10 個舊 slug 都沒有 301,但 GSC 沒看到被爬,依 §2.1 不算
發現;`MooncakePage.astro` 的 `--kh-red` 與 `.border-kh-red` 是死碼。兩者都記錄,不處理。

### 需要 owner 審的高棉文(commit 前)

- blog 07 新 seoTitle:`កម្មវិធីឡើងផ្ទះថ្មី៖ គន្លឹះវាយតម្លៃទីតាំង និងសេវាកម្មម្ហូបការ`
- description 只換一個詞:`ពិធីឡើងផ្ទះថ្មី` → `ពិធីឡើងគេហដ្ឋានថ្មី`
- 快答段:`ការរៀបចំកម្មវិធី` → `ការរៀបចំកម្មវិធីឡើងផ្ទះ`;`សេវាកម្មម្ហូបអាហារ (សេវាកម្មធ្វើម្ហូប)` →
  `សេវាកម្មម្ហូបការ`(拿掉同義括號)
- 既有狀態、沒改:快答首句的 `សហភាវរតន៍` 兩個 session 都不認得,疑似生成錯字;快答段約 600 字,
  §14 寫 40 到 80 字。這兩點屬內容品質,留給 owner 決定。

## 4b. 2026-11 稽核結果(2026-11-14,窗口 2026-08-15 → 2026-11-12)

### 數字

| 指標 | 90 天 | 28 天(10-16 → 11-12) | 上次(10-08 拉,90 天) |
| :--- | ---: | ---: | ---: |
| khm 點擊 | 38 | 19 | 30 |
| khm 曝光 | 2,473 | 879 | 1,864 |
| khm CTR | 1.54% | 2.16% | 1.61% |
| `ម្ហូបការ` 位置(khm) | 3.85 | 4.25 | 3.21 |
| `មុខម្ហូបការ` 位置(khm) | 6.39 | 7.17 | 5.73 |
| ឡើងផ្ទះ 叢集曝光(khm,可見查詢) | 64 | 9 | 51 |

全國家頁面表(完整,khm 佔曝光 88%),90 天:

| 區塊 | URL 數 | 曝光 | 點擊 |
| :--- | ---: | ---: | ---: |
| `/` | 1 | 950 | 19 |
| blog 07 | 1 | 534 | 8 |
| blog 01 | 1 | 236 | 5 |
| 其餘 13 篇加 `/blog/` 列表 | 15 | 455 | 8 |
| `/pulse/` | 59 | 602 | 5 |
| `/tanghuot/` | 1 | 133 | 2 |

- 文章合計 21 次點擊,多於首頁的 19 次。9 月 worklog 的「15 篇合計約 120 曝光、1 點擊」
  出自柬埔寨頁面表,那張表只涵蓋三分之一(§2.1),結論的數字要更正,凍結的決定不變。
- 可見查詢只涵蓋 khm 曝光的 31%(778 / 2,473)與 8 / 38 次點擊;其餘是 Google 不揭露的長尾。
- 10 月改過標題的 blog 07:`កម្មវិធីឡើងផ្ទះ` 近 28 天排名 5.33(改前 28 天叢集約 7.9),
  但只有 6 次曝光,樣本太小,不下結論。全國家近 28 天 181 曝光 / 3 點擊,與前期 190 / 4 持平。

### 發現(交 worker 修)

1. **`/pulse/korean-style-stuffed-peppers-pulse-12/` 404,GSC 仍回報。** 現行 slug 是 `-pulse-13`,
   舊 slug 最後出現在 `8f0dba9`,與 10 月修過的 `pickled-daikon-pulse-19` 同一個重新編號事件。
   同型缺陷第二次出現,所以本次要 worker 掃完整個 git 歷史裡出現過的 slug,一次補齊。
2. **`Verify Credentials` 連續三週紅燈(10-25、11-01、11-08)。** 只有 `gemini` job 失敗:
   金鑰認證通過,但兩個階梯模型都回 `403 The Gemini API free tier is not available for this
   project`。pulse 已凍結、沒有排程消費者,而紅燈會掩蓋另外兩把真正在用的憑證出問題。
   處置:該 job 只在手動觸發時執行;`GEMINI_API_KEY` 已由 owner 在 2026-12-23 刪除。
3. **`npm audit` 21 項(1 critical、13 high、6 moderate、1 low)。** critical 是 `astro` 本身。
   純靜態站,實際曝險低。處置見 §2.8。
4. **`gsc_query_report.py` 的柬埔寨頁面表只涵蓋 33% 的曝光,而且沒有任何提示。** 處置:
   腳本印出覆蓋率並在偏低時警告;AGENTS.md §18 引用該表的數字一併更正。
5. **`មុខម្ហូបការ` 持續下滑(5.27 → 5.73 → 6.39,近 28 天 7.17;落在首頁的部分 7.96、25 次曝光),
   而這個詞在首頁原始碼出現 0 次。** 符合 §2.1 的發現條件。處置:菜單區 H2 與 `Menu` schema
   的 `name` 放進該詞,本季只做這一處內容改動。

### 發現(owner 在 dashboard 決定,不交 worker)

1. **Cloudflare 在每頁注入 `/cdn-cgi/challenge-platform/scripts/jsd/main.js`**(JavaScript
   Detections)。Lighthouse 的 `deprecations` 因它失敗(Fenced Frame API、`StorageType.persistent`),
   Best Practices 三頁皆 81;在模擬的行動 CPU 上它佔 520 至 660 ms 主執行緒。10 月沒量 Best
   Practices,所以不知道它是何時開始注入的。本站沒有表單與登入,它擋得到的東西有限;
   關不關是安全與效能的取捨,影響小。AGENTS.md §18 寫的「第三方腳本只有 beacon」仍然成立,
   因為這支走的是同源路徑。

### Lighthouse 行動版(13.6.0,單次,lab;本次機器負載高,Perf 與 TBT 不可比)

| 頁 | Perf | SEO | A11y | BP | LCP | CLS | TBT | 總位元組 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 56 | 100 | 100 | 81 | 3.6 s | 0 | 4,680 ms | 1,024 KiB |
| blog 07 | 62 | 100 | 100 | 81 | 3.6 s | 0 | 1,570 ms | 686 KiB |
| `/tanghuot/` | 59 | 100 | 100 | 81 | 3.8 s | 0 | 2,190 ms | 491 KiB |

`color-contrast` 與 `label-content-name-mismatch` 三頁皆為 1,10 月的無障礙修正仍然有效
(A11y 96 → 100)。LCP 與總位元組與 10 月相同。

### 不是發現

- 路由矩陣全部符合預期;GSC 回報的 83 個 URL 中 61 個 200、21 個 301 到正確目標,
  唯一的 404 是上面第 1 項。
- URL Inspection:首頁、`/blog/`、`/pulse/`、`/tanghuot/`、blog 01、07、13、15 皆
  `Submitted and indexed`,最近爬取 11-03 至 11-13。`/blog/page/1/` 與 `/pulse/1/` 已變成
  `Page with redirect`,10 月的修正被 Google 接受。舊 404(`pickled-daikon-pulse-19`、
  `04-temperature-flavor-consistency`)的最後爬取日都早於 10-08,Google 還沒回來看 301。
- 四個內容閘門全部 exit 0;`check_content.py` 0 errors 0 warnings。
- 渲染後的標題預算本次未重量:HEAD 仍是 10-08 的 `eb69fec`,模板與 frontmatter 沒變。
- `ម្ហូបការ` 3.85,仍在前 5。`ម៉ឺនុយ`(104 曝光 0 點擊)與 `ចុងភៅ`(174 曝光 0 點擊)照舊不追。

### 驗收(2026-11-14,主 session 以不同機制複驗)

| 項 | Worker 做法 | 複驗機制 | 結果 |
| :--- | :--- | :--- | :--- |
| 1 pulse 舊 slug | 掃 `pulseData.json` 全部 32 個 commit:歷來 99 個 slug、已消失 62 個、其中 2 個已有規則;補 60 組 120 條 301(47 組對到後繼者,13 組到 `/pulse/`) | 自寫解析器讀 `_redirects` 對 `dist/`;另以 slug 詞幹比對對應關係(與 worker 用的 `source_link` 不同機制) | 210 條規則、0 重複來源、0 目標缺失、0 來源被已建置頁面遮蔽、0 串鏈;39 組詞幹相同,8 組詞幹不同者逐一看過合理 |
| 2 Verify Credentials | `gemini` job 加 `if: github.event_name == 'workflow_dispatch'` 與說明註解;AGENTS.md §15、§16 更新 | 讀 diff | 通過。排程時的實際行為要等 push 後第一個週日才能確認,**尚未驗證** |
| 3 依賴更新 | `npm update` 加 `npm audit fix`;`package.json` 不變;astro 6.1.8 → 6.4.8、@lucide/astro 1.23.0 → 1.73.0 等 | 自行 `npm run build`;`git diff --quiet package.json`;自行 `npm audit` | 建置 exit 0、64 頁、sitemap 63。Worker 比對 64 頁:只有 generator meta 與 286 處 Lucide SVG 不同。剩餘弱點見下 |
| 4 GSC 覆蓋率 | 腳本新增 `coverage()` 與警告,`meta` 寫入兩個覆蓋率欄位;AGENTS.md §18 更正 | 讀 diff;對照我先前獨立量到的 820 / 2,473 與 778 / 2,473 | 一致(33.2%、31.5%) |
| 5 首頁菜單標題 | `index.astro` 第 68、255 行 | 讀 `dist/index.html` | 新字串 2 次、舊字串 0 次;`មុខម្ហូបការ` 在首頁由 0 次變為有 |

**第 1 項的複驗是錯的,而且上了線才發現。** 上表那一列寫的「0 目標缺失、0 遮蔽」都是對
`dist/` 量的,量不到主機實際套用幾條規則。`e0c2ee5` 推上去之後,對線上逐條請求 208 條靜態規則:
前 98 條 301,後 110 條全部 404,斷點在檔案第 119 行;失效的 110 條裡有 76 條是推送前正常的
舊規則。原因是 Cloudflare 的解析器一遇到動態規則就把之後每一條都算成動態,上限 100 條,
而 `/zh/*` 在檔案第 2 行(`cloudflare/workers-sdk` 的 `parseRedirects.ts`,`canCreateStaticRule`)。
`a52bacf` 還原,還原後線上 90 / 90 正確。
Worker 與主 session 的兩個檢查共用了同一個假設,正是 AGENTS.md §0 說的那種「不是檢查的檢查」。

重做(`38b2fe7`):`/zh/*` 與 `/en/*` 移到檔尾,120 條重新加入,共 208 靜態、2 動態。
`check_content.py` 新增 `check_redirects` 閘門(靜態規則排在動態之後即建置失敗),
`takedown.py` 改成插在動態區塊之上,並新增 `devops/verify_redirects_live.py`。
推送前:Cloudflare 自己的 `parseRedirects.ts` 讀新檔得到 210 條套用、0 invalid,
主 session 另寫的計數邏輯結果相同。**部署後對線上:`verify_redirects_live.py` 210 / 210、exit 0;主 session 另用 curl 逐條請求
(動態規則換一個探測路徑)同樣 210 / 210。** 八個主要頁面皆 200,`Content gate` 與 `Publish` 綠燈。

依賴更新的剩餘事項:

- `@astrojs/check` 0.9.12 連帶的 language-server 2.17 換了 parser,遇到 `pulse/[id].astro` 第 259 行
  註解(運算式內的 HTML 註解,同時含奇數個撇號與 `<tag>` 字樣)會報錯。Worker 有最小重現。
  第一輪 worker 把 check 鎖回 0.9.8,但那只鎖在 lockfile,下次 `npm update` 會再壞,而且舊版
  language-server 帶著 yaml 鏈的 4 個 moderate(worker 回報剩 5 項,主 session 實測 9 項,
  差的就是這 4 項)。第二輪改修根因:該註解改寫一行(`CKM's own generated` →
  `the CKM-generated`),check 升到 0.9.12。主 session 複驗:建置 exit 0、`astro check`
  0 errors 0 warnings 36 hints、64 頁、sitemap 63;`npm audit` 21 → **5**
  (1 critical、1 high、2 moderate、1 low)。
- Astro 會把 `.astro` 模板裡的 `<!-- -->` 註解原樣輸出到 HTML(上述那段註解出現在全部 37 個
  pulse 內頁)。不影響功能,體積極小,只記錄,不處理。
- 只能靠 major 解的弱點,**本季不做,交 owner 決定**:`astro`(要 7.4.7 以上;公告已不只 XSS,
  含 AVIF 影像最佳化的 RCE 一則,本站只在建置時處理自己的圖,沒有執行期影像端點)、`sharp`、
  `esbuild`(皆隨 astro 7)、`@tailwindcss/typography` 與 `postcss-selector-parser`(0.5.x 內無修正版)。
- 既有狀態:`@astrojs/tailwind 5.1.5` 的 peer 範圍只到 astro 5,升 astro 6 時就已不符。
  升 astro 7 會連帶牽動 Tailwind 的整合方式,是獨立的一件工作,不是順手能做的。

### 需要 owner 審的高棉文(commit 前)

- 首頁菜單區 H2 與 `Menu` schema 的 `name`:`មុខម្ហូបប្រចាំតុរបស់យើងខ្ញុំ` →
  `មុខម្ហូបការប្រចាំតុរបស់យើងខ្ញុំ`(插入 `ការ`)。
- 該 H2 上方的小標已是 `ម៉ឺនុយម្ហូបការ`,兩行都含 `ម្ហូបការ`,請一併看是否顯得重複。
  兩個 session 都不是母語者。

## 4c. 2026-12 臨時檢查與部署(2026-12-23,窗口 2026-09-23 → 2026-12-21)

owner 要求看 GSC,看完結果後同意照建議處理,並部署一次。

### 數字

| 指標 | 90 天 | 上次(11-14 拉,90 天) |
| :--- | ---: | ---: |
| khm 點擊 / 曝光 | 43 / 2,342 | 38 / 2,473 |
| `ម្ហូបការ` 位置(khm) | 5.99 | 3.85 |
| `មុខម្ហូបការ` 位置(khm) | 6.30 | 6.39 |

90 天平均蓋掉了斷點。照 Google 建議的比法,拿 11 月更新開始前兩週對最近兩週(全國家):

| 區塊 | 10-27 → 11-09 | 12-08 → 12-21 | 曝光變化 |
| :--- | ---: | ---: | ---: |
| 全站 | 13 點擊 / 526 | 7 / 383 | -27% |
| `/` | 4 / 177 | 2 / 155 | -12% |
| blog 01 | 3 / 122 | 5 / 159 | +30% |
| 其餘 blog | 5 / 199 | 0 / 40 | -80% |
| `/pulse/` | 1 / 64 | 0 / 10 | -84% |

`ម្ហូបការ` 落在首頁的部分(khm,前後各 35 天):4.51 → 7.31,點擊 3 → 0,曝光 139 → 181。
桌機與手機同時掉約 3 名,每日數字的斷點在 11-16。

### 判讀

- **時間點對上 Google 核心更新。** 官方 Search Status Dashboard:11 月核心更新 11-10 → 11-24,
  12 月核心更新 12-02 → 12-18。12-16 又預告 2027 年 1 月還有一次,沒有給日期。
- **不像 11-14 那次部署造成的。** `src/content` 自 10-08 後沒有任何 commit,那些文章照樣掉八成;
  主要頁面都是 `Submitted and indexed`,`verify_redirects_live.py` 210 / 210,GSC 回報的 61 個 URL
  是 57 個 200、4 個 301,沒有 404。時間只差兩天,所以這是推論,不是證明。
- **「第 7 名」不等於輸給 6 個網站。** Search Console 說明文件:搜尋結果裡每個元素各佔一個名次,
  照片區、AI 摘要都算。12-23 從金邊的 IP 實看一次:手機版 `ម្ហូបការ` 依序是社群照片、AI 摘要、
  影片、YouTube、一個 Facebook 專頁,然後才是首頁(第 3 個網站結果,在第 3 個畫面),緊接著是地圖
  與 3 家外燴同業。桌機版首頁是第 2 個網站結果。`មុខម្ហូបការ` 桌機版 blog 01 是第 1 個網站結果。
  兩個查詢的 AI 摘要都引用 CKM。
- 11-14 把 `មុខម្ហូបការ` 放進首頁菜單標題:看不出效果。最近 28 天首頁在這個詞是 0 曝光,
  由 blog 01 接手(46 曝光、3 點擊、位置 6.09)。
- blog 07 是受傷最重的文章(35 天曝光 211 → 48)。`កម្មវិធីឡើងផ្ទះ` 桌機版第一頁已看不到它。

### 盲點:圖片搜尋從來沒量過

`gsc_query_report.py` 只拉預設的網頁搜尋。加上 `"type": "image"` 之後,同一個 90 天窗口:
khm 1,987 曝光、2 點擊、位置 52(前 90 天 900 曝光)。`ម្ហូបការ` 133 曝光、位置 59.6。
`ម្ហូបការ` 與 `មុខម្ហូបការ` 的第一個畫面都是社群平台的照片,所以這個管道有意義。

- 首頁放了 16 張菜色照片,圖片搜尋 90 天只有 1 次 khm 曝光。
- Google 圖片 `site:ckmkh.com` 列出 15 張:WebP 12、PNG 2、JPG 1、**AVIF 0**。
  全站 sitemap 頁面用了 45 張 AVIF、30 張 WebP。Google 文件說支援 AVIF,所以格式是相關,不是已證實的原因。
- 16 張照片的 `alt` 都是「服務廣告詞 - 菜名」,例如 `ទទួលរៀបចំអាហារប៊ូហ្វេ - ស៊ុបប៉ាវហឺ១០មុខ គុណភាពខ្ពស់`。
  Google 圖片文件把這種寫法點名為關鍵字堆砌;menu05 的「價格實惠」也違反 AGENTS.md §11。

### 已執行的批次

| 項 | 做了什麼 | 為什麼 |
| :--- | :--- | :--- |
| 1 移除 pulse | 頁面、元件、生成器、每日 workflow 與 200 條轉址全部移除,網址回 404。資料與圖卡搬到 `devops/Pulse/archive/`(內部簡報還在用) | 41 個 URL 佔 sitemap 63 條的 65%。2026-07-01 以來 7 點擊 / 667 曝光,查詢是醃蘿蔔、amok、燒肉 png 這類,沒有一個和外燴有關。Google 核心更新文件:若整個區塊是為搜尋引擎而做,拿掉它可能幫助其他內容 |
| 2 首頁 16 張菜色照片 | 瀏覽器照舊下載 AVIF,`<img src>` 改成 WebP;`alt` 改成只寫菜名,直接用 `homeData.ts` 的 `title` | 見上面「盲點」 |
| 3 圖片搜尋報表 | `gsc_query_report.py` 多印一段 Google 圖片 | 下次體檢看得到這個管道 |

第 1 項原本的建議只是加 `noindex`、頁面保留。owner 說沒必要放就移除,而站內唯一的入口是文章列表頁
的一塊橫幅,沒有任何文章連到它,所以整個拿掉。**不保證排名會回來。**

### 驗收(2026-12-23,部署前)

| 檢查 | 結果 |
| :--- | :--- |
| 改動前後各建置一次,逐頁比對 | 64 → 23 頁,少的 41 頁全在 `/pulse/`;18 頁相同,只有首頁、兩個文章列表頁、免責聲明、使用條款不同,都是預期的 |
| `dist/` 站內連結與圖片 | 1,371 個,沒有新的斷鏈;每篇文章仍有至少 4 個頁面連過去 |
| 精簡後的內容閘門還抓不抓得到錯 | 在兩份副本各埋同一組錯誤,新舊閘門回報完全相同(31 errors、1 warning) |
| 首頁照片(瀏覽器實看,桌機與手機寬度) | 16 張都載入 AVIF、填滿格子、`alt` 等於圖說;沒有多下載任何 WebP |
| 還在用 pulse 資料的站外工具 | 內部簡報 PDF 的頁數與內嵌圖片數不變;Facebook 貼文稿逐行相同 |

### 線上驗證(2026-12-23,部署後)

| 檢查 | 結果 |
| :--- | :--- |
| `verify_redirects_live.py` | 10 / 10,exit 0 |
| sitemap 的 22 個網址 | 全部 200;主要內容與部署前檢查過的建置逐頁相同 |
| 200 條舊 pulse 轉址的來源、抽查 5 張舊圖卡 | 全部 404 |
| 41 個 pulse 頁面 | 美國、歐洲、日本的測試點回 404。新加坡機房仍回 200:Cloudflare 會把舊檔留在機房快取最多一週,這些舊頁都帶 `noindex`,不影響移出索引(AGENTS.md §3) |
| 首頁菜色照片 | 16 張 WebP 與 32 個 AVIF 尺寸都回 200;`alt` 依序等於 16 個菜名;手機寬度實看全部載入 |
| Workflow | `Content gate`、`Publish` 綠燈;sitemap 重送成功,IndexNow 只送首頁 |

### 高棉文(兩個 session 都不是母語者)

這次沒有寫新的高棉文句子,只有刪和縮:免責聲明刪掉講 `/pulse/` 圖片與自動生成文章的段落並重新編號,
「要求撤下圖片」那句的範圍從 `/pulse/` 改成整個網站;使用條款刪掉三句。兩頁的更新日期改成 12-23。

### 不動 repo 的部分

Facebook 專頁 11-19、11-20 有老闆上傳的真實活動照片,但公開看得到的文字沒有 `ម្ហូបការ`;
分類仍是 `Advertising Agency`,評論 5 則。Google Business Profile 由 owner 於 12-15 決定不做。

## 4d. 2026-12-25 收斂成兩頁行銷頁(窗口 2026-09-25 → 2026-12-23,全國家)

owner 方的問題:流量已經很低,拿掉文章會不會更低?

| 區塊 | 90 天 點擊 / 曝光 | 近 28 天 點擊 / 曝光 |
| :--- | ---: | ---: |
| 首頁 | 17 / 937 | 8 / 308 |
| 15 篇文章 | 24 / 1,366 | 6 / 408 |
| `/tanghuot/` | 1 / 48 | 1 次點擊 |
| pulse(已移除) | 5 / 348 | — |
| 合計 | 47 / 2,630 | 15 / 769 |

- 比例上不是無所謂:90 天的點擊有一半來自文章。絕對值很小:每月約 8 次,近 28 天 6 次,而且**全部來自
  文章 01(八道菜菜單)**。8 篇文章 90 天零點擊。
- 所以把 01 的菜單內容併進首頁,舊網址轉到 `/#menu`,這是保住那幾次點擊機會最高的做法,不是保證。
  Google 對合併後的頁面要重新評估,短期下跌是正常的。
- 轉址只給首頁真的有寫到的主題(01、05、06、07、10、11、13、14、15 與列表頁),其餘 6 篇回 404。
  Google 的網站搬遷文件:大量舊網址指到不相關的單一頁面,可能被當成 soft 404。
- 首頁標題的 `៦០ ឆ្នាំ` 換成 `មុខម្ហូបការ`:它 90 天 127 曝光、4 點擊,是點擊率最好的查詢。
- 菜色照片保留 15 張(01 至 15 對得上 owner 自己帶 logo 的原圖),第 16 張牛肉 lok lak 沒有原圖、看起來是
  生成的,拿掉。三道菜名照 owner 照片上的字改正(AGENTS.md §12)。
- 同日第二輪(owner 方看過之後):全站拿掉「60 年經驗」和「高級」,九道菜的說明改成只講菜;餅店頁拿掉
  「每天做」「整天小批現烤」「過年備貨充足」等承諾,中秋節的錯誤寫法改正,修好手機版只有 24 px 高的聯絡按鈕、
  斷成兩行的電話與店名,刪掉頁面上看不到內容的 FAQ 結構化資料。
- 同日第三輪(owner 方要求加厚、只導流到電話與 Facebook、不比較高棉菜與中式菜、餅店頁全權重做):

  | 頁面 | 高棉文字數 前 / 後 | 小標題 前 / 後 | 常見問題 前 / 後 |
  | :--- | ---: | ---: | ---: |
  | 首頁 | 4,044 / 7,300 | 20 / 23 | 3 / 8 |
  | `/tanghuot/` | 1,098 / 3,483 | 5 / 18 | 3 / 7 |

  加的是客人打電話前會想知道的事:三組菜單範例、幾位客人要幾桌、節日日期、供桌怎麼擺、批發要準備哪些
  資料。內容變多不等於搜尋變多,§0 的天花板仍然成立。
- 餅店的 logo、商品卡與分享圖都把店名印成 `គាំង ហួត`,正確是 `តាំង ហួត`。logo 已修,分享圖重畫成
  `tang-huot-share.jpg`,舊網址轉到新圖。
- 同日第四輪(owner 方要求從餅店的 Facebook 取幾張照片來換,並修好舊問題):

  | 改了什麼 | 原因 | 前 / 後 |
  | :--- | :--- | :--- |
  | 餅店頁與首頁的插圖、疑似生成的圖,換成店家八張真實照片 | owner 方要求 | 手機主圖 49 KB |
  | 三個法律頁與 404 改用首頁的深色字 | `90b9a98` 換底色時沒跟著改字色 | 對比最低 1.07 / 全部 4.5 以上 |
  | 拿掉 `favicon.svg`,餅店頁只用自己的圖示 | `9b260c8` 把 512 px 的 PNG 包進 SVG | 手機首次開首頁 906 / 554 KB,餅店頁 560 / 310 KB |

- 同日第五輪(owner 方要求首頁照餅店頁的做法重做,並改成紅色系):

  | 改了什麼 | 前 | 後 |
  | :--- | :--- | :--- |
  | 首屏 | 電腦畫的帳篷插圖 | 業主自己拍的湯和冷盤 |
  | 菜單區 | 只有文字 | 他 2024-12-15 那場印的八道菜菜單,配同一場的四道菜照片 |
  | 顏色 | 黑與香檳金 | 紅與金,從他的招牌和 logo 量出來 |
  | 分享到 Facebook 的圖 | 電腦畫的宴會廳 | `ckm-share.jpg`,舊網址轉到新圖 |
  | 首頁高棉文字數 | 7,322 | 7,665 |
  | 首次開啟的流量 | 手機 554 KB,電腦 700 KB | 手機 470 KB,電腦 565 KB |

  文案、標題、說明文字與各區的錨點都沿用;月餅區塊從菜色照片後面移到三組菜單範例後面。
  被換下來的兩張圖在 `devops/articles_archive/home/`。餅店頁沒有變。
- 同日第六輪(owner 方:以業主自己寫的為準;資料和照片都從 Facebook 與業主來;請 Fable 審兩頁的設計和文字):

  | 改了什麼 | 前 | 後 |
  | :--- | :--- | :--- |
  | 15 道菜的照片與菜名 | 重畫過的圖、重打過的菜名 | 業主廣告的原圖(git `9c90c2b`)和他寫的菜名;上線版 15 個名字改了 9 個 |
  | 菜單範例 | 三組我們自己排的菜單 | 他 2025 年 11 月貼出的粉紅色菜單卡,和 2024 年那張對照 |
  | 首屏 | 倒湯的照片,配冷盤 | 桌上的多盤冷盤,配一整條糖醋石斑;倒湯的照片移到「哪些場合」 |
  | 分享到 Facebook 的圖 | 倒湯的照片 | 和首屏同一組 |
  | 餅店介紹 | 在廚師的聯絡區之前 | 在聯絡區之後,標明是另一家店 |
  | 首次開啟的流量 | 手機 470 KB,電腦 565 KB | 手機 479 KB,電腦 525 KB |

  Fable 給了 60 條文字、32 條設計建議,大部分照做;沒照做的和理由在 `WORKLOG.md` 當天的 Sixth pass。
- 同日第七輪(owner 方:剩下的照建議改;餅店的標誌重做成沒有文字的;外燴的標誌也用同一個風格):

  | 改了什麼 | 前 | 後 |
  | :--- | :--- | :--- |
  | 外燴標誌 | 細金線花紋加 CKM 字樣,頁首的大小看不清 | 金盤上一頂廚師帽,就是他 Facebook 標誌的那頂(先上線的一版是圓桌和魚,當天換掉) |
  | 餅店標誌 | 兩個大漢字佔滿 | 月餅:店家餅模上的雙層蓮花和餅邊,中間是滿月 |
  | 頁籤圖示 | 首頁的縮小後糊成一團 | 每個大小各自畫清楚;512 px 那張從 272 KB 變 31 KB |
  | 首頁的粉紅菜單卡、圓桌照片,餅店頁的三張照片 | 某些電腦螢幕上檔案比顯示的寬度小 6% 到 17% | 檔案夠大 |
  | 活動種類 | 標題寫了「公司活動」 | 照業主簡介的三種:婚禮、聚餐宴會、各種法事喜慶 |
  | 首次開啟的流量 | 首頁手機 479 KB,電腦 525 KB | 手機 466 KB,電腦 507 KB |
- 同日第八輪(owner 方:請 Gemini 的模型看看有沒有讀起來不順的字):`gemini-4-carbon` 和 `gemini-4-neon` 讀完
  全站,首頁與餅店頁給 8 到 9 分(滿分 10),法律頁 6 到 8 分,像翻譯稿。用字查證過才改:兩頁約 30 句,法律頁
  約 40 句;事實、數字、菜名、菜單卡、聯絡方式都沒動。另外有幾個字在手機上會被瀏覽器從中間拆成兩行,一起修好
  (AGENTS.md §13)。改了哪些、哪些沒採用、花費,在 `WORKLOG.md` 當天的 Wording pass。
- 新的高棉文句子沒有母語者看過;模型讀過不等於母語者讀過。

## 5. 台帳

| 月份 | khm 點擊 / 曝光(90d) | `ម្ហូបការ` 位置 | ឡើងផ្ទះ 叢集 | 發現數 | 批次 |
| :--- | :--- | ---: | :--- | ---: | :--- |
| 2026-09 | 27 / 1,351 | 3.50 | 未分拆 | 3 | hreflang、字型快取、hero 體積 |
| 2026-10 | 30 / 1,864 | 3.21 | 51 imp / pos 8.5 | 7 | 分頁複本、舊 slug 301、llms 重生、blog 07 標題、aria-label、對比度 |
| 2026-11 | 38 / 2,473 | 3.85 | 64 imp / pos 7.7 至 14 | 6 | pulse 舊 slug 301(含 `_redirects` 100 條上限事故與閘門)、Verify Credentials 紅燈、依賴更新、GSC 覆蓋率警告、首頁菜單標題;收尾進入免維護期 |
| 2026-12(臨時) | 43 / 2,342 | 5.99 | 26 imp / pos 8.2 | 3 | 移除 pulse、首頁菜色照片改 WebP 後備與純菜名 `alt`、GSC 報表加圖片搜尋 |
| 2026-12-25(收斂) | 43 / 2,329 | 5.93 | 17 imp(兩個查詢) | — | 文章撤下、首頁改 landing page、地址全部移除、菜名與照片改用業主自己的、閘門改為掃描頁面文案 |
