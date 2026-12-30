import type { StationId } from './types';

export interface StreetStickerProp {
  id: string;
  image?: string;
  leftVh: number;
  topVh: number;
  widthVh: number;
  heightVh: number;
  hoverAnim: 'wiggle' | 'hop' | 'sway' | 'bloom';
  hoverStyle?: 'sticker' | 'halo' | 'architectural';
  shouldHideTooltip?: boolean;
  tooltip: {
    'zh-TW': string;
    'en-US': string;
  };
  tooltipPlacement?: 'top' | 'bottom';
  action:
    | { kind: 'station'; stationId: StationId }
    | { kind: 'easter-egg'; eggId: string }
    | { kind: 'cat' }
    | { kind: 'postcard' }
    | { kind: 'micro-note' };
}

/**
 * 橫向長卷上 13 個已通過人工視覺檢查的 100% 乾淨去背白邊貼紙小物件
 * 滑鼠移上即觸發貼紙白框浮起＋專屬微動畫（wiggle / hop / sway）＋手寫氣泡與點擊互動
 */
export const STREET_HOVER_PROPS: StreetStickerProp[] = [
  {
    id: 'prop-s1-ferns',
    image: './art/fg-s1-ferns.webp',
    leftVh: 59.788,
    topVh: 58.73,
    widthVh: 25.794,
    heightVh: 25.529,
    hoverAnim: 'sway',
    hoverStyle: 'halo',
    shouldHideTooltip: true,
    tooltip: { 'zh-TW': '騎樓下的綠意蕨類盆栽', 'en-US': 'Lush arcade ferns' },
    tooltipPlacement: 'top',
    action: { kind: 'micro-note' },
  },
  {
    id: 'prop-s1-gaji',
    image: './art/fg-s1-gaji.webp',
    leftVh: 127.91,
    topVh: 73.016,
    widthVh: 13.624,
    heightVh: 14.947,
    hoverAnim: 'bloom',
    tooltip: { 'zh-TW': '台灣經典茄芷袋・點我看故事', 'en-US': 'Iconic Taiwanese Gaji Bag' },
    tooltipPlacement: 'top',
    action: { kind: 'easter-egg', eggId: 'gaji-bag' },
  },
  {
    id: 'prop-s1-pediment',
    leftVh: 76.72,
    topVh: -0.132,
    widthVh: 76.323,
    heightVh: 23.942,
    hoverAnim: 'bloom',
    hoverStyle: 'architectural',
    tooltip: { 'zh-TW': '點我看巴洛克山牆故事', 'en-US': 'Baroque brick pediment' },
    tooltipPlacement: 'bottom',
    action: { kind: 'easter-egg', eggId: 'baroque-pediment' },
  },
  {
    id: 'prop-s2-window',
    image: './art/fg-s2-window.webp',
    leftVh: 230.026,
    topVh: 18.915,
    widthVh: 34.656,
    heightVh: 40.608,
    hoverAnim: 'bloom',
    hoverStyle: 'halo',
    tooltip: { 'zh-TW': '點我看手工鐵花窗故事', 'en-US': 'Hand-bent iron window' },
    tooltipPlacement: 'top',
    action: { kind: 'easter-egg', eggId: 'iron-window' },
  },
  {
    id: 'prop-s3-fabric-rack',
    image: './art/fg-s3-fabric-rack.webp',
    leftVh: 382.407,
    topVh: 48.148,
    widthVh: 29.233,
    heightVh: 40.873,
    hoverAnim: 'wiggle',
    tooltip: { 'zh-TW': '永樂花布捲・點我拼海報', 'en-US': 'Yongle fabric rolls' },
    tooltipPlacement: 'top',
    action: { kind: 'station', stationId: 'poster' },
  },
  {
    id: 'prop-s4-tiles',
    image: './art/fg-s4-tiles.webp',
    leftVh: 542.725,
    topVh: 22.487,
    widthVh: 37.963,
    heightVh: 18.783,
    hoverAnim: 'hop',
    tooltip: { 'zh-TW': '點我看台灣老花磚故事', 'en-US': 'Antique Taiwanese majolica tiles' },
    tooltipPlacement: 'top',
    action: { kind: 'easter-egg', eggId: 'majolica-tiles' },
  },
  {
    id: 'prop-s4-banner',
    image: './art/fg-s4-banner.webp',
    leftVh: 588.228,
    topVh: 25.794,
    widthVh: 24.868,
    heightVh: 26.19,
    hoverAnim: 'sway',
    tooltip: { 'zh-TW': '百年老茶行・奉茶掛軸', 'en-US': 'Formosa hospitality scroll' },
    tooltipPlacement: 'top',
    action: { kind: 'station', stationId: 'tea' },
  },
  {
    id: 'prop-s4-tins',
    image: './art/fg-s4-tins.webp',
    leftVh: 565.608,
    topVh: 53.836,
    widthVh: 21.429,
    heightVh: 11.243,
    hoverAnim: 'hop',
    tooltip: { 'zh-TW': '包種・烏龍・美人茶罐', 'en-US': 'Pick a Formosa tea tin' },
    tooltipPlacement: 'top',
    action: { kind: 'station', stationId: 'tea' },
  },
  {
    id: 'prop-s4-cakes',
    image: './art/fg-s4-cakes.webp',
    leftVh: 620.635,
    topVh: 60.45,
    widthVh: 15.344,
    heightVh: 8.201,
    hoverAnim: 'wiggle',
    tooltip: { 'zh-TW': '手工綠豆糕・配茶剛剛好！', 'en-US': 'Mung bean cakes for tea!' },
    tooltipPlacement: 'top',
    action: { kind: 'station', stationId: 'tea' },
  },
  {
    id: 'prop-s5-jiaobei',
    image: './art/fg-s5-jiaobei.webp',
    leftVh: 694.8,
    topVh: 62.6,
    widthVh: 9.8,
    heightVh: 5.5,
    hoverAnim: 'hop',
    tooltip: { 'zh-TW': '紅色聖筊・點我擲出好運求靈籤', 'en-US': 'Lucky Jiaobei blocks · Draw a fortune' },
    tooltipPlacement: 'top',
    action: { kind: 'station', stationId: 'lantern' },
  },
];
