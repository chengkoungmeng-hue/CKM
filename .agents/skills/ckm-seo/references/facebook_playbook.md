# CKM — Facebook 粉絲專頁與在地社團營運手冊 (高棉文)

> **核心目標**：累積柬埔寨在地新人與家庭關注，激發婚宴外燴私訊諮詢；100% 零貼文內外鏈。
> **素材源頭**：`devops/make_fb_posts.py` 由本站菜色、FAQ 與 `devops/pulse_seeds.json`（66 個宴席題目）組稿；`devops/Pulse/archive/pulseData.json` 另有 37 篇已停止更新的菜色短評可參考。

---

## 1. 每日貼文三件套 (交付格式)

Agent 每次產出 CKM Facebook 貼文，必須包含以下三項交付內容：

1. **高棉文文案 (Khmer Copy)**：
   - **字數預算：80 ～ 180 高棉文字元**（行動端前 80 字直擊核心，避免被「See More」切斷重點）。
   - **選題方向**：金邊 60 年傳統宴席火候（如清蒸石斑、鮑魚花膠羹、粵式點心拼盤）、備料刀工、宴席預算規劃與保存技巧。
2. **繁體中文逐句對照翻譯**：
   - 供 Owner 審核確認語意與口吻，確保精確無誤。
3. **英文生圖 Prompt (Image Prompt)**：
   - **比例**：**4:5 垂直圖 (1080×1350 px)** 或 **1:1 方形圖**。
   - **必要元素**：`8k professional culinary photography, traditional high-end Cambodian Chinese banquet dish, luxurious presentation, natural warm lighting, authentic Phnom Penh wedding banquet table setting, steam rising, shallow depth of field, no cgi, no rendering, 4:5 aspect ratio`

---

## 2. 演算法與互動規範

- **安全且有效的互動引導**：
  - 開放式問句：「តើមុខម្ហូបមួយណាដែលអ្នកចូលចិត្តជាងគេក្នុងពិធីមង្គលការ?」（在婚宴中您最喜歡哪道菜？）
- **嚴格禁忌**：
  - 嚴禁放外部 URL、嚴禁「標註朋友」、「分享抽獎」等觸發 Meta 降權之誘導詞彙。
  - 導流機制：所有官網與電話統一放置於粉絲專頁首頁（About 區塊）。
- **黃金 60 分鐘互動**：
  - 貼文發布後 60~90 分鐘內，親自以高棉文回覆所有留言。
