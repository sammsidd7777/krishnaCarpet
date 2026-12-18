import { useEffect, useLayoutEffect, useState, type FocusEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { Link, useLocation } from 'react-router';
import type { HeroAction, HeroSliderConfig } from '../../config/heroSliderConfigs';
import { useHeroSliderContext } from './HeroSliderContext';

const autoplayIntervalMs = 5600;

function HeroActionLink({ action }: { action: HeroAction }) {
  const className = `button button--${action.variant}`;
  const content = (
    <>
      {action.label}
      <ArrowUpRight size={16} aria-hidden="true" />
    </>
  );

  if (action.external) {
    return (
      <a className={className} href={action.href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return <Link className={className} to={action.href}>{content}</Link>;
}

export function HeroSlider({ config }: { config: HeroSliderConfig }) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { pathname } = useLocation();
  const { setAppearance } = useHeroSliderContext();
  const activeSlide = config.slides[activeSlideIndex];
  const isAutoplayPaused =
    isHovering || isFocused || isManuallyPaused || prefersReducedMotion || !isDocumentVisible;
  const slideNumber = String(activeSlideIndex + 1).padStart(2, '0');
  const titleId = `hero-title-${config.pageLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  useLayoutEffect(() => {
    if (!activeSlide) return;
    setAppearance({ pathname, tone: activeSlide.navbarTone });
    return () => {
      setAppearance((current) => (current?.pathname === pathname ? null : current));
    };
  }, [activeSlide?.navbarTone, pathname, setAppearance]);

  useEffect(() => {
    const handleVisibilityChange = () => setIsDocumentVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    const preloadedImages = config.slides.map((slide) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = slide.image;
      return image;
    });

    return () => {
      preloadedImages.forEach((image) => {
        image.onload = null;
        image.onerror = null;
      });
    };
  }, [config.slides]);

  useEffect(() => {
    if (isAutoplayPaused || config.slides.length < 2) return;
    const intervalId = window.setInterval(() => {
      setActiveSlideIndex((current) => (current + 1) % config.slides.length);
    }, autoplayIntervalMs);

    return () => window.clearInterval(intervalId);
  }, [activeSlideIndex, config.slides.length, isAutoplayPaused]);

  if (!activeSlide) return null;

  const showSlide = (index: number) => {
    setActiveSlideIndex((index + config.slides.length) % config.slides.length);
  };

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  };

  const shadeBackground = config.alignment === 'center'
    ? `linear-gradient(180deg, rgba(28, 24, 20, ${activeSlide.overlayIntensity * 0.72}) 0%, rgba(28, 24, 20, ${activeSlide.overlayIntensity * 0.52}) 52%, rgba(28, 24, 20, ${activeSlide.overlayIntensity}) 100%)`
    : `linear-gradient(90deg, rgba(28, 24, 20, ${activeSlide.overlayIntensity}) 0%, rgba(28, 24, 20, ${activeSlide.overlayIntensity * 0.76}) 48%, rgba(28, 24, 20, 0.16) 100%), linear-gradient(0deg, rgba(28, 24, 20, 0.34), transparent 52%)`;

  return (
    <section
      className={`hero hero-slider hero-slider--${config.alignment}${config.variant ? ` hero-slider--${config.variant}` : ''}`}
      aria-labelledby={titleId}
      aria-roledescription="carousel"
      aria-label={config.pageLabel}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={handleBlurCapture}
    >
      <div className="hero__visual hero-slider__visual">
        <AnimatePresence initial={false}>
          <motion.img
            key={activeSlide.id}
            className="hero__image"
            src={activeSlide.image}
            alt={activeSlide.imageAlt}
            decoding="async"
            loading="eager"
            style={{ objectPosition: activeSlide.imagePosition }}
            initial={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : activeSlideIndex % 2 === 0 ? 1.045 : 1,
            }}
            animate={{
              opacity: 1,
              scale: prefersReducedMotion ? 1 : activeSlideIndex % 2 === 0 ? 1 : 1.055,
            }}
            exit={{
              opacity: 0,
              transition: {
                duration: prefersReducedMotion ? 0 : 0.78,
                ease: 'easeInOut',
              },
            }}
            transition={{
              opacity: { duration: prefersReducedMotion ? 0 : 0.78, ease: 'easeInOut' },
              scale: { duration: prefersReducedMotion ? 0 : autoplayIntervalMs / 1000, ease: 'linear' },
            }}
          />
        </AnimatePresence>
      </div>
      <div className="hero__shade" style={{ background: shadeBackground }} />

      <motion.div
        key={activeSlide.id}
        className="hero__content"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: 'easeOut' }}
      >
        {activeSlide.eyebrow && <p className="eyebrow hero__eyebrow">{activeSlide.eyebrow}</p>}
        <h1 id={titleId}>
          <span className="hero__title-line">{activeSlide.heading}</span>
          <em>{activeSlide.highlight}</em>
        </h1>
        {activeSlide.description && <p className="hero__intro">{activeSlide.description}</p>}
        {!!activeSlide.actions?.length && (
          <div className="hero__actions">
            {activeSlide.actions.map((action) => (
              <HeroActionLink key={`${action.label}-${action.href}`} action={action} />
            ))}
          </div>
        )}
      </motion.div>

      {config.scrollTarget && (
        <a className="hero__scroll" href={config.scrollTarget} aria-label="Scroll to explore">
          <span>Discover the collection</span>
          <ArrowDown size={16} />
        </a>
      )}
      {config.caption && <span className="hero__caption">{config.caption}</span>}

      <div className="hero__slider-controls" role="group" aria-label="Hero carousel controls">
        <span className="hero__slide-count" aria-hidden="true">
          {slideNumber}<span>/</span>{String(config.slides.length).padStart(2, '0')}
        </span>
        <span className="hero__progress-track" aria-hidden="true">
          <span
            key={`${activeSlideIndex}-${isAutoplayPaused ? 'paused' : 'running'}`}
            className="hero__progress-fill"
            style={{ animationPlayState: isAutoplayPaused ? 'paused' : 'running' }}
          />
        </span>
        <div className="hero__indicators" role="group" aria-label="Choose a hero slide">
          {config.slides.map((slide, index) => (
            <button
              className={`hero__indicator${index === activeSlideIndex ? ' is-active' : ''}`}
              key={slide.id}
              type="button"
              onClick={() => showSlide(index)}
              aria-label={`Show slide ${index + 1}: ${slide.eyebrow || slide.heading}`}
              aria-pressed={index === activeSlideIndex}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          className="hero__control"
          type="button"
          onClick={() => showSlide(activeSlideIndex - 1)}
          aria-label="Previous hero slide"
        >
          <ChevronLeft size={17} strokeWidth={1.5} />
        </button>
        <button
          className="hero__control"
          type="button"
          onClick={() => showSlide(activeSlideIndex + 1)}
          aria-label="Next hero slide"
        >
          <ChevronRight size={17} strokeWidth={1.5} />
        </button>
        <button
          className="hero__control hero__control--playback"
          type="button"
          onClick={() => setIsManuallyPaused((paused) => !paused)}
          aria-label={isManuallyPaused ? 'Resume automatic slides' : 'Pause automatic slides'}
          aria-pressed={isManuallyPaused}
          disabled={prefersReducedMotion}
        >
          {isManuallyPaused || prefersReducedMotion
            ? <Play size={14} strokeWidth={1.5} />
            : <Pause size={14} strokeWidth={1.5} />}
        </button>
        <span className="sr-only" aria-live="polite">
          Slide {activeSlideIndex + 1} of {config.slides.length}: {activeSlide.eyebrow || activeSlide.heading}
        </span>
      </div>
    </section>
  );
}
