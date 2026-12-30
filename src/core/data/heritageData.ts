import type { EasterEggSpot, HeritageShopItem, MapBuildingLandmark } from './types';

export const EASTER_EGGS: EasterEggSpot[] = [
  {
    id: 'baroque-pediment',
    collectNo: 'No.01',
    title: { 'zh-TW': '巴洛克式紅磚山牆', 'en-US': 'Baroque Red-Brick Pediment' },
    era: '1910s – 1920s',
    summary: {
      'zh-TW': '融合洋樓雕花與閩南紅磚的「牌樓厝」立面',
      'en-US': 'Ornate stone reliefs blending European Baroque with Taiwanese brick',
    },
    detail: {
      'zh-TW':
        '走在迪化街抬頭望，每一棟老屋頂端的山牆（女兒牆）都是商行家族的榮耀徽章：洗石子雕出花草、貝殼與家族姓氏，下層則保留遮風避雨的「亭仔腳」騎樓，展現最道地的台北街屋美學。',
      'en-US':
        'Look up along Dihua Street: each merchant shophouse crowns its facade with sculpted floral garlands, shells, and family emblems above shaded brick arcades designed for Taipei’s sun and rain.',
    },
    leftVh: 112,
    topVh: 20,
    sceneImage: './art/scene-01.webp',
    focusOrigin: '50% 15%',
    focusScale: 2.15,
  },
  {
    id: 'sleeping-cat',
    collectNo: 'No.02',
    title: { 'zh-TW': '騎樓門階的街貓午後', 'en-US': 'Arcade Tabby Cat Nap' },
    era: 'Everyday Taipei',
    summary: {
      'zh-TW': '老屋門階上最懂慢步調的在地掌櫃',
      'en-US': 'The unhurried neighborhood guardian of Dihua Street',
    },
    detail: {
      'zh-TW':
        '大稻埕的步調總是比市中心慢了半拍。許多百年老店與獨立咖啡館門口，常能遇見在磨石子台階上打盹的店貓，提醒旅人放慢腳步、聞一聞空氣裡的乾貨與茶葉香氣。',
      'en-US':
        'Life in Dadaocheng moves at a gentler cadence. Shop cats napping on cool terrazzo doorsteps remind every visitor to slow down and savor the aroma of roasted tea and dried herbs.',
    },
    leftVh: 121,
    topVh: 70,
    sceneImage: './art/story-sleeping-cat.webp',
    focusOrigin: '50% 50%',
    focusScale: 1,
  },
  {
    id: 'gaji-bag',
    collectNo: 'No.03',
    title: { 'zh-TW': '台灣經典「茄芷袋」', 'en-US': 'Iconic Taiwanese Gaji Bag' },
    era: '1960s – Today',
    summary: {
      'zh-TW': '紅藍綠條紋尼龍網袋，被譽為最台味的設計定番',
      'en-US': 'Red-blue-green woven mesh tote — Taiwan’s beloved everyday icon',
    },
    detail: {
      'zh-TW':
        '早期以藺草手工編織，後來改為輕盈耐重的紅藍綠三色尼龍漁網布。在大稻埕的竹器與老雜貨舖裡，茄芷袋從買菜袋華麗變身為旅人最愛收藏的台灣生活設計符號。',
      'en-US':
        'Originally woven from rush grass and later crafted in durable tri-color nylon mesh, the humble Gaji bag has become a beloved emblem of Taiwanese everyday craft along Dihua Street.',
    },
    leftVh: 132,
    topVh: 80,
    sceneImage: './art/shop-bamboo-gaji.webp',
    focusOrigin: '50% 28%',
    focusScale: 1.38,
  },
  {
    id: 'iron-window',
    collectNo: 'No.04',
    title: { 'zh-TW': '手工彎折復古鐵花窗', 'en-US': 'Hand-Bent Wrought-Iron Grille' },
    era: '1950s – 1970s',
    summary: {
      'zh-TW': '黑鐵師傅一錘一彎折出的老屋幾何窗景',
      'en-US': 'Poetic geometric ironwork forged by local Taiwanese artisans',
    },
    detail: {
      'zh-TW':
        '台灣戰後興起的鐵花窗文化，把防盜鐵柵轉化為海棠花、富士山、幾何波紋等溫柔圖案。透過這扇大稻埕窗花望出去，正好能看見淡水河畔緩緩流動的雲彩。',
      'en-US':
        'Mid-century Taiwanese blacksmiths turned security grilles into poetic motifs—begonia blossoms, waves, and geometric symmetry framing soft skies over the Tamsui River.',
    },
    leftVh: 245,
    topVh: 36,
    sceneImage: './art/story-iron-window.webp',
    focusOrigin: '50% 50%',
    focusScale: 1,
  },
  {
    id: 'majolica-tiles',
    collectNo: 'No.05',
    title: { 'zh-TW': '台灣老花磚（馬約利卡磚）', 'en-US': 'Taiwanese Majolica Floral Tiles' },
    era: '1915 – 1935',
    summary: {
      'zh-TW': '手工釉彩燒製的吉祥紋飾，是大戶老屋的彩色名片',
      'en-US': 'Hand-glazed relief tiles symbolizing blessing and prosperity',
    },
    detail: {
      'zh-TW':
        '日治時期傳入台灣的彩繪浮雕磁磚，以牡丹、石榴、水果與幾何花卉寓意富貴吉祥，常鑲嵌於大稻埕商行門面、茶桌與老屋玄關，歷經百年釉色依舊溫潤亮麗。',
      'en-US':
        'Hand-glazed relief tiles featuring peonies and botanical motifs adorned wealthy Dadaocheng merchant homes and tea rooms, preserving luminous pastel glazes a century later.',
    },
    leftVh: 556,
    topVh: 28,
    sceneImage: './art/story-majolica-tiles.webp',
    focusOrigin: '50% 50%',
    focusScale: 1,
  },
];

/** 8 筆精選老店與地景：每張均對應 100% 獨立不重複的專屬手繪插畫 */
export const HERITAGE_SHOPS: HeritageShopItem[] = [
  {
    id: 'charcoal-tea-warehouse',
    category: 'tea',
    name: { 'zh-TW': '百年老茶行・炭焙茶倉', 'en-US': 'Century-Old Charcoal Tea Warehouse' },
    foundedYear: '1883',
    address: { 'zh-TW': '重慶北路二段 / 貴德街周邊', 'en-US': 'Near Guide St. & Chongqing N. Rd.' },
    highlight: { 'zh-TW': '成排紅綠大茶桶與龍眼炭焙茶籠', 'en-US': 'Rows of vintage crimson drums & charcoal roasting baskets' },
    story: {
      'zh-TW':
        '推開木門便迎來溫潤焙火茶香，一排排超過半人高的紅綠大茶桶盛裝包種、烏龍與香片，老師傅至今仍以竹製焙籠慢火烘焙茶葉，保留大稻埕黃金年代的批發茶倉格局。',
      'en-US':
        'Step inside to rows of waist-high crimson and green tea drums storing Baozhong and roasted Oolong, where tea masters still slow-roast leaves over glowing charcoal baskets.',
    },
    sceneImage: './art/shop-tea-warehouse.webp',
  },
  {
    id: 'courtyard-tea-salon',
    category: 'tea',
    name: { 'zh-TW': '天井老屋午後茶席', 'en-US': 'Courtyard Shophouse Tea Salon' },
    foundedYear: '1920s 老宅新生',
    address: { 'zh-TW': '迪化街一段中段天井內進', 'en-US': 'Mid-section Dihua St. Courtyard' },
    highlight: { 'zh-TW': '東方美人茶佐手工綠豆糕與台灣老花磚', 'en-US': 'Oriental Beauty tea paired with mung bean cakes & antique tiles' },
    story: {
      'zh-TW':
        '穿過長條街屋的狹長廊道，中庭天井灑落自然天光，在老花磚與木窗旁細品一壺東方美人與綠豆糕，感受「三進兩天井」老建築獨有的從容呼吸。',
      'en-US':
        'Walk past the front arcade into a sunlit central courtyard where vintage floral tiles and timber shutters frame unhurried afternoon tea rituals.',
    },
    sceneImage: './art/showcase-tea-salon.webp',
  },
  {
    id: 'yongle-market',
    category: 'fabric',
    name: { 'zh-TW': '永樂布業商場與印花選物', 'en-US': 'Yongle Fabric Market & Print Studios' },
    foundedYear: '1908',
    address: { 'zh-TW': '迪化街一段 21 號', 'en-US': 'No. 21, Sec. 1, Dihua St.' },
    highlight: { 'zh-TW': '千種藍染與花布捲、三樓老師傅客製裁縫', 'en-US': 'Indigo & floral fabric bolts plus 3F bespoke tailors' },
    story: {
      'zh-TW':
        '台灣最具代表性的布料寶庫！二樓層層疊疊的印花棉布與藍染布捲任君挑選，挑好布料上三樓即可請裁縫師傅訂製提袋或洋裝，周邊巷弄更聚集眾多獨立台味印花品牌。',
      'en-US':
        'Taiwan’s textile wonderland: browse indigo shibori and floral prints on the second floor, then bring your bolts upstairs to veteran tailors for bespoke bags or garments.',
    },
    sceneImage: './art/showcase-yongle.webp',
  },
  {
    id: 'herbal-apothecary',
    category: 'herbal',
    name: { 'zh-TW': '百子櫃百年中藥舖', 'en-US': 'Heritage Apothecary & Botanicals' },
    foundedYear: '1890s',
    address: { 'zh-TW': '迪化街一段南北貨核心段', 'en-US': 'Heart of Sec. 1, Dihua St.' },
    highlight: { 'zh-TW': '百子藥櫃、古董桿秤與四季漢方養生茶', 'en-US': 'Apothecary drawers, brass scales & seasonal herbal blends' },
    story: {
      'zh-TW':
        '推開老藥行木門即可聞到當歸、老陳皮、紅棗與桂圓交織的溫柔藥香。今日老舖也推出親切好入手的四方牛皮紙養生茶包，讓百年漢方融入日常。',
      'en-US':
        'Filled with the gentle warmth of dried jujube, chrysanthemum, and aged peel, these century-old apothecaries now craft approachable kraft-wrapped herbal tea blends.',
    },
    sceneImage: './art/showcase-apothecary.webp',
  },
  {
    id: 'bamboo-gaji-craft',
    category: 'herbal',
    name: { 'zh-TW': '迪化街竹器與茄芷袋老舖', 'en-US': 'Bamboo Craft & Gaji Bag Shop' },
    foundedYear: '1930s',
    address: { 'zh-TW': '迪化街一段北段（近歸綏街）', 'en-US': 'Northern Dihua St. near Guisui St.' },
    highlight: { 'zh-TW': '手工竹蒸籠、竹篩與一整排紅藍綠茄芷袋', 'en-US': 'Handwoven bamboo steamers & iconic tri-color Gaji totes' },
    story: {
      'zh-TW':
        '北段街廓保有最濃厚的常民生活感，紅磚騎樓下高高掛起成排紅藍綠茄芷袋，店內堆滿老師傅手工編織的竹蒸籠、米篩與木桶，每一件都散發天然竹香。',
      'en-US':
        'Along the tranquil northern arcades, rows of tri-color Gaji mesh totes sway above stacked handcrafted bamboo steamers, woven trays, and cedar buckets.',
    },
    sceneImage: './art/shop-bamboo-gaji.webp',
  },
  {
    id: 'xiahai-temple',
    category: 'architecture',
    name: { 'zh-TW': '台北霞海城隍廟', 'en-US': 'Taipei Xiahai City God Temple' },
    foundedYear: '1859',
    address: { 'zh-TW': '迪化街一段 61 號', 'en-US': 'No. 61, Sec. 1, Dihua St.' },
    highlight: { 'zh-TW': '百年燕尾飛簷、月老紅線與免費平安茶', 'en-US': 'Swallowtail eaves, Yue Lao red threads & free blessing tea' },
    story: {
      'zh-TW':
        '佔地雖僅 46 坪卻香火鼎盛百年，庇佑大稻埕商旅與街坊。走過廟埕別忘了喝一杯志工免費奉上的溫熱平安茶，欣賞細緻的剪黏飛簷與紅燈籠光影。',
      'en-US':
        'Compact yet deeply revered since 1859, this intimate temple welcomes travelers with complimentary warm blessing tea beneath glowing red lanterns and ornate ceramic rooflines.',
    },
    sceneImage: './art/shop-xiahai-temple.webp',
  },
  {
    id: 'baroque-ten-houses',
    category: 'architecture',
    name: { 'zh-TW': '迪化街巴洛克紅磚街屋', 'en-US': 'Dihua St. Baroque Brick Shophouses' },
    foundedYear: '1912',
    address: { 'zh-TW': '迪化街一段 348–366 號（十連棟）', 'en-US': 'Nos. 348–366, Sec. 1, Dihua St.' },
    highlight: { 'zh-TW': '雕花山牆牌樓、木造排門與連續紅磚拱圈', 'en-US': 'Sculpted pediments, wooden lattice doors & continuous brick arches' },
    story: {
      'zh-TW':
        '1910 年代大稻埕富商雲集，將歐陸巴洛克山牆雕飾與閩南紅磚拱門完美融合。十連棟連貫的騎樓與一樓開放空間，完整見證五大家族商行的百年繁華。',
      'en-US':
        'Wealthy 1910s merchant families fused Baroque floral reliefs with Taiwanese red-brick arches, creating Taipei’s most iconic continuous historic streetscape.',
    },
    sceneImage: './art/showcase-dihua-entrance.webp',
  },
  {
    id: 'pier-five-wharf',
    category: 'architecture',
    name: { 'zh-TW': '大稻埕碼頭・五號水門', 'en-US': 'Dadaocheng Wharf · Gate 5' },
    foundedYear: '1850s 淡水河口港',
    address: { 'zh-TW': '民生西路底五號水門', 'en-US': 'Gate 5, end of Minsheng W. Rd.' },
    highlight: { 'zh-TW': '淡水河黃金夕陽、古帆船意象與微風河岸', 'en-US': 'Golden Tamsui River sunsets & breezy riverside stroll' },
    story: {
      'zh-TW':
        '大稻埕繁華的起點！十九世紀台灣茶葉與樟腦由此乘帆船航向世界，如今則是旅人結束迪化街散步後，迎接橘金色淡水河落日的浪漫終點。',
      'en-US':
        'Where Dadaocheng’s global story began—once a bustling 19th-century tea port, now Taipei’s most poetic sunset promenade along the Tamsui River.',
    },
    sceneImage: './art/showcase-pier5.webp',
  },
];

/** 互動手繪散步地圖上的 7 座可點擊建築物地標（精準校準於 map-dadaocheng.webp） */
export const MAP_LANDMARKS: [MapBuildingLandmark, ...MapBuildingLandmark[]] = [
  {
    id: 'map-beimen',
    order: '01',
    name: { 'zh-TW': '北門（承恩門）起點', 'en-US': 'Beimen (North Gate)' },
    era: '1884 清代台北府城',
    categoryTag: { 'zh-TW': '歷史起點', 'en-US': 'Start Gate' },
    walkMinutes: { 'zh-TW': '捷運北門站 3 號出口步行 3 分鐘', 'en-US': '3 min from MRT Beimen Exit 3' },
    summary: { 'zh-TW': '唯一完整保留清代原貌的台北府城紅磚城門', 'en-US': 'Taipei’s only Qing-dynasty city gate preserved in original form' },
    story: {
      'zh-TW':
        '承恩門建於 1884 年，是昔日進出台北城與大稻埕商港的咽喉。厚實紅磚城牆搭配閩南燕尾屋脊，從這裡穿過塔城街往北走，便正式踏入大稻埕的百年時光隧道。',
      'en-US':
        'Built in 1884 as the gateway linking old Taipei City to Dadaocheng’s river port. Walk north from this sturdy red-brick landmark straight into Dihua Street.',
    },
    tip: { 'zh-TW': '建議下午 14:30 從北門開走，一路順遊至碼頭剛好接上夕陽。', 'en-US': 'Start around 14:30 to arrive at the Wharf right at golden hour.' },
    image: './art/showcase-dihua-entrance.webp',
    xPercent: 84,
    yPercent: 78,
    stickerImage: './art/sticker-map-beimen.webp',
    boxLeftPct: 74.777,
    boxTopPct: 64.947,
    boxWidthPct: 21.949,
    boxHeightPct: 29.63,
    streetScrollRatio: 0,
  },
  {
    id: 'map-yongle',
    order: '02',
    name: { 'zh-TW': '永樂布業商場', 'en-US': 'Yongle Fabric Market' },
    era: '1908 / 1924',
    categoryTag: { 'zh-TW': '布市風華', 'en-US': 'Textiles' },
    walkMinutes: { 'zh-TW': '由北門步行約 7 分鐘 · 建議停留 35 分鐘', 'en-US': '7 min walk · Stay ~35 min' },
    summary: { 'zh-TW': '全台最大傳統布匹集散地與老師傅訂製裁縫樓層', 'en-US': 'Taiwan’s premier fabric bazaar with bespoke tailors upstairs' },
    story: {
      'zh-TW':
        '二樓滿滿數百間布行販售藍染、花布、棉麻與蕾絲，三樓則是手藝精湛的裁縫阿姨與師傅。挑一塊喜歡的台灣印花布，馬上就能訂做獨一無二的伴手小提袋！',
      'en-US':
        'Explore hundreds of stalls overflowing with indigo prints, floral cottons, and linens on 2F, then visit 3F seamstresses for custom-sewn keepsake pouches.',
    },
    tip: { 'zh-TW': '多數布行 17:30–18:00 打烊，建議安排在前半段行程。', 'en-US': 'Most fabric stalls close around 17:30—visit earlier in your stroll.' },
    image: './art/showcase-yongle.webp',
    xPercent: 56,
    yPercent: 70,
    stickerImage: './art/sticker-map-yongle.webp',
    boxLeftPct: 46.875,
    boxTopPct: 58.995,
    boxWidthPct: 20.61,
    boxHeightPct: 26.323,
    streetScrollRatio: 0.51,
    linkedStationId: 'poster',
  },
  {
    id: 'map-xiahai',
    order: '03',
    name: { 'zh-TW': '台北霞海城隍廟', 'en-US': 'Xiahai City God Temple' },
    era: '1859',
    categoryTag: { 'zh-TW': '百年信仰', 'en-US': 'Temple' },
    walkMinutes: { 'zh-TW': '永樂市場旁步行 2 分鐘 · 建議停留 20 分鐘', 'en-US': '2 min walk · Stay ~20 min' },
    summary: { 'zh-TW': '香火鼎盛百年、以月老紅線與免費平安茶聞名海內外', 'en-US': 'Beloved 1859 temple famed for Yue Lao and warm blessing tea' },
    story: {
      'zh-TW':
        '座落於迪化街心臟地帶，廟內供奉城隍爺、城隍夫人與月下老人。細看飛簷上的傳統剪黏與成排紅燈籠，別忘了在廟前小桌倒一杯紅棗枸杞熬煮的平安茶暖暖身。',
      'en-US':
        'Nestled in the heart of Dihua Street, this cherished 19th-century sanctuary greets every visitor with glowing lanterns and complimentary jujube-goji blessing tea.',
    },
    tip: { 'zh-TW': '廟旁有親切的多語參拜導覽志工，新手也能輕鬆體驗傳統文化。', 'en-US': 'Friendly multilingual volunteers are happy to explain temple customs.' },
    image: './art/shop-xiahai-temple.webp',
    xPercent: 78,
    yPercent: 49,
    stickerImage: './art/sticker-map-xiahai.webp',
    boxLeftPct: 66.89,
    boxTopPct: 36.772,
    boxWidthPct: 25.0,
    boxHeightPct: 25.661,
    streetScrollRatio: 0.92,
    linkedStationId: 'lantern',
  },
  {
    id: 'map-herbal',
    order: '04',
    name: { 'zh-TW': '百年中藥與南北貨街', 'en-US': 'Herbal Apothecary Row' },
    era: '1850s – Present',
    categoryTag: { 'zh-TW': '漢方藥香', 'en-US': 'Botanicals' },
    walkMinutes: { 'zh-TW': '步行 4 分鐘 · 建議停留 30 分鐘', 'en-US': '4 min walk · Stay ~30 min' },
    summary: { 'zh-TW': '百子藥櫃、竹簍香菇紅棗與手包牛皮紙養生茶', 'en-US': 'Wooden apothecary chests, dried mushrooms & kraft herbal packs' },
    story: {
      'zh-TW':
        '迪化街最具代表性的風景！一桶桶散裝乾香菇、烏魚子、紅棗與花草茶在騎樓排開，走進百年中藥行更能近距離欣賞滿滿一牆的木造百子櫃與古董桿秤。',
      'en-US':
        'Baskets of sun-dried shiitake, red dates, and botanicals line the shaded arcades, while century-old pharmacies preserve wooden drawer walls and brass scales.',
    },
    tip: { 'zh-TW': '許多老藥行都有販售單包「四季漢方茶」，適合帶回家泡。', 'en-US': 'Pick up a single-serve kraft wellness tea blend as a light souvenir.' },
    image: './art/showcase-apothecary.webp',
    xPercent: 52,
    yPercent: 45,
    stickerImage: './art/sticker-map-herbal.webp',
    boxLeftPct: 41.592,
    boxTopPct: 34.259,
    boxWidthPct: 20.089,
    boxHeightPct: 24.603,
    streetScrollRatio: 0.27,
    linkedStationId: 'herbal',
  },
  {
    id: 'map-tea',
    order: '05',
    name: { 'zh-TW': '百年炭焙老茶行', 'en-US': 'Century-Old Tea House' },
    era: '1869 Formosa Tea',
    categoryTag: { 'zh-TW': '百年茶金', 'en-US': 'Tea Trade' },
    walkMinutes: { 'zh-TW': '步行 5 分鐘 · 建議停留 45 分鐘', 'en-US': '5 min walk · Stay ~45 min' },
    summary: { 'zh-TW': '見證台灣烏龍與文山包種茶名揚世界的茶金老宅', 'en-US': 'Historic tea merchants who sent Formosa Oolong around the globe' },
    story: {
      'zh-TW':
        '十九世紀大稻埕曾有超過兩百家製茶廠與茶行。如今除了可走進擺滿紅綠大茶桶的批發老茶倉，也能在三進天井老屋裡坐下來，配著手工綠豆糕慢喝一壺文山包種。',
      'en-US':
        'Once home to over 200 tea workshops, Dadaocheng still invites you to inspect crimson tea drums or linger in a quiet courtyard over Baozhong tea and mung bean cakes.',
    },
    tip: { 'zh-TW': '逛累了最適合在這裡歇腳品茶，享受大稻埕最溫柔的午後節奏。', 'en-US': 'The ideal mid-afternoon rest stop to savor roasted oolong.' },
    image: './art/shop-tea-warehouse.webp',
    xPercent: 71,
    yPercent: 25,
    stickerImage: './art/sticker-map-tea.webp',
    boxLeftPct: 62.798,
    boxTopPct: 12.566,
    boxWidthPct: 19.568,
    boxHeightPct: 27.116,
    streetScrollRatio: 0.72,
    linkedStationId: 'tea',
  },
  {
    id: 'map-ten-houses',
    order: '06',
    name: { 'zh-TW': '十連棟紅磚洋樓與竹器老街', 'en-US': 'Ten-House Arcade & Bamboo Row' },
    era: '1912',
    categoryTag: { 'zh-TW': '洋樓工藝', 'en-US': 'Architecture' },
    walkMinutes: { 'zh-TW': '往北步行 6 分鐘 · 建議停留 25 分鐘', 'en-US': '6 min north · Stay ~25 min' },
    summary: { 'zh-TW': '迪化街北段最優雅的連棟紅磚拱門與手工竹器茄芷袋老店', 'en-US': 'Graceful linked red-brick arches and traditional bamboo craft makers' },
    story: {
      'zh-TW':
        '遠離南段人潮，迪化街北段格外安靜迷人。成排連續巴洛克山牆紅磚洋樓見證五大家族商行歷史，轉角更有掛滿紅藍綠茄芷袋與竹蒸籠的百年工藝舖。',
      'en-US':
        'Quieter than the southern stretch, northern Dihua Street pairs linked 1912 merchant arches with old-school craft shops selling bamboo steamers and woven Gaji bags.',
    },
    tip: { 'zh-TW': '抬頭看二樓山牆上的家族徽章與泥塑花紋，每一棟都不同！', 'en-US': 'Look up at the second-floor pediments—every family emblem is unique.' },
    image: './art/shop-bamboo-gaji.webp',
    xPercent: 46,
    yPercent: 22,
    stickerImage: './art/sticker-map-ten-houses.webp',
    boxLeftPct: 31.473,
    boxTopPct: 8.333,
    boxWidthPct: 27.53,
    boxHeightPct: 29.894,
    streetScrollRatio: 0.08,
  },
  {
    id: 'map-pier5',
    order: '07',
    name: { 'zh-TW': '大稻埕碼頭（五號水門）', 'en-US': 'Dadaocheng Wharf (Gate 5)' },
    era: '1850s 淡水河口港',
    categoryTag: { 'zh-TW': '夕陽終點', 'en-US': 'Sunset Pier' },
    walkMinutes: { 'zh-TW': '沿民生西路往西步行 6 分鐘', 'en-US': '6 min west to Gate 5' },
    summary: { 'zh-TW': '昔日商船雲集的淡水河口，今日台北最浪漫的黃金落日水岸', 'en-US': 'Historic river harbor turned Taipei’s most poetic sunset waterfront' },
    story: {
      'zh-TW':
        '從老街穿過五號水門拱門，眼前豁然開朗的是寬闊的淡水河面。17:15 左右金橘色夕陽灑滿河面，吹著微涼河風看著緩緩滑過的小船，為大稻埕一日慢走畫下完美句點。',
      'en-US':
        'Step through Gate 5 onto the open Tamsui Riverfront. Around 17:15, amber sunlight ripples across the water—the ultimate finale to your Dadaocheng walk.',
    },
    tip: { 'zh-TW': '看完夕陽可順道在碼頭貨櫃市集吃點小點心，欣賞夜間燈火。', 'en-US': 'Stay slightly past sunset as the riverside container stalls light up.' },
    image: './art/showcase-pier5.webp',
    xPercent: 24,
    yPercent: 55,
    stickerImage: './art/sticker-map-pier5.webp',
    boxLeftPct: 20.238,
    boxTopPct: 44.974,
    boxWidthPct: 11.942,
    boxHeightPct: 23.743,
    streetScrollRatio: 0.99,
  },
];
