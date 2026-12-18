import homeRoom from '../assets/home?url';
import homeRoomTwo from '../assets/home2.jpeg';
import homeRoomThree from '../assets/home3.jpeg';
import homeRoomFour from '../assets/home4.jpg';
import type { NavbarHeroTone } from '../app/components/HeroSliderContext';
import { createWhatsAppLink } from './businessContact';

const consultationWhatsAppHref = createWhatsAppLink(
  "Hello, I'd like to book a consultation."
);

export type HeroAction = {
  label: string;
  href: string;
  variant: 'light' | 'outline-light';
  external?: boolean;
};

export type HeroSlide = {
  id: string;
  image: string;
  imageAlt: string;
  eyebrow: string;
  heading: string;
  highlight: string;
  description: string;
  navbarTone: NavbarHeroTone;
  overlayIntensity: number;
  imagePosition?: string;
  actions?: HeroAction[];
};

export type HeroSliderConfig = {
  pageLabel: string;
  alignment: 'left' | 'center';
  variant?: 'home';
  slides: HeroSlide[];
  caption?: string;
  scrollTarget?: string;
};

type PageCopy = Pick<HeroSlide, 'eyebrow' | 'heading' | 'highlight' | 'description'>;
type PageImage = Pick<HeroSlide, 'image' | 'imageAlt' | 'navbarTone' | 'overlayIntensity'> & {
  imagePosition?: string;
};

function createPageSlides(
  prefix: string,
  copy: PageCopy,
  images: PageImage[],
  actions: HeroAction[] = [],
): HeroSlide[] {
  return images.map((image, index) => ({
    ...copy,
    ...image,
    id: `${prefix}-${index + 1}`,
    actions,
  }));
}

export const homeHeroConfig: HeroSliderConfig = {
  pageLabel: 'Featured carpet and flooring solutions',
  alignment: 'left',
variant: 'home',
  scrollTarget: '#collections',
slides: [
  {
    id: 'residential',
    eyebrow: '',
    heading: 'Beautiful Floors.',
    highlight: 'Lasting Impressions.',
    description: '',
    image: homeRoom,
    imageAlt: 'Sunlit contemporary living room with a neutral carpet',
    imagePosition: 'center 52%',
    navbarTone: 'dark',
    overlayIntensity: 0.46,
    actions: [
      { label: 'Room Carpet Visualizer', href: '/visualize', variant: 'light' },
      { label: 'Explore Collections', href: '/collections', variant: 'outline-light' },
      {
        label: 'Book a Consultation',
        href: consultationWhatsAppHref,
        variant: 'outline-light',
        external: true,
      },
    ],
  },
  {
    id: 'commercial',
    eyebrow: '',
    heading: 'Beautiful Floors.',
    highlight: 'Lasting Impressions.',
    description: '',
    image: homeRoomTwo,
    imageAlt: 'Bright, minimal living space with a soft ivory floor',
    navbarTone: 'dark',
    overlayIntensity: 0.46,
    actions: [
      { label: 'Room Carpet Visualizer', href: '/visualize', variant: 'light' },
      { label: 'Browse Commercial Carpets', href: '/collections#collection-1', variant: 'outline-light' },
      {
        label: 'Book a Consultation',
        href: consultationWhatsAppHref,
        variant: 'outline-light',
        external: true,
      },
    ],
  },
  {
    id: 'hospitality',
    eyebrow: '',
    heading: 'Beautiful Floors.',
    highlight: 'Lasting Impressions.',
    description: '',
    image: homeRoomThree,
    imageAlt: 'Warm living room with a textured carpet and fireplace',
    navbarTone: 'dark',
    overlayIntensity: 0.46,
    actions: [
      { label: 'Room Carpet Visualizer', href: '/visualize', variant: 'light' },
      { label: 'Discover Hospitality Carpets', href: '/collections#collection-6', variant: 'outline-light' },
      {
        label: 'Book a Consultation',
        href: consultationWhatsAppHref,
        variant: 'outline-light',
        external: true,
      },
    ],
  },
  {
    id: 'flooring',
    eyebrow: '',
    heading: 'Beautiful Floors.',
    highlight: 'Lasting Impressions.',
    description: '',
    image: homeRoomFour,
    imageAlt: 'Elegant neutral living room with a soft beige carpet',
    navbarTone: 'dark',
    overlayIntensity: 0.46,
    actions: [
      { label: 'Room Carpet Visualizer', href: '/visualize', variant: 'light' },
      { label: 'Explore All Flooring', href: '/collections', variant: 'outline-light' },
      {
        label: 'Book a Consultation',
        href: consultationWhatsAppHref,
        variant: 'outline-light',
        external: true,
      },
    ],
  },
],

};

export const collectionsHeroConfig: HeroSliderConfig = {
  pageLabel: 'Discover our collections',
  alignment: 'center',
  slides: createPageSlides(
    'collections',
    {
      eyebrow: 'Discover our collections',
      heading: 'Curated Excellence in',
      highlight: 'Every Collection',
      description: 'Premium carpets, flooring, and decking solutions crafted with precision and elegance.',
    },
    [
      {
        image: homeRoomThree,
        imageAlt: 'Warm interior with a softly textured carpet',
        navbarTone: 'dark',
        overlayIntensity: 0.55,
      },
      {
        image: '/collectionImg/carpet1.jpeg',
        imageAlt: 'Carpet from the Krishna Enterprises collection',
        navbarTone: 'light',
        overlayIntensity: 0.62,
      },
      {
        image: '/collectionImg/Bamboo1.jpg',
        imageAlt: 'Natural bamboo flooring from the collection',
        navbarTone: 'dark',
        overlayIntensity: 0.54,
      },
      {
        image: '/collectionImg/wooden1.jpg',
        imageAlt: 'Wood flooring from the Krishna Enterprises collection',
        navbarTone: 'dark',
        overlayIntensity: 0.56,
      },
    ],
  ),
};

export const servicesHeroConfig: HeroSliderConfig = {
  pageLabel: 'Flooring services',
  alignment: 'center',
  slides: createPageSlides(
    'services',
    {
      eyebrow: 'Our services',
      heading: 'Comprehensive Flooring',
      highlight: 'Solutions',
      description: 'From initial consultation to ongoing maintenance, we provide end-to-end services that ensure your floors remain beautiful for years to come.',
    },
    [
      {
        image: homeRoomTwo,
        imageAlt: 'Bright interior ready for a considered flooring design',
        navbarTone: 'dark',
        overlayIntensity: 0.56,
      },
      {
        image: '/serviceImg/company.jpeg',
        imageAlt: 'Commercial carpet installation in a modern office',
        navbarTone: 'dark',
        overlayIntensity: 0.58,
      },
      {
        image: '/serviceImg/room.jpeg',
        imageAlt: 'Finished room with professionally installed wood flooring',
        navbarTone: 'dark',
        overlayIntensity: 0.56,
      },
      {
        image: '/serviceImg/woodenhall.jpeg',
        imageAlt: 'Wood flooring installation in a large interior',
        navbarTone: 'light',
        overlayIntensity: 0.64,
      },
    ],
  ),
};

export const aboutHeroConfig: HeroSliderConfig = {
  pageLabel: 'About Krishna Enterprises',
  alignment: 'center',
  slides: createPageSlides(
    'about',
    {
      eyebrow: 'About us',
      heading: 'About',
      highlight: 'Krishna Enterprises',
      description: 'At Krishna Enterprises, we believe that every space deserves quality, precision, and a finish that truly stands out. Backed by hands-on industry experience since 1st February 2010, our work reflects a deep understanding of materials, craftsmanship, and on-ground execution.',
    },
    [
      {
        image: homeRoom,
        imageAlt: 'Inviting living space with neutral furnishings',
        navbarTone: 'dark',
        overlayIntensity: 0.55,
      },
      {
        image: homeRoomThree,
        imageAlt: 'Comfortable interior with a warm carpet and fireplace',
        navbarTone: 'dark',
        overlayIntensity: 0.58,
      },
      {
        image: homeRoomFour,
        imageAlt: 'Calm beige living room with a soft carpet',
        navbarTone: 'dark',
        overlayIntensity: 0.56,
      },
      {
        image: homeRoomTwo,
        imageAlt: 'Minimal ivory interior with natural daylight',
        navbarTone: 'dark',
        overlayIntensity: 0.58,
      },
    ],
  ),
};

export const projectsHeroConfig: HeroSliderConfig = {
  pageLabel: 'Recent flooring projects',
  alignment: 'center',
  slides: createPageSlides(
    'projects',
    {
      eyebrow: 'Our portfolio',
      heading: 'Our Recent',
      highlight: 'Projects',
      description: 'Real flooring installations across residential and commercial spaces in India.',
    },
    [
      {
        image: '/serviceImg/company.jpeg',
        imageAlt: 'Commercial carpet tile installation in a modern office',
        navbarTone: 'dark',
        overlayIntensity: 0.62,
      },
      {
        image: '/serviceImg/company1.jpeg',
        imageAlt: 'Completed carpet installation in a corporate workspace',
        navbarTone: 'light',
        overlayIntensity: 0.66,
      },
      {
        image: '/serviceImg/woodenhall.jpeg',
        imageAlt: 'Wood flooring project in a large hall',
        navbarTone: 'dark',
        overlayIntensity: 0.6,
      },
      {
        image: '/serviceImg/room.jpeg',
        imageAlt: 'Residential room with completed wood flooring',
        navbarTone: 'dark',
        overlayIntensity: 0.6,
      },
    ],
  ),
};
