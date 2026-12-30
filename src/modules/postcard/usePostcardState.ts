import { computed, ref } from 'vue';
import { STATIONS } from '@/core/data/stationsData';
import { useWalkState } from '@/modules/streetWalk/useWalkState';

export type PostcardArtId = 'pier' | 'dihua' | 'tea' | 'temple';

export interface PostcardArtChoice {
  id: PostcardArtId;
  src: string;
}

export const POSTCARD_ART_CHOICES: [PostcardArtChoice, ...PostcardArtChoice[]] = [
  { id: 'pier', src: './art/showcase-pier5.webp' },
  { id: 'dihua', src: './art/showcase-dihua-entrance.webp' },
  { id: 'tea', src: './art/shop-tea-warehouse.webp' },
  { id: 'temple', src: './art/shop-xiahai-temple.webp' },
];

const selectedArtId = ref<PostcardArtId>('pier');
const customMessage = ref('');
const hasDownloaded = ref(false);

const { state: walkState } = useWalkState();

const selectedArt = computed(
  () =>
    POSTCARD_ART_CHOICES.find((item) => item.id === selectedArtId.value) ?? POSTCARD_ART_CHOICES[0],
);

const unlockedStamps = computed(() =>
  STATIONS.filter((station) => walkState.completedStations.has(station.id)),
);

export function usePostcardState() {
  return {
    selectedArtId,
    customMessage,
    hasDownloaded,
    selectedArt,
    unlockedStamps,
  };
}
