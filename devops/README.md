# devops/ — 本專案的維運工具

本目錄是 ckmkh.com **唯一**的工具存放處。2026-08-20 由 `scripts/` 更名而來,
所有 workflow、`package.json`、`.agents/AGENTS.md` 與 `Docs/` 的引用已在同一次
變更內一併更新。

CI 一律從 repo 根目錄(`$GITHUB_WORKSPACE`)呼叫這些工具,沒有任何 step 設定
`working-directory`。因此腳本內以 CWD 為基準的相對路徑在更名後行為不變;以 `__file__` /
`__dirname` 為基準的路徑同樣不受影響。

## 工具清單

### CI 執行

自 2026-11-14 起沒有任何 workflow 以排程觸發(免維護期,見 `.agents/AGENTS.md` §24);下表的 workflow 只在 push / PR 或手動觸發時執行。

| 檔案 | 用途 | 呼叫方式 |
| :--- | :--- | :--- |
| `check_content.py` | 內容閘門:高棉文字元完整性、`seoTitle` / `description` 渲染寬度預算、內鏈下限、開頭語重複上限、密鑰樣式掃描,以及 `public/_redirects` 依 Cloudflare 解析器規則的檢查(動態規則必須在檔尾、靜態 / 動態條數上限、行長、token 數、狀態碼、重複來源)。無外部相依,全樹掃描一秒內完成 | workflow `Content gate`(push / PR 觸及 `src/content/**`、`src/data/**`、`src/pages/**`、`public/llms*.txt`、`public/_redirects`、`devops/check_content.py` 時):`python devops/check_content.py --strict` |
| `generate_llms_txt.py` | 由站內既有內容產生 `public/llms.txt` 與 `public/llms-full.txt`;`--check` 於檔案過期時非零退出 | workflow `Content gate` 只跑 `--check`(過期即紅燈);改了文章後要自己在本機重生:`python devops/generate_llms_txt.py` |
| `notify_indexing.py` | Cloudflare 邊緣快取清除、IndexNow 提交、Search Console sitemap 重送;可由 git diff 推導受影響 URL | workflow `Publish`(push / 手動):`python devops/notify_indexing.py --changed`(只看最後一個 commit);手動指定用 `--urls …` |
| `gsc_query_report.py` | 拉取 Search Console 即時搜尋數據,網頁搜尋與 Google 圖片分開列(圖片自 2026-12-23 起)。無任何 fallback 值,API 失敗即非零退出;原始輸出寫入 `devops/reports/gsc_search_queries.json` | workflow `Search Report`(手動觸發;原每週一 cron `0 6 * * 1` 自 2026-11-14 起已註解):`python devops/gsc_query_report.py --days "$days"` |

`Verify Credentials`(手動觸發;原每週日 cron `0 19 * * 0` 自 2026-11-14 起已註解)以 inline 指令驗證 Search Console 與 Cloudflare 兩組憑證,不呼叫本目錄任何檔案。

### npm 執行

| 檔案 | 用途 | 呼叫方式 |
| :--- | :--- | :--- |
| `run_content_check.mjs` | `check_content.py --strict` 的 npm 端執行器。依序試 `python3` / `python` / `py`,找不到直譯器時明確失敗而非跳過檢查 | `npm run check`;`npm run build` 串接為 `npm run check && astro check && astro build` |
| `check_env.py` | 一鍵驗環境。必備檔案與 Python 套件、Search Console(實際換 access token 再讀一次資源清單)、Cloudflare(token verify + 讀 zone)。全程唯讀,不清快取也不提交 sitemap;任何一項失敗即非零退出並印出缺什麼 | `npm run check:env`;等同 `python devops/check_env.py` |

### 手動執行

| 檔案 | 用途 | 呼叫方式 |
| :--- | :--- | :--- |
| `make_fb_posts.py` | 由本站既有內容（菜色、FAQ、`pulse_seeds.json` 的 66 個宴席題目）組裝 Facebook 貼文文案與生圖提示詞，輸出至 `--out` 指定的路徑（原本預設寫入已於 2026-08-30 刪除的 Central DevOps hub）。不呼叫模型 | `python devops/make_fb_posts.py --all --out <path>` |
| `apply_internal_links.py` | 依 `src/data/internalLinks.json` 的宣告表,把文章內既有的精確錨點字串包成內鏈。冪等,錨點非唯一或位於標題 / 表格 / 既有連結內時拒絕寫入 | `python devops/apply_internal_links.py` 套用,`--check` 僅驗證 |
| `fix_section_order.py` | 把 `## សេចក្តីសន្និដ្ឋាន`(結論)搬到 `## សំណួរដែលសួរញឹកញាប់`(FAQ)之後。純區塊搬移,寫入前驗證檔案行的多重集合不變 | `python devops/fix_section_order.py --check` 僅報告,不加參數則改寫 |
| `build_width_table.cjs` | 在真實瀏覽器量測每個 codepoint 的 advance width,產生 `devops/reports/khmer_width_table.json`,供更新 `check_content.py` 內嵌的寬度表 | `node devops/build_width_table.cjs`(需 playwright) |
| `verify_a11y.cjs` | 以行程內 http server 服務 `dist/`,在真實瀏覽器驗證無障礙修正,截圖存 `devops/reports/skip_link.png` | 先 build,再 `node devops/verify_a11y.cjs` |
| `playwright_audit.js` | 19 條路由 × 3 種視窗的 SEO / UX / UI 稽核,輸出 `devops/reports/audit_summary.json` | 先啟動本機站台(`http://localhost:4321`),再 `node devops/playwright_audit.js` |
| `astro_full_browser_audit.js` | 8 條代表性路由 × 3 種視窗的瀏覽器全面稽核(含 JSON-LD 檢查),輸出 `devops/reports/astro_full_browser_audit_results.json` | 同上,`node devops/astro_full_browser_audit.js` |
| `cloudflare_audit.js` | 讀取 Cloudflare zone 的 WAF / Cache / Speed 即時設定,輸出 `devops/reports/cloudflare_audit_summary.json`。唯讀 | `node devops/cloudflare_audit.js`(需 `CLOUDFLARE_API_TOKEN`,或 `.env`) |
| `apply_cf_settings.py` | 以 Cloudflare API 套用 zone 設定與三個 ruleset phase | 視為意圖紀錄,**不建議執行**:每個 `put_ruleset_phase()` 都是 `PUT` 整組取代,會清掉自上次編輯後在 dashboard 新增的規則(見 `.agents/AGENTS.md` §16 [REGRESSION]) |
| `scan_seo_issues.py` | 掃描 `src/` 找缺 `alt` 的圖片與 meta description 問題 | `python devops/scan_seo_issues.py`。內含硬編碼絕對路徑 `C:\Projects\CKM\src`,換機器需先改 |
| `compress_images.py` | 把 `public/images` 內的 blog inline PNG 轉為 WebP 並同步更新 markdown 引用 | `python devops/compress_images.py`(需 Pillow) |
| `fix_h1_tags.py` | 移除 blog markdown 內文的第一個 H1 | 一次性腳本。內含硬編碼絕對路徑 `c:\Projects\CKM\src\content\blog`,換機器需先改 |
| `verify_redirects_live.py` | 對線上逐條驗證 `public/_redirects`:每條規則請求一次來源路徑(不跟隨轉址、帶瀏覽器 User-Agent),比對狀態碼與 `Location` 是否等於檔案所寫;動態規則以代表性路徑探測(`*` 代入 `probe-x/`)。任何不符即列出並非零退出。只用標準函式庫,全為 GET 唯讀。拿 `_redirects` 對 `dist/` 比對不算驗證:2026-11-14 兩道部署前檢查都通過,線上卻有 110 條回 404(`.agents/AGENTS.md` §3) | 每次部署了 `public/_redirects` 的改動之後:`python devops/verify_redirects_live.py`(`--base`、`--delay` 可調)。只能在部署後執行,不接進 CI 或 build |

> 2026-12-23:網站的 `/pulse/` 移除(`.agents/AGENTS.md` §15),它專用的 `fetch_catering_pulse.py`、
> `render_pulse_card.py`(連同 `fonts/`)、`check_pulse_health.py`、`check_pulse_indexation.py`、
> `takedown.py` 一併刪除,最後版本在 commit `8ed28cf`。更早的 `migrate_pulse_images.py` 已於
> 2026-08-23(`86fa5f4`)刪除:它會重抓別人的照片卻不記錄出處。都不要復原。
>
> `devops/Pulse/` 是另一件事:給 owner 自己讀的內部簡報工具,見該目錄的 `README.md`。
> 網站留下的資料與圖卡收在 `devops/Pulse/archive/`。

## 版控規則:哪些追蹤、哪些忽略

- **`devops/` 底下的工具一律由 git 追蹤,絕不整包加進 `.gitignore`。** CI 是從
  checkout 出來的樹直接呼叫它們的;工具一旦沒進版控,排程流程會在無人察覺的情況下停止。
- `.gitignore` 只忽略兩個子目錄:

  ```gitignore
  devops/local/
  devops/reports/
  ```

- `devops/local/` — 一次性、不可重複執行的本機腳本。目前放三個已退役的 pulse
  資料 seeder(`populate_rich_khmer_pulse_content.py`、`reseed_100pct_real_urls.py`、
  `seed_12_gourmet_pulse.py`),更名前即已被 `.gitignore` 逐檔忽略。
- `devops/reports/` — 工具產生的輸出(稽核 JSON、GSC 原始資料、寬度表、截圖)。
  這些檔案由工具重新產生,不需要人工維護。
  註:`astro_full_browser_audit_results.json`、`audit_summary.json`、
  `cloudflare_audit_summary.json` 三個檔案在更名前已被追蹤,以 `git mv` 搬入本目錄後
  一度仍留在 index 中(`.gitignore` 不影響已追蹤檔案),已於 2026-08-30 以
  `git rm --cached` 移出版控,檔案仍留在磁碟。三者都由 `playwright_audit.js`、
  `astro_full_browser_audit.js`、`cloudflare_audit.js` 重新產生,無人工維護價值。
- 更廣泛的一次性探索工具留在 repo 根目錄的 `scratch/`。該目錄同樣曾有 22 個檔案在
  `.gitignore` 規則加入前即被追蹤,規則因此對它們無效;已於 2026-08-30 一併
  `git rm --cached` 移出版控(檔案留在磁碟),宣告與事實自此一致。
