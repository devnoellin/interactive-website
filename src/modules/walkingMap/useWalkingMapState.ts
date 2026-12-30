import { computed, ref } from 'vue';
import { MAP_LANDMARKS } from '@/core/data/heritageData';

const DEFAULT_PORTAL_X_PCT = 50;
const DEFAULT_PORTAL_Y_PCT = 50;

const selectedLandmarkId = ref<string>(MAP_LANDMARKS[0].id);
const hoveredLandmarkId = ref<string | null>(null);
const isCloseupOpen = ref(false);
const portalOrigin = ref({
  x: DEFAULT_PORTAL_X_PCT,
  y: DEFAULT_PORTAL_Y_PCT,
});

const selectedIndex = computed(() =>
  Math.max(
    0,
    MAP_LANDMARKS.findIndex((item) => item.id === selectedLandmarkId.value),
  ),
);

const activeLandmark = computed(() => MAP_LANDMARKS[selectedIndex.value] ?? MAP_LANDMARKS[0]);

const mapParallaxStyle = computed(() => ({
  transformOrigin: `${portalOrigin.value.x}% ${portalOrigin.value.y}%`,
  transform: isCloseupOpen.value ? 'scale(1.24)' : 'scale(1)',
  transition: isCloseupOpen.value
    ? 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)'
    : 'transform 0.6s cubic-bezier(0.33, 1, 0.68, 1)',
}));

const closeupPortalStyle = computed(() => ({
  clipPath: isCloseupOpen.value
    ? `circle(145% at ${portalOrigin.value.x}% ${portalOrigin.value.y}%)`
    : `circle(0% at ${portalOrigin.value.x}% ${portalOrigin.value.y}%)`,
  transition: isCloseupOpen.value
    ? 'clip-path 0.74s cubic-bezier(0.22, 1, 0.36, 1)'
    : 'clip-path 0.56s cubic-bezier(0.65, 0, 0.35, 1)',
}));

const closeupImageStyle = computed(() => ({
  transformOrigin: `${portalOrigin.value.x}% ${portalOrigin.value.y}%`,
  transform: isCloseupOpen.value ? 'scale(1)' : 'scale(1.16)',
  transition: isCloseupOpen.value
    ? 'transform 0.78s cubic-bezier(0.22, 1, 0.36, 1)'
    : 'transform 0.52s cubic-bezier(0.65, 0, 0.35, 1)',
}));

export function useWalkingMapState() {
  return {
    selectedLandmarkId,
    hoveredLandmarkId,
    isCloseupOpen,
    portalOrigin,
    selectedIndex,
    activeLandmark,
    mapParallaxStyle,
    closeupPortalStyle,
    closeupImageStyle,
  };
}
