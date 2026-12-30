import type { HerbIngredient, PosterPiece, StationMeta, TeaVariety } from './types';

export const STATIONS: StationMeta[] = [
  {
    id: 'herbal',
    orderNumber: '01.',
    checklistTitle: {
      'zh-TW': '抓一帖平安茶',
      'en-US': 'Pack a Wellness Herbal Tea',
    },
    tagLabel: {
      'zh-TW': '打開百子櫃，抓一帖平安茶',
      'en-US': 'Open apothecary drawers',
    },
    promptHint: {
      'zh-TW': '挑選 3 味漢方藥材，親手包成一帖迪化街牛皮紙平安茶。',
      'en-US': 'Pick 3 dried botanicals and wrap them in kraft paper.',
    },
    iconPath: './art/icon-herbal.webp',
    sceneImage: './art/scene-02.webp',
    scrollTargetRatio: 0.27,
    tagLeftVh: 268,
    tagTopVh: 21,
    tagTiltDeg: -2,
    arrowDirection: 'down-right',
    storyTitle: {
      'zh-TW': '迪化街百年中藥與南北貨聚落',
      'en-US': 'Dihua Street’s Century-Old Apothecary Row',
    },
    storyEra: '1850s – Present',
    storyBody: {
      'zh-TW':
        '清代淡水河開港後，中藥材、乾香菇、紅棗與南北乾貨從大稻埕碼頭上岸集散。老藥行裡的百子櫃依藥性分類排列，藥師用精準的木桿秤抓藥，再以四方牛皮紙俐落折包繫上麻繩，是台北人最熟悉的溫暖日常。',
      'en-US':
        'Since the Tamsui River port opened in the 1850s, dried mushrooms, red dates, and medicinal herbs flowed directly onto Dihua Street. Pharmacists weighed botanicals on brass balance scales and folded them neatly into square kraft packets tied with twine.',
    },
    stampLabel: {
      'zh-TW': '平安藥帖',
      'en-US': 'HERBAL SEAL',
    },
  },
  {
    id: 'poster',
    orderNumber: '02.',
    checklistTitle: {
      'zh-TW': '拼好永樂海報',
      'en-US': 'Restore the Yongle Poster',
    },
    tagLabel: {
      'zh-TW': '幫布行拼完永樂紀念海報',
      'en-US': 'Piece together Yongle poster',
    },
    promptHint: {
      'zh-TW': '把撕碎的 1924 永樂座戲院與布花海報碎片一一貼回軟木牆。',
      'en-US': 'Piece the torn 1924 Yongle Theater poster back onto the corkboard.',
    },
    iconPath: './art/icon-poster.webp',
    sceneImage: './art/scene-03.webp',
    scrollTargetRatio: 0.51,
    tagLeftVh: 472,
    tagTopVh: 22,
    tagTiltDeg: 1.8,
    arrowDirection: 'left',
    storyTitle: {
      'zh-TW': '永樂布業商場與 1924 永樂座戲院',
      'en-US': 'Yongle Fabric Market & 1924 Yongle Theater',
    },
    storyEra: '1924',
    storyBody: {
      'zh-TW':
        '日治時期大稻埕成為全台最大布匹批發中心，上百間布行雲集於永樂市場，二樓滿滿印花棉布、藍染與絲綢，三樓則是老師傅代工裁縫的魔法空間。一旁的「永樂座」更是 1920 年代台灣文化協會與新劇發聲的藝文殿堂。',
      'en-US':
        'During the 1920s, Yongle Market became Taiwan’s textile hub with hundreds of fabric merchants and bespoke tailors upstairs. Right beside it stood the grand Yongle Theater, a vibrant stage for Taiwanese opera, cinema, and cultural lectures.',
    },
    stampLabel: {
      'zh-TW': '永樂印花',
      'en-US': 'YONGLE PRINT',
    },
  },
  {
    id: 'tea',
    orderNumber: '03.',
    checklistTitle: {
      'zh-TW': '沏一壺包種茶',
      'en-US': 'Brew a Pot of Baozhong Tea',
    },
    tagLabel: {
      'zh-TW': '選一款茶葉，沏一壺大稻埕好茶',
      'en-US': 'Steep a pot of Formosa tea',
    },
    promptHint: {
      'zh-TW': '從百年茶行的三款復古茶罐中挑一款心儀茶香，為自己沖泡一杯午後熱茶。',
      'en-US': 'Choose from three classic Taiwanese tea tins and steep an afternoon cup.',
    },
    iconPath: './art/icon-tea.webp',
    sceneImage: './art/scene-04.webp',
    scrollTargetRatio: 0.72,
    tagLeftVh: 626,
    tagTopVh: 23,
    tagTiltDeg: -1.4,
    arrowDirection: 'down-left',
    storyTitle: {
      'zh-TW': '1869 Formosa Tea：從大稻埕香飄世界',
      'en-US': '1869 Formosa Tea: From Taipei to the World',
    },
    storyEra: '1869',
    storyBody: {
      'zh-TW':
        '1869 年英商陶德與買辦李春生將精製台灣烏龍茶以「Formosa Tea」之名自大稻埕外銷紐約，掀起茶金黃金時代。全盛時期大稻埕聚集超過兩百家茶行，空氣中飄散著炭焙烏龍與花茶的溫潤清香。',
      'en-US':
        'In 1869, merchant John Dodd and Li Chunsheng shipped Taiwanese Oolong under the label "Formosa Tea" from Dadaocheng to New York. At its peak, over 200 tea houses roasted oolong and scented baozhong along these arcades.',
    },
    stampLabel: {
      'zh-TW': '百年茶香',
      'en-US': 'FORMOSA TEA',
    },
  },
  {
    id: 'lantern',
    orderNumber: '04.',
    checklistTitle: {
      'zh-TW': '求一支霞海靈籤',
      'en-US': 'Draw a Xiahai Fortune',
    },
    tagLabel: {
      'zh-TW': '到霞海城隍廟搖筒求支靈籤',
      'en-US': 'Shake for a Xiahai temple fortune',
    },
    promptHint: {
      'zh-TW': '在台北霞海城隍廟案桌前搖晃竹籤筒，親手抽出一支專屬大稻埕的復古直排靈籤。',
      'en-US': 'Shake the carved bamboo cylinder at Xiahai Temple and draw a vintage fortune slip.',
    },
    iconPath: './art/icon-fortune.webp',
    sceneImage: './art/shop-xiahai-temple.webp',
    scrollTargetRatio: 0.92,
    tagLeftVh: 700,
    tagTopVh: 21,
    tagTiltDeg: 1.2,
    arrowDirection: 'down-left',
    storyTitle: {
      'zh-TW': '台北霞海城隍廟與大稻埕信仰生活',
      'en-US': 'Xiahai City God Temple & Heritage Blessings',
    },
    storyEra: '1859',
    storyBody: {
      'zh-TW':
        '座落迪化街一段的台北霞海城隍廟建於 1859 年，雖僅 46 坪卻香火鼎盛、庇佑商賈與旅人百年。走進廟埕搖起竹籤筒求支平安籤，再向月下老人祈願良緣與好人緣，傍晚老街燈火亮起時更顯溫柔動人。',
      'en-US':
        'Built in 1859 along Dihua Street, the intimate Xiahai City God Temple has watched over merchants and travelers for generations—famed for bamboo fortune-stick rituals and Yue Lao’s red threads of good fortune.',
    },
    stampLabel: {
      'zh-TW': '霞海靈籤',
      'en-US': 'XIAHAI SLIP',
    },
  },
];

export const HERB_INGREDIENTS: HerbIngredient[] = [
  {
    id: 'jujube',
    name: { 'zh-TW': '紅棗', 'en-US': 'Red Dates' },
    benefit: { 'zh-TW': '溫潤回甘', 'en-US': 'Warm & Sweet' },
    color: '#B85D43',
  },
  {
    id: 'chrysanthemum',
    name: { 'zh-TW': '杭菊', 'en-US': 'Chrysanthemum' },
    benefit: { 'zh-TW': '清香明目', 'en-US': 'Floral & Bright' },
    color: '#D4A24C',
  },
  {
    id: 'goji',
    name: { 'zh-TW': '枸杞', 'en-US': 'Goji Berry' },
    benefit: { 'zh-TW': '補氣養神', 'en-US': 'Gentle Vitality' },
    color: '#C75842',
  },
  {
    id: 'tangerine',
    name: { 'zh-TW': '老陳皮', 'en-US': 'Aged Peel' },
    benefit: { 'zh-TW': '理氣舒心', 'en-US': 'Citrus Calm' },
    color: '#9C6638',
  },
  {
    id: 'longan',
    name: { 'zh-TW': '柴焙桂圓', 'en-US': 'Smoked Longan' },
    benefit: { 'zh-TW': '暖胃安神', 'en-US': 'Cozy & Mellow' },
    color: '#734A2B',
  },
  {
    id: 'licorice',
    name: { 'zh-TW': '生甘草', 'en-US': 'Licorice Root' },
    benefit: { 'zh-TW': '調和百味', 'en-US': 'Natural Balance' },
    color: '#A58B52',
  },
];

export const POSTER_PIECES: PosterPiece[] = [
  {
    id: 'top-title',
    title: { 'zh-TW': '永樂座戲院題字', 'en-US': '1924 Yongle Header' },
    subtitle: { 'zh-TW': '大正十三年落成', 'en-US': 'Est. 1924 Taipei' },
    accentColor: '#D4A24C',
    slotIndex: 0,
  },
  {
    id: 'indigo-swatch',
    title: { 'zh-TW': '大稻埕藍染布花', 'en-US': 'Indigo Textile Print' },
    subtitle: { 'zh-TW': '永樂布市手染紋樣', 'en-US': 'Hand-dyed Swatch' },
    accentColor: '#4E83A8',
    slotIndex: 1,
  },
  {
    id: 'red-curtain',
    title: { 'zh-TW': '紅磚舞台幕布', 'en-US': 'Velvet Stage Drape' },
    subtitle: { 'zh-TW': '新劇與歌仔戲盛會', 'en-US': 'Taiwanese Opera' },
    accentColor: '#B85D43',
    slotIndex: 2,
  },
  {
    id: 'tea-emblem',
    title: { 'zh-TW': 'Formosa 茶金印記', 'en-US': 'Formosa Tea Emblem' },
    subtitle: { 'zh-TW': '大稻埕文化博覽會', 'en-US': 'Cultural Exposition' },
    accentColor: '#3D6E52',
    slotIndex: 3,
  },
];

export const TEA_VARIETIES: [TeaVariety, ...TeaVariety[]] = [
  {
    id: 'baozhong',
    name: { 'zh-TW': '文山包種茶', 'en-US': 'Wenshan Baozhong' },
    shortLabel: '包種',
    tinColor: '#B85D43',
    liquorColor: '#D9B65B',
    aromaNotes: {
      'zh-TW': '清揚蘭花香・蜜綠金黃茶湯・甘醇輕盈',
      'en-US': 'Orchid floral aroma · Golden-jade liquor · Crisp finish',
    },
    historySnippet: {
      'zh-TW': '昔日茶商以兩張四方毛邊紙內外包覆茶葉並蓋上茶行印章，「包種」美名由此而來。',
      'en-US': 'Named after the traditional method of wrapping roasted tea leaves in double square cotton paper stamped by the merchant.',
    },
  },
  {
    id: 'oolong',
    name: { 'zh-TW': '炭焙凍頂烏龍', 'en-US': 'Charcoal Roasted Oolong' },
    shortLabel: '烏龍',
    tinColor: '#3D6E52',
    liquorColor: '#C88E3B',
    aromaNotes: {
      'zh-TW': '熟果焙火香・琥珀茶色・厚實回甘',
      'en-US': 'Toasted nut & ripe fruit · Amber hue · Deep roasted sweetness',
    },
    historySnippet: {
      'zh-TW': '大稻埕老茶行講究慢火龍眼炭焙，將茶湯焙出沉穩圓潤的老台北韻味。',
      'en-US': 'Slowly roasted over longan charcoal inside century-old Dadaocheng tea workshops for a velvety, mellow body.',
    },
  },
  {
    id: 'oriental-beauty',
    name: { 'zh-TW': '東方美人茶', 'en-US': 'Oriental Beauty' },
    shortLabel: '美人',
    tinColor: '#4E83A8',
    liquorColor: '#C26C3A',
    aromaNotes: {
      'zh-TW': '天然熟果蜜香・澄紅透亮・絲滑優雅',
      'en-US': 'Natural honey & muscatel · Luminous copper · Silky elegance',
    },
    historySnippet: {
      'zh-TW': '經小綠葉蟬輕咬孕育出的蜜香白毫烏龍，是十九世紀風靡歐洲王室的「Formosa Oolong」。',
      'en-US': 'Naturally honey-scented after summer leafhoppers kiss the buds—celebrated across Victorian Europe as Formosa Oolong.',
    },
  },
];
