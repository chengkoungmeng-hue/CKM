import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blogCollection = defineCollection({
  // Hot-reload trigger: forced refresh of content layer (Updated for Articles 14 & 15)
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) => z.object({
    // 視覺渲染層標題 (邊界放寬至 200，以容納高棉文的幾何膨脹)
    title: z.string().max(1000, "主標題過長將破壞 UI 渲染結構"),
    
    // 搜尋引擎防禦層 (解除嚴格字元封鎖，改為寬鬆警戒線)
    seoTitle: z.string().max(1000, "SEO 標題長度超載"),
    description: z.string().min(10).max(1000, "Meta 描述長度超載，請精簡"),
    
    // 出版時間戳記 (導入 optional 解除強制綁定，容許「長青化」無日期資產存在)
    date: z.coerce.date().optional(),

    // 內容實質修訂日，手動填寫，供 blog/[slug].astro 輸出 dateModified。
    // 只有在文章內容真的改變時才填，且填實際發生的日期 —— 絕不可在部署時自動蓋章，
    // 那正是 AGENTS.md 已記錄過的日期操縱訊號。
    revision: z.coerce.date().optional(),
    
    // 視覺證據 (強制綁定 VISION_ENGINE 產出的高畫質影像路徑)
    coverImage: image(),
    
    // 地理座標錨定：強制鎖定市場邊界
    targetGeo: z.string().default("Phnom Penh, Cambodia"),
    
    // 權威訊號矩陣：拒絕空泛，強制寫入實體數據
    authoritySignals: z.array(z.string()).min(1, "必須至少包含一項信任指標"),
    
    // 結構化資料微格式定義
    schemaType: z.enum(['Article', 'FAQPage', 'HowTo']).default('Article'),
    
    // 分流機制：區分核心內容與趨勢誘餌
    category: z.enum(['pillar']).default('pillar'),

    // 目標關鍵字。過去 14 篇文章的 frontmatter 都寫了這個欄位，但 schema 沒定義它，
    // 而 z.object() 預設剝除未知鍵 —— 所以它從來沒有被任何程式讀到過。
    // 2026-08 至 2026-12 由 pulse 詳情頁讀取(挑選主題相關的內部連結);pulse 移除後
    // 又沒有任何程式讀它,留著只作為每篇文章的目標詞紀錄。
    target_keyword: z.string().optional(),
    
    // 首頁精選文章標記 (前鋒文章)
    featured: z.boolean().default(false),
    
    // 開發狀態切換
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  'blog': blogCollection,
};