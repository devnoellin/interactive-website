export interface XiahaiFortuneSlip {
  id: string;
  stickNumber: string;
  zhNumberTitle: string;
  enNumberTitle: string;
  grade: {
    'zh-TW': string;
    'en-US': string;
  };
  theme: {
    'zh-TW': string;
    'en-US': string;
  };
  poemLinesZh: [string, string, string, string];
  poemEn: string;
  guidance: {
    'zh-TW': string;
    'en-US': string;
  };
  aspects: {
    love: { 'zh-TW': string; 'en-US': string };
    peace: { 'zh-TW': string; 'en-US': string };
    career: { 'zh-TW': string; 'en-US': string };
    wealth: { 'zh-TW': string; 'en-US': string };
  };
}

export const XIAHAI_FORTUNE_SLIPS: [XiahaiFortuneSlip, ...XiahaiFortuneSlip[]] = [
  {
    id: 'fortune-16',
    stickNumber: '拾陸',
    zhNumberTitle: '第十六籤',
    enNumberTitle: 'FORTUNE NO. 16',
    grade: { 'zh-TW': '上上籤', 'en-US': 'Supreme Blessing' },
    theme: { 'zh-TW': '紅線良緣', 'en-US': 'Fated Encounter' },
    poemLinesZh: [
      '紅磚古道遇春風',
      '一縷朱絲繫有緣',
      '淡水平波明月照',
      '相逢正是好時年',
    ],
    poemEn: 'Spring breezes stir the brick arcade; a crimson thread binds kindred hearts beneath the gentle Tamsui moon.',
    guidance: {
      'zh-TW': '月老紅線已悄然牽起，誠心待人、自在前行，好緣分與貴人皆在不遠處。',
      'en-US': 'Yue Lao’s red thread is quietly woven—walk with warmth and openness, and meaningful encounters will arrive.',
    },
    aspects: {
      love: { 'zh-TW': '良緣將近・心意相通', 'en-US': 'Warm bond blooms' },
      peace: { 'zh-TW': '出入平安・喜事隨身', 'en-US': 'Serene & protected' },
      career: { 'zh-TW': '貴人提攜・合作順心', 'en-US': 'Helpful allies near' },
      wealth: { 'zh-TW': '細水長流・漸入佳境', 'en-US': 'Steady prosperity' },
    },
  },
  {
    id: 'fortune-28',
    stickNumber: '貳捌',
    zhNumberTitle: '第二十八籤',
    enNumberTitle: 'FORTUNE NO. 28',
    grade: { 'zh-TW': '上吉籤', 'en-US': 'Great Fortune' },
    theme: { 'zh-TW': '茶香福運', 'en-US': 'Aroma of Good Luck' },
    poemLinesZh: [
      '慢火炭焙百年香',
      '幾度沉潛韻更長',
      '待得東風開水門',
      '滿船明月載歸航',
    ],
    poemEn: 'Slow charcoal roasting deepens a century-old tea; when the tide opens Gate 5, boats return brimming with moonlight.',
    guidance: {
      'zh-TW': '你默默累積的功夫正要綻放香氣，不必焦急，順著自己的節奏便能迎來豐收。',
      'en-US': 'Quiet effort is maturing like roasted oolong—trust your cadence and a rich harvest will follow.',
    },
    aspects: {
      love: { 'zh-TW': '溫潤長久・知心相伴', 'en-US': 'Gentle lasting care' },
      peace: { 'zh-TW': '身心舒泰・四季無憂', 'en-US': 'Calm & balanced' },
      career: { 'zh-TW': '厚積薄發・名聲漸揚', 'en-US': 'Craft rewarded' },
      wealth: { 'zh-TW': '正財豐盈・守成得利', 'en-US': 'Abundant return' },
    },
  },
  {
    id: 'fortune-33',
    stickNumber: '參參',
    zhNumberTitle: '第三十三籤',
    enNumberTitle: 'FORTUNE NO. 33',
    grade: { 'zh-TW': '上上籤', 'en-US': 'Supreme Blessing' },
    theme: { 'zh-TW': '四季平安', 'en-US': 'Peaceful Seasons' },
    poemLinesZh: [
      '行路有風歸有燈',
      '霞海煙火護前程',
      '千帆過盡江天闊',
      '歲歲花開事事成',
    ],
    poemEn: 'Breezes guide your walk and lanterns light your return; under Xiahai’s watch, wide skies bring blossoms every season.',
    guidance: {
      'zh-TW': '心安之處即是吉地，放寬胸懷看待眼前變化，一切終將水到渠成、事事順遂。',
      'en-US': 'Where the heart rests easy, fortune gathers—embrace unfolding turns with ease and clarity.',
    },
    aspects: {
      love: { 'zh-TW': '細膩相知・溫柔圓滿', 'en-US': 'Harmonious bond' },
      peace: { 'zh-TW': '諸事大安・無病無災', 'en-US': 'Blessed tranquility' },
      career: { 'zh-TW': '步步穩健・如魚得水', 'en-US': 'Smooth progress' },
      wealth: { 'zh-TW': '衣食無虞・小有驚喜', 'en-US': 'Pleasant windfall' },
    },
  },
  {
    id: 'fortune-49',
    stickNumber: '肆玖',
    zhNumberTitle: '第四十九籤',
    enNumberTitle: 'FORTUNE NO. 49',
    grade: { 'zh-TW': '上吉籤', 'en-US': 'Great Fortune' },
    theme: { 'zh-TW': '永樂錦程', 'en-US': 'Bright Horizon' },
    poemLinesZh: [
      '永樂花布織錦繡',
      '巧手裁出好年華',
      '莫道雲深路尚遠',
      '轉角紅燈照人家',
    ],
    poemEn: 'Fine Yongle textiles weave bright chapters; even past misty corners, warm red lanterns illuminate the path ahead.',
    guidance: {
      'zh-TW': '創意與新計畫正值好時機，大膽動手去織出你想走的風景，轉角便有好消息。',
      'en-US': 'Creative plans are favored now—stitch your vision boldly, and bright news awaits just around the corner.',
    },
    aspects: {
      love: { 'zh-TW': '不期而遇・笑語盈盈', 'en-US': 'Joyful surprise' },
      peace: { 'zh-TW': '神明庇佑・吉星高照', 'en-US': 'Guided & bright' },
      career: { 'zh-TW': '靈感泉湧・大展長才', 'en-US': 'Creative peak' },
      wealth: { 'zh-TW': '財源廣進・利於合作', 'en-US': 'Fruitful venture' },
    },
  },
];
