export type CatMoodId = 'sleep' | 'purr' | 'yawn' | 'angry';

export interface CatReactionSpec {
  id: CatMoodId;
  headTexture: string;
  label: { 'zh-TW': string; 'en-US': string };
  bubble: { 'zh-TW': string; 'en-US': string };
  badgeTone: string;
}

export const CAT_RIG_ASSETS = {
  stage: './art/cat-doorstep-stage.webp',
  body: './art/cat-rig-body.webp',
  tail: './art/cat-rig-tail.webp',
  heads: {
    sleep: './art/cat-rig-head-sleep.webp',
    purr: './art/cat-rig-head-happy.webp',
    yawn: './art/cat-rig-head-yawn.webp',
    angry: './art/cat-rig-head-grumpy.webp',
  } as Record<CatMoodId, string>,
} as const;

export const CAT_REACTIONS: [CatReactionSpec, ...CatReactionSpec[]] = [
  {
    id: 'sleep',
    headTexture: CAT_RIG_ASSETS.heads.sleep,
    label: { 'zh-TW': '趴著午睡', 'en-US': 'Cozy Nap' },
    bubble: { 'zh-TW': '呼嚕⋯迪化街午後太好睡了⋯', 'en-US': 'Zzz… Dihua St. afternoons are so cozy…' },
    badgeTone: 'bg-[#F7E6CB] text-ink',
  },
  {
    id: 'purr',
    headTexture: CAT_RIG_ASSETS.heads.purr,
    label: { 'zh-TW': '呼嚕撒嬌', 'en-US': 'Happy Purr' },
    bubble: { 'zh-TW': '呼嚕呼嚕⋯再多摸兩下頭嘛！', 'en-US': 'Purrrr… a few more head pats please!' },
    badgeTone: 'bg-[#FCE8DF] text-[#9E4C35]',
  },
  {
    id: 'yawn',
    headTexture: CAT_RIG_ASSETS.heads.yawn,
    label: { 'zh-TW': '伸腰打哈欠', 'en-US': 'Big Yawn' },
    bubble: { 'zh-TW': '哈啊——曬完太陽好想繼續睡⋯', 'en-US': '*Big yawn* So warm in the sun…' },
    badgeTone: 'bg-[#E9EFE4] text-[#3E5835]',
  },
  {
    id: 'angry',
    headTexture: CAT_RIG_ASSETS.heads.angry,
    label: { 'zh-TW': '傲嬌飛機耳', 'en-US': 'Grumpy Ears' },
    bubble: { 'zh-TW': '喵嗚！別吵本掌櫃睡午覺啦！', 'en-US': 'Mrow! Do not interrupt the boss’s nap!' },
    badgeTone: 'bg-[#F6DFD8] text-brick',
  },
];
