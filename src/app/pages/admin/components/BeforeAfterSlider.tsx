import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  title,
  heightClass = 'h-56',
}: {
  beforeImage: string;
  afterImage: string;
  title: string;
  heightClass?: string;
}) {
  const [position, setPosition] = useState(50);
  const [beforeError, setBeforeError] = useState(false);
  const [afterError, setAfterError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className={`relative ${heightClass} w-full overflow-hidden rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] select-none touch-none cursor-ew-resize group`}
      role="slider"
      aria-label={`Before and after comparison for ${title}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPosition((p) => Math.max(0, p - 5));
        if (e.key === 'ArrowRight') setPosition((p) => Math.min(100, p + 5));
      }}
    >
      {/* After Image (Full Base) */}
      {!afterError ? (
        <img
          src={afterImage}
          alt={`${title} - After`}
          loading="lazy"
          onError={() => setAfterError(true)}
          className="absolute inset-0 h-full w-full object-cover pointer-events-none"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-[#777777]">
          After image unavailable
        </div>
      )}

      {/* Before Image (Clipped) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {!beforeError ? (
          <img
            src={beforeImage}
            alt={`${title} - Before`}
            loading="lazy"
            onError={() => setBeforeError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#E9E9E5] text-xs text-[#777777]">
            Before image unavailable
          </div>
        )}
      </div>

      {/* Labels */}
      <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#242424] shadow-sm pointer-events-none">
        Before
      </span>
      <span className="absolute top-2.5 right-2.5 rounded-full bg-[#F8D65C] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#242424] shadow-sm pointer-events-none">
        After
      </span>

      {/* Divider Line & Handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.35)] pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-[#E8E6DF] bg-white text-[#242424] shadow-md group-hover:scale-110 transition-transform">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
