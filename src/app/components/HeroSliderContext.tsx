import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';

export type NavbarHeroTone = 'light' | 'dark';

export type HeroNavbarAppearance = {
  pathname: string;
  tone: NavbarHeroTone;
};

type HeroSliderContextValue = {
  appearance: HeroNavbarAppearance | null;
  setAppearance: Dispatch<SetStateAction<HeroNavbarAppearance | null>>;
};

const HeroSliderContext = createContext<HeroSliderContextValue | null>(null);

export function HeroSliderProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<HeroNavbarAppearance | null>(null);

  return (
    <HeroSliderContext.Provider value={{ appearance, setAppearance }}>
      {children}
    </HeroSliderContext.Provider>
  );
}

export function useHeroSliderContext() {
  const context = useContext(HeroSliderContext);
  if (!context) throw new Error('HeroSlider must be rendered inside HeroSliderProvider.');
  return context;
}
