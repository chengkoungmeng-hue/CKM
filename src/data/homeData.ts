import type { ImageMetadata } from 'astro';
import brandCkmLogoGold from '../assets/images/home/brand-ckm-logo-gold.webp';
import roastPair from '../assets/images/home/chrouk-phlet-tea-phlet.webp';
import starterPlatter from '../assets/images/home/mhob-klaem-6-muk.webp';
import friedFish from '../assets/images/home/trey-japon-bampong.webp';
import beefSalad from '../assets/images/home/phlea-sach-ko-krao-angkar.webp';
import melonSeedPrawns from '../assets/images/home/bangkear-bampong-krop-ovloek.webp';
import sucklingPig from '../assets/images/home/kon-chrouk-khvai.webp';
import sweetSourFish from '../assets/images/home/trey-tokke-chou-em.webp';
import fishFillet from '../assets/images/home/trey-fillet-bampong.webp';
import abaloneSoup from '../assets/images/home/soup-pao-hue-10-chan.webp';
import duckSalad from '../assets/images/home/nham-cheung-tea-bangkear-muek.webp';
import lotusRice from '../assets/images/home/bay-khchop-slok-chhouk.webp';
import steamedFish from '../assets/images/home/trey-tokke-chamhoy.webp';
import khmerSweets from '../assets/images/home/bangaem-khmer-boran.webp';
import tomYam from '../assets/images/home/tom-yam-bangkear.webp';
import roastDuck from '../assets/images/home/tea-khvai-hong-kong.webp';

export const siteDomain = "https://ckmkh.com";
export const facebookLink = "https://www.facebook.com/CKMFOODS";

export const logo = brandCkmLogoGold;

export const mainPhone = "011 827 782";

export const phoneNumbers = [
  { num: "011 827 782", type: "Cellcard", svg: `<svg class="w-5 h-5 md:w-6 md:h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>` },
  { num: "012 977 696", type: "Cellcard", svg: `<svg class="w-5 h-5 md:w-6 md:h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>` },
  { num: "015 977 696", type: "Smart", svg: `<svg class="w-5 h-5 md:w-6 md:h-6 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path><path d="M14.05 2a9 9 0 0 1 8 7.94"></path><path d="M14.05 6A5 5 0 0 1 18 10"></path></svg>` }
];

// The bakery page (/tanghuot/) and the shared header, footer and call bar on it. 070 is the
// number in the shop's Facebook intro and in its order post of September 2026; 012 is the
// one on its sign.
export const bakery = {
  name: "ហាងនំ តាំង ហួត",
  phones: ["070 677 710", "012 677 710"],
  facebook: "https://www.facebook.com/people/%E1%9E%A0%E1%9E%B6%E1%9E%84%E1%9E%93%E1%9F%86-%E1%9E%8F%E1%9E%B6%E1%9F%86%E1%9E%84-%E1%9E%A0%E1%9E%BD%E1%9E%8F/100063625998376/",
};

/** "011 827 782" -> "+85511827782", for tel: links and structured data. */
export const intlPhone = (num: string) => `+855${num.replace(/\s/g, "").substring(1)}`;

export interface MenuItem {
  title: string;
  image: ImageMetadata;
  desc: string;
  alt?: string;
}

// Every name is the one the owner prints on his own advertisement for the dish, letter by
// letter, and every photograph is cut out of that same advertisement (AGENTS.md section 6
// lists the sources). Do not "correct" a name here: until 2026-12-25 eight of the fifteen
// differed from his. The first version of the site had guessed at some of them, and checking
// them against redrawn copies of his pictures, captions included, only confirmed the
// mistakes. One name is spelled two ways by him, `អង្ការ` on the advertisement and `អង្គការ`
// on his printed menu of 2025; the second is the dictionary word and the one used here.
// Each description says only what the photograph and the name show, in dictionary spelling
// (`បង្គា`, `ចំហុយ`, `ជីរ`), so that both spellings people search for are on the page. The order is
// the order in the gallery, and it decides the rows (index.astro, .dishes). Khmer only — nothing reads another language. The en/zh
// translations that used to sit here were never rendered by any page.
export const menuItems: Record<string, MenuItem[]> = {
  km: [
    { title: "ជ្រូកផ្លិតនិងទាផ្លិត", image: roastPair, desc: "ជ្រូកខ្វៃ និងទាខ្វៃ កាត់ជាចំណិតរៀបលើថាសមួយ បរិភោគជាមួយនំប៉័ងតូចៗ និងទឹកជ្រលក់។" },
    { title: "ម្ហូបក្លែម៦មុខ", image: starterPlatter, desc: "ម្ហូបក្លែម ៦ មុខរៀបក្នុងថាសមូលមួយ សម្រាប់ភ្ញៀវទទួលទានមុនពេលម្ហូបធំចេញ។" },
    { title: "ត្រីជប៉ុនបំពង", image: friedFish, desc: "ត្រីស្រោបម្សៅ បំពងឱ្យស្រួយខាងក្រៅ សាច់ខាងក្នុងនៅទន់។" },
    { title: "ភ្លាសាច់គោក្រៅអង្គការ", image: beefSalad, desc: "សាច់គោហាន់ស្តើងៗ រៀបលើបន្លែស្រស់ ដាក់ម្ទេសក្រហម ខ្ទឹមចៀន និងជីរ។" },
    { title: "បង្គារបំពងគ្រាប់ឪឡឹក", image: melonSeedPrawns, desc: "បង្គាស្រោបគ្រាប់ឪឡឹក បំពងឱ្យស្រួយ និងមានក្លិនឈ្ងុយ។" },
    { title: "កូនជ្រូកខ្វៃ", image: sucklingPig, desc: "កូនជ្រូកខ្វៃទាំងមូល កាត់ជាចំណិត រៀបជាមួយនំប៉័ងតូចៗ ជាមុខម្ហូបដែលគេនិយមដាក់ក្នុងពិធីមង្គលការ។" },
    { title: "ស៊ុបប៉ាវហ៊ឺ១០ចាន", image: abaloneSoup, desc: "ស៊ុបក្តៅមានប៉ាវហ៊ឺ ផ្សិត និងបន្លែ ដាក់ចានតូចសម្រាប់ភ្ញៀវម្នាក់ៗ។" },
    { title: "ត្រីហ្វីឡេបំពង", image: fishFillet, desc: "សាច់ត្រីហ្វីឡេបំពងស្រួយ បរិភោគជាមួយជីរក្រអូប និងទឹកជ្រលក់ហឹរ។" },
    { title: "ត្រីតុកកែជូរអែម", image: sweetSourFish, desc: "ត្រីតុកកែបំពងទាំងមូល ស្រោចទឹកជូរអែម មានបន្លែ និងជីរ។" },
    { title: "តុងយាំបង្គារ", image: tomYam, desc: "ស៊ុបជូរហឹរដាក់ឆ្នាំងភ្លើង មានបង្គា ផ្សិត និងជីរក្រអូប។" },
    { title: "ត្រីតុកកែចំហ៊ុយទឹកស៊ីអ៊ីវ", image: steamedFish, desc: "ត្រីតុកកែចំហុយទាំងមូល ស្រោចទឹកស៊ីអ៊ីវ ដាក់ស្លឹកខ្ទឹម និងម្ទេសក្រហម។" },
    { title: "បាយខ្ចប់ស្លឹកឈូក", image: lotusRice, desc: "បាយក្នុងស្លឹកឈូក មានសាច់មាន់ និងស្លឹកខ្ទឹមនៅខាងលើ ក្រអូបស្លឹកឈូក។" },
    { title: "ញាំជើងទាបង្គារមឹក", image: duckSalad, desc: "ជើងទា បង្គា និងមឹក ច្របល់ជាមួយបន្លែស្រស់ ដាក់សណ្តែកដីបុក និងម្ទេស។" },
    { title: "បង្អែមខ្មែរបុរាណ", image: khmerSweets, desc: "បង្អែមខ្មែរច្រើនមុខ រៀបជុំវិញបាយដំណើបខ្មៅរោយល្ង។" },
    { title: "ទាខ្វៃហុងកុង", image: roastDuck, desc: "ទាខ្វៃទាំងមូល កាត់ជាចំណិត ស្បែកពណ៌ក្រហមត្នោត រៀបជាមួយត្រសក់។" }
  ],
};
