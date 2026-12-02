import heroBannerImg from '../assets/images/hero_cosmetics_detergents_bissau_1793961137444.jpg';
import detergentKitImg from '../assets/images/product_detergents_cleaning_kit_1793961138112.jpg';
import sheaLotionImg from '../assets/images/product_natural_shea_body_lotion_1793961138714.jpg';
import hairCareImg from '../assets/images/product_hair_care_luxury_1793961138180.jpg';

export const ASSET_IMAGES = {
  heroBanner: heroBannerImg,
  detergentKit: detergentKitImg,
  sheaLotion: sheaLotionImg,
  hairCare: hairCareImg,
};

export const PRESET_IMAGE_OPTIONS = [
  { id: 'detergent', label: 'Detergentes & Limpeza', src: detergentKitImg },
  { id: 'cosmetics', label: 'Cosméticos & Karité', src: sheaLotionImg },
  { id: 'hair', label: 'Cabelos & Champô', src: hairCareImg },
  { id: 'pack', label: 'Pack Completo / Mix', src: heroBannerImg },
];
