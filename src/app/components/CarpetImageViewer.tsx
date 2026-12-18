import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export type ViewerImage = {
  src: string;
  title: string;
  category: string;
  description?: string;
  priceRange?: string;
  features?: string[];
};

type CarpetImageViewerProps = {
  images: ViewerImage[];
  initialIndex: number;
  onClose: () => void;
};

type Point = { x: number; y: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const distanceBetween = (first: Point, second: Point) =>
  Math.hypot(first.x - second.x, first.y - second.y);

export function CarpetImageViewer({ images, initialIndex, onClose }: CarpetImageViewerProps) {
  const [imageIndex, setImageIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [tilt, setTilt] = useState<Point>({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isUnrolling, setIsUnrolling] = useState(true);
  const [fullscreenError, setFullscreenError] = useState('');
  const imageRef = useRef<HTMLImageElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; startX: number; startY: number } | null>(null);
  const pointersRef = useRef(new Map<number, Point>());
  const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const currentImage = images[imageIndex];

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setTilt({ x: 0, y: 0 });
  };

  const changeImage = (step: -1 | 1) => {
    setImageIndex((current) => (current + step + images.length) % images.length);
    setIsUnrolling(true);
    resetView();
  };

  const setZoomLevel = (nextZoom: number) => {
    setZoom(clamp(nextZoom, 1, 4));
    if (nextZoom <= 1) setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocusedRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        changeImage(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        changeImage(1);
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        setZoom((current) => clamp(current + 0.25, 1, 4));
      } else if (event.key === '-') {
        event.preventDefault();
        setZoom((current) => clamp(current - 0.25, 1, 4));
      } else if (event.key === 'Tab') {
        const dialog = stageRef.current?.closest('[role="dialog"]');
        const focusable = dialog?.querySelectorAll<HTMLElement>('button:not(:disabled)');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, images.length]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current?.closest('.carpet-viewer'));
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (zoom <= 1) setPan({ x: 0, y: 0 });
  }, [zoom]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => setPan((current) => ({ ...current })));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const toggleFullscreen = async () => {
    const viewer = stageRef.current?.closest('.carpet-viewer');
    if (!(viewer instanceof HTMLElement)) return;
    setFullscreenError('');

    try {
      if (document.fullscreenElement === viewer) {
        await document.exitFullscreen();
      } else if (viewer.requestFullscreen) {
        await viewer.requestFullscreen();
      } else {
        setFullscreenError('Fullscreen is not supported by this browser.');
      }
    } catch {
      setFullscreenError('Fullscreen could not be opened.');
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary && event.pointerType === 'mouse') return;
    const point = { x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);
    event.currentTarget.setPointerCapture(event.pointerId);

    if (pointersRef.current.size === 1) {
      dragRef.current = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        startX: pan.x,
        startY: pan.y,
      };
      swipeRef.current = point;
    } else if (pointersRef.current.size === 2) {
      const [first, second] = [...pointersRef.current.values()];
      pinchRef.current = { distance: distanceBetween(first, second), zoom };
      dragRef.current = null;
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const point = { x: event.clientX, y: event.clientY };
    if (!pointersRef.current.has(event.pointerId)) {
      if (event.pointerType === 'mouse') {
        const rect = event.currentTarget.getBoundingClientRect();
        setTilt({
          x: clamp(((point.y - rect.top) / rect.height - 0.5) * -1.2, -0.6, 0.6),
          y: clamp(((point.x - rect.left) / rect.width - 0.5) * 1.2, -0.6, 0.6),
        });
      }
      return;
    }

    pointersRef.current.set(event.pointerId, point);
    if (pointersRef.current.size >= 2 && pinchRef.current) {
      const [first, second] = [...pointersRef.current.values()];
      setZoomLevel(pinchRef.current.zoom * (distanceBetween(first, second) / pinchRef.current.distance));
      return;
    }

    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    if (zoom > 1) {
      setPan({ x: drag.startX + event.clientX - drag.x, y: drag.startY + event.clientY - drag.y });
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeRef.current;
    const current = pointersRef.current.get(event.pointerId);
    if (start && current && zoom === 1 && pointersRef.current.size === 1) {
      const deltaX = current.x - start.x;
      const deltaY = current.y - start.y;
      if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) {
        changeImage(deltaX < 0 ? 1 : -1);
      }
    }

    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (pointersRef.current.size === 0) {
      dragRef.current = null;
      swipeRef.current = null;
      setTilt({ x: 0, y: 0 });
    }
  };

  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    dragRef.current = null;
    pinchRef.current = null;
    swipeRef.current = null;
    if (pointersRef.current.size === 0) setTilt({ x: 0, y: 0 });
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (!event.ctrlKey && Math.abs(event.deltaY) < 1) return;
    event.preventDefault();
    setZoom((current) => clamp(current - Math.sign(event.deltaY) * 0.12, 1, 4));
  };

  const handleDoubleClick = () => setZoom((current) => (current > 1 ? 1 : 2));
  const imageSize = imageRef.current;
  const stageSize = stageRef.current;
  const displayWidth = imageSize && stageSize
    ? Math.min(stageSize.clientWidth / imageSize.naturalWidth, stageSize.clientHeight / imageSize.naturalHeight) * imageSize.naturalWidth
    : 0;
  const displayHeight = imageSize && stageSize
    ? Math.min(stageSize.clientWidth / imageSize.naturalWidth, stageSize.clientHeight / imageSize.naturalHeight) * imageSize.naturalHeight
    : 0;
  const maxPanX = Math.max(0, (displayWidth * zoom - (stageSize?.clientWidth ?? 0)) / 2);
  const maxPanY = Math.max(0, (displayHeight * zoom - (stageSize?.clientHeight ?? 0)) / 2);

  if (!currentImage) return null;

  return createPortal(
    <div
      className="carpet-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`Image viewer: ${currentImage.title}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="carpet-viewer__panel">
        <header className="carpet-viewer__header">
          <div className="carpet-viewer__identity">
            <span className="carpet-viewer__category">{currentImage.category}</span>
            <h2 className="carpet-viewer__title">{currentImage.title}</h2>
            {currentImage.priceRange && <span className="carpet-viewer__price">{currentImage.priceRange}</span>}
            {currentImage.description && <p className="carpet-viewer__description">{currentImage.description}</p>}
            {!!currentImage.features?.length && (
              <p className="carpet-viewer__features">{currentImage.features.join(' · ')}</p>
            )}
          </div>
          <div className="carpet-viewer__header-actions">
            <span className="carpet-viewer__count" aria-live="polite">
              {String(imageIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>
            <button ref={closeButtonRef} className="carpet-viewer__icon-button" type="button" onClick={onClose} aria-label="Close image viewer">
              <X size={19} />
            </button>
          </div>
        </header>

        <div className="carpet-viewer__body">
          <button
            className="carpet-viewer__nav carpet-viewer__nav--previous"
            type="button"
            onClick={() => changeImage(-1)}
            aria-label="Previous image"
          >
            <ChevronLeft size={24} />
          </button>

          <div
            className="carpet-viewer__stage"
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            onWheel={handleWheel}
            onDoubleClick={handleDoubleClick}
            onDragStart={(event) => event.preventDefault()}
            aria-label="Use pinch or wheel to zoom, drag to pan, and swipe to change images"
          >
            <div className="carpet-viewer__image-frame">
              <img
                key={`${imageIndex}-${currentImage.src}`}
                ref={imageRef}
                className={`carpet-viewer__image${isUnrolling ? ' is-unrolling' : ''}`}
                src={currentImage.src}
                alt={`${currentImage.title} — ${currentImage.category}`}
                draggable={false}
                decoding="async"
                style={{
                  transform: `translate3d(${clamp(pan.x + tilt.y * 8, -maxPanX, maxPanX)}px, ${clamp(pan.y + tilt.x * 8, -maxPanY, maxPanY)}px, 0) scale(${zoom})`,
                }}
                onLoad={() => setPan((current) => ({ ...current }))}
                onAnimationEnd={() => setIsUnrolling(false)}
              />
            </div>
            <span className="carpet-viewer__depth-light" aria-hidden="true" />
          </div>

          <button
            className="carpet-viewer__nav carpet-viewer__nav--next"
            type="button"
            onClick={() => changeImage(1)}
            aria-label="Next image"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <footer className="carpet-viewer__footer">
          <p className="carpet-viewer__hint">Drag to explore <span>·</span> Double-click to zoom</p>
          <div className="carpet-viewer__controls" aria-label="Image controls">
            <button className="carpet-viewer__icon-button" type="button" onClick={() => setZoomLevel(zoom - 0.25)} disabled={zoom <= 1} aria-label="Zoom out">
              <ZoomOut size={17} />
            </button>
            <span className="carpet-viewer__zoom">{Math.round(zoom * 100)}%</span>
            <button className="carpet-viewer__icon-button" type="button" onClick={() => setZoomLevel(zoom + 0.25)} disabled={zoom >= 4} aria-label="Zoom in">
              <ZoomIn size={17} />
            </button>
            <span className="carpet-viewer__divider" aria-hidden="true" />
            <button className="carpet-viewer__icon-button" type="button" onClick={resetView} aria-label="Reset view">
              <RotateCcw size={17} />
            </button>
            <button className="carpet-viewer__icon-button" type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
              {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          </div>
          {fullscreenError && <p className="carpet-viewer__error" role="status">{fullscreenError}</p>}
        </footer>
      </div>
    </div>,
    document.body,
  );
}
