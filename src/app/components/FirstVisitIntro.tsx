import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLocation } from 'react-router';
import brandLogo from '../../assets/krishna-logo.png';
import {
  aboutHeroConfig,
  collectionsHeroConfig,
  homeHeroConfig,
  projectsHeroConfig,
  servicesHeroConfig,
} from '../../config/heroSliderConfigs';

const introStorageKey = 'krishna-enterprises:intro-seen';
const heroImagesByPath: Record<string, string> = {
  '/': homeHeroConfig.slides[0]?.image ?? '',
  '/collections': collectionsHeroConfig.slides[0]?.image ?? '',
  '/services': servicesHeroConfig.slides[0]?.image ?? '',
  '/about': aboutHeroConfig.slides[0]?.image ?? '',
  '/portfolio': projectsHeroConfig.slides[0]?.image ?? '',
};

let introSeenThisDocument = false;

function hasSeenIntro() {
  if (introSeenThisDocument) return true;

  try {
    introSeenThisDocument = window.localStorage.getItem(introStorageKey) === 'true';
  } catch (error) {
    console.warn('Unable to read the intro preference from localStorage.', error);
  }

  return introSeenThisDocument;
}

function rememberIntro() {
  introSeenThisDocument = true;

  try {
    window.localStorage.setItem(introStorageKey, 'true');
  } catch (error) {
    console.warn('Unable to save the intro preference to localStorage.', error);
  }
}

function preloadImage(source: string, registerCleanup: (cleanup: () => void) => void) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    let settled = false;
    const timeoutId = window.setTimeout(finish, 4000);

    function finish() {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      image.onload = null;
      image.onerror = null;
      resolve();
    }

    registerCleanup(finish);
    image.onload = finish;
    image.onerror = finish;
    image.src = source;

    if (image.complete) finish();
  });
}

export function FirstVisitIntro({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const initialPath = useRef(pathname);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isFirstVisit] = useState(() => !hasSeenIntro());
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    let progressTimer = 0;
    let completionTimer = 0;
    let minimumTimer = 0;
    let assetTimeout = 0;
    const cleanups: Array<() => void> = [];
    const minimumDuration = prefersReducedMotion
      ? (isFirstVisit ? 450 : 120)
      : (isFirstVisit ? 2400 : 380);
    const maximumAssetWait = isFirstVisit ? 4600 : 1400;
    const sources = [
      brandLogo,
      ...(heroImagesByPath[initialPath.current]
        ? [heroImagesByPath[initialPath.current]]
        : []),
    ];
    const startedAt = performance.now();
    const imageLoads = Promise.all(
      sources.map((source) => preloadImage(source, (cleanup) => cleanups.push(cleanup))),
    );

    const assetsReady = Promise.race([
      imageLoads,
      new Promise<void>((resolve) => {
        assetTimeout = window.setTimeout(resolve, maximumAssetWait);
        cleanups.push(() => window.clearTimeout(assetTimeout));
      }),
    ]);
    imageLoads.then(() => window.clearTimeout(assetTimeout));

    const minimumElapsed = new Promise<void>((resolve) => {
      minimumTimer = window.setTimeout(resolve, minimumDuration);
      cleanups.push(() => window.clearTimeout(minimumTimer));
    });

    progressTimer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const nextProgress = Math.min(92, Math.floor((elapsed / minimumDuration) * 92));
      setProgress((current) => Math.max(current, nextProgress));
    }, 80);

    Promise.all([assetsReady, minimumElapsed]).then(() => {
      if (isCancelled) return;

      window.clearInterval(progressTimer);
      setProgress(100);
      rememberIntro();
      completionTimer = window.setTimeout(
        () => setIsVisible(false),
        prefersReducedMotion ? 30 : 300,
      );
    });

    return () => {
      isCancelled = true;
      window.clearInterval(progressTimer);
      window.clearTimeout(completionTimer);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [isFirstVisit, prefersReducedMotion]);

  useEffect(() => {
    if (!isVisible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className={`brand-intro${isFirstVisit ? ' brand-intro--first-visit' : ' brand-intro--returning'}`}
          role="status"
          aria-label="Preparing your experience"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 1.015,
            transition: { duration: prefersReducedMotion ? 0 : 0.65, ease: 'easeInOut' },
          }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: 'easeOut' }}
        >
          <div className="brand-intro__pattern" aria-hidden="true" />
          <div className="brand-intro__frame" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className="brand-intro__content">
            <motion.img
              className="brand-intro__logo"
              src={brandLogo}
              alt="Krishna Enterprises"
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : isFirstVisit ? 0.8 : 0.18,
                delay: prefersReducedMotion || !isFirstVisit ? 0 : 0.2,
                ease: [0.2, 0.75, 0.25, 1],
              }}
            />
            <motion.p
              className="brand-intro__tagline"
              initial={{ opacity: 0, letterSpacing: '0.34em' }}
              animate={{ opacity: 1, letterSpacing: '0.2em' }}
              transition={{
                duration: prefersReducedMotion ? 0 : isFirstVisit ? 0.9 : 0.18,
                delay: prefersReducedMotion || !isFirstVisit ? 0 : 0.45,
                ease: 'easeOut',
              }}
            >
              CRAFTING BEAUTIFUL SPACES
            </motion.p>

            <div className="brand-intro__loading">
              <span className="brand-intro__loading-label">Preparing your experience...</span>
              <span className="brand-intro__progress" aria-hidden="true">
                <motion.span
                  className="brand-intro__progress-fill"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: 'easeOut' }}
                />
              </span>
              <span className="brand-intro__percentage" aria-hidden="true">
                {String(progress).padStart(2, '0')}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
      <div aria-hidden={isVisible} inert={isVisible}>
        {children}
      </div>
    </AnimatePresence>
  );
}
