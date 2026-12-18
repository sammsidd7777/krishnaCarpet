import { homeHeroConfig } from '../../config/heroSliderConfigs';
import { HeroSlider } from './HeroSlider';

export function Hero() {
  return <HeroSlider config={homeHeroConfig} />;
}
