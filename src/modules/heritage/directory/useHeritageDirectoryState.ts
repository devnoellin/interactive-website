import { computed, ref } from 'vue';
import { HERITAGE_SHOPS } from '@/core/data/heritageData';
import type { HeritageShopItem, ShopCategory } from '@/core/data/types';

export const SHOP_CATEGORIES: ShopCategory[] = [
  'all',
  'tea',
  'fabric',
  'herbal',
  'architecture',
];

const activeCategory = ref<ShopCategory>('all');
const inspectedShop = ref<HeritageShopItem | null>(null);

const filteredShops = computed(() => {
  if (activeCategory.value === 'all') {
    return HERITAGE_SHOPS;
  }

  return HERITAGE_SHOPS.filter((item) => item.category === activeCategory.value);
});

export function useHeritageDirectoryState() {
  return {
    activeCategory,
    inspectedShop,
    filteredShops,
  };
}
