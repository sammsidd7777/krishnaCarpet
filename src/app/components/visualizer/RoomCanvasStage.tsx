import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Brush,
  CheckCircle2,
  Columns2,
  Crosshair,
  Edit3,
  Eraser,
  Eye,
  ImagePlus,
  Move,
  Pentagon,
  Redo2,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { SAMPLE_ROOM_PRESETS, type SampleRoomPreset } from '../../../data/carpetCatalog';
import {
  constrainConvexCorner,
  isValidFloorPolygon,
  renderCarpetComposite,
  type CarpetRenderParams,
  type FloorQuad,
  type Point2D,
  type RoomImageBuffer,
} from '../../../utils/perspectiveEngine';

export type StageMode =
  | 'corners'
  | 'preview'
  | 'tap-floor'
  | 'polygon'
  | 'furniture-brush'
  | 'compare';
export type BrushAction = 'keep-furniture' | 'restore-carpet';

interface RoomCanvasStageProps {
  room: RoomImageBuffer | null;
  roomMeta: { name: string; isSample: boolean } | null;
  carpetTexture: ImageData | null;
  selectedCarpetName: string;
  quad: FloorQuad;
  onQuadDragStart: () => void;
  onQuadChange: (next: FloorQuad) => void;
  onUndoQuad: () => void;
  onRedoQuad: () => void;
  canUndoQuad: boolean;
  canRedoQuad: boolean;
  onResetSelection: () => void;
  polygonPoints: Point2D[];
  polygonActive: boolean;
  onPolygonPointsChange: (points: Point2D[]) => void;
  onPolygonApply: (points: Point2D[]) => void;
  onPolygonClear: () => void;
  onPolygonEditStart: () => void;
  canUndoBoundary: boolean;
  canRedoBoundary: boolean;
  onUndoBoundary: () => void;
  onRedoBoundary: () => void;
  onConfirmFloor: () => void;
  polygonMask: Uint8Array | null;
  autoFloorMask: Uint8Array | null;
  useAutoFloorMask: boolean;
  brushMask: Uint8Array | null;
  onBrushStart: () => void;
  onBrushPaint: (from: Point2D, to: Point2D) => void;
  onBrushUndo: () => void;
  canUndoBrush: boolean;
  brushAction: BrushAction;
  onBrushActionChange: (action: BrushAction) => void;
  brushSize: number;
  onBrushSizeChange: (size: number) => void;
  renderParams: CarpetRenderParams;
  onOffsetChange: (offsetX: number, offsetY: number) => void;
  stageMode: StageMode;
  onStageModeChange: (mode: StageMode) => void;
  onUploadFile: (file: File) => void;
  onSelectSampleRoom: (preset: SampleRoomPreset) => void;
  onRemoveRoom: () => void;
  onTapFloorDetect: (point: Point2D) => void;
  uploadError: string | null;
  isLoadingRoom: boolean;
  isLoadingCarpet: boolean;
  isDetectingFloor: boolean;
  detectionMessage: string | null;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const CORNER_LABELS = ['Back Left', 'Back Right', 'Front Right', 'Front Left'];

export function RoomCanvasStage({
  room,
  roomMeta,
  carpetTexture,
  selectedCarpetName,
  quad,
  onQuadDragStart,
  onQuadChange,
  onUndoQuad,
  onRedoQuad,
  canUndoQuad,
  canRedoQuad,
  onResetSelection,
  polygonPoints,
  polygonActive,
  onPolygonPointsChange,
  onPolygonApply,
  onPolygonClear,
  onPolygonEditStart,
  canUndoBoundary,
  canRedoBoundary,
  onUndoBoundary,
  onRedoBoundary,
  onConfirmFloor,
  polygonMask,
  autoFloorMask,
  useAutoFloorMask,
  brushMask,
  onBrushStart,
  onBrushPaint,
  onBrushUndo,
  canUndoBrush,
  brushAction,
  onBrushActionChange,
  brushSize,
  onBrushSizeChange,
  renderParams,
  onOffsetChange,
  stageMode,
  onStageModeChange,
  onUploadFile,
  onSelectSampleRoom,
  onRemoveRoom,
  onTapFloorDetect,
  uploadError,
  isLoadingRoom,
  isLoadingCarpet,
  isDetectingFloor,
  detectionMessage,
  canvasRef,
}: RoomCanvasStageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const outerContainerRef = useRef<HTMLDivElement>(null);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const [outerWidth, setOuterWidth] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [activeCorner, setActiveCorner] = useState<number | null>(null);
  const [activePolyVertex, setActivePolyVertex] = useState<number | null>(null);
  const [selectedPolyVertex, setSelectedPolyVertex] = useState<number | null>(null);
  const [isAddingBoundaryPoint, setIsAddingBoundaryPoint] = useState(false);
  const [isDraggingCarpet, setIsDraggingCarpet] = useState(false);
  const [isBrushing, setIsBrushing] = useState(false);
  const [comparePosition, setComparePosition] = useState(50);
  const [isDraggingCompare, setIsDraggingCompare] = useState(false);
  const [pointerNormalized, setPointerNormalized] = useState<Point2D | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanMode, setIsPanMode] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const dragOriginRef = useRef<{
    pointer: Point2D;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const lastBrushPtRef = useRef<Point2D | null>(null);
  const panOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const isInteractiveDrag = activeCorner !== null || isDraggingCarpet || activePolyVertex !== null;

  // Track exact outer viewport width so portrait/landscape images never get CSS-letterboxed
  useEffect(() => {
    const el = outerContainerRef.current;
    if (!el) return;
    const updateWidth = () => setOuterWidth(el.clientWidth);
    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [room]);

  // Compute exact display box matching original image aspect ratio 1:1 (zero letterboxing)
  const fittedSize = (() => {
    if (!room || outerWidth <= 0) return null;
    const aspect = room.naturalWidth / room.naturalHeight;
    const maxDisplayHeight = 620;
    let width = outerWidth;
    let height = width / aspect;
    if (height > maxDisplayHeight) {
      height = maxDisplayHeight;
      width = height * aspect;
    }
    return {
      width: Math.max(120, Math.round(width)),
      height: Math.max(120, Math.round(height)),
    };
  })();

  // Render composite whenever room, texture, quad, masks, or transform parameters change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !room) return;

    if (!carpetTexture) {
      if (canvas.width !== room.width || canvas.height !== room.height) {
        canvas.width = room.width;
        canvas.height = room.height;
      }
      const ctx = canvas.getContext('2d');
      ctx?.putImageData(room.imageData, 0, 0);
      return;
    }

    const quality = isInteractiveDrag ? 'fast' : renderParams.quality;
    renderCarpetComposite(
      canvas,
      room,
      carpetTexture,
      quad,
      { ...renderParams, quality },
      {
        autoFloorMask,
        useAutoFloorMask,
        polygonMask,
        brushMask,
      },
    );
  }, [
    canvasRef,
    room,
    carpetTexture,
    quad,
    renderParams,
    autoFloorMask,
    useAutoFloorMask,
    polygonMask,
    brushMask,
    isInteractiveDrag,
  ]);

  // Convert pointer screen coordinates cleanly into exact image-normalized [0..1] coordinates
  const toNormalized = useCallback((clientX: number, clientY: number): Point2D | null => {
    const target = canvasRef.current ?? stageBoxRef.current;
    const box = target?.getBoundingClientRect();
    if (!box || box.width === 0 || box.height === 0) return null;
    return {
      x: Math.min(0.995, Math.max(0.005, (clientX - box.left) / box.width)),
      y: Math.min(0.995, Math.max(0.005, (clientY - box.top) / box.height)),
    };
  }, [canvasRef]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onUploadFile(file);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onUploadFile(file);
  };

  const handleCornerPointerDown = (index: number, event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    onQuadDragStart();
    setActiveCorner(index);
    const pt = toNormalized(event.clientX, event.clientY);
    if (pt) setPointerNormalized(pt);
  };

  const handlePolyVertexPointerDown = (index: number, event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    onPolygonEditStart();
    setSelectedPolyVertex(index);
    setActivePolyVertex(index);
  };

  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isDetectingFloor) return;
    if (isPanMode && zoom > 1) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsPanning(true);
      panOriginRef.current = {
        x: event.clientX,
        y: event.clientY,
        panX: panOffset.x,
        panY: panOffset.y,
      };
      return;
    }

    const pt = toNormalized(event.clientX, event.clientY);
    if (!pt) return;

    if (stageMode === 'compare') {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDraggingCompare(true);
      setComparePosition(Math.min(100, Math.max(0, pt.x * 100)));
      return;
    }

    if (stageMode === 'tap-floor') {
      onTapFloorDetect(pt);
      return;
    }

    if (stageMode === 'polygon') {
      if (!polygonActive) {
        const next = [...polygonPoints, pt];
        if (isValidFloorPolygon(next)) {
          onPolygonEditStart();
          onPolygonPointsChange(next);
          onPolygonApply(next);
        }
      } else if (isAddingBoundaryPoint && polygonPoints.length >= 4) {
        let nearestIndex = 0;
        let nearestPoint = pt;
        let nearestDistance = Infinity;
        for (let i = 0; i < polygonPoints.length; i++) {
          const a = polygonPoints[i];
          const b = polygonPoints[(i + 1) % polygonPoints.length];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const lengthSquared = dx * dx + dy * dy;
          const projection = lengthSquared === 0
            ? 0
            : Math.min(1, Math.max(0, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / lengthSquared));
          const candidate = { x: a.x + projection * dx, y: a.y + projection * dy };
          const distance = Math.hypot(candidate.x - pt.x, candidate.y - pt.y);
          if (distance < nearestDistance) {
            nearestIndex = i;
            nearestPoint = candidate;
            nearestDistance = distance;
          }
        }
        const next = [...polygonPoints];
        next.splice(nearestIndex + 1, 0, nearestPoint);
        if (isValidFloorPolygon(next)) {
          onPolygonEditStart();
          onPolygonPointsChange(next);
          onPolygonApply(next);
          setSelectedPolyVertex(nearestIndex + 1);
        }
        setIsAddingBoundaryPoint(false);
      }
      return;
    }

    if (stageMode === 'furniture-brush') {
      event.currentTarget.setPointerCapture(event.pointerId);
      onBrushStart();
      setIsBrushing(true);
      lastBrushPtRef.current = pt;
      onBrushPaint(pt, pt);
      setPointerNormalized(pt);
      return;
    }

    if (stageMode === 'corners' || stageMode === 'preview') {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDraggingCarpet(true);
      dragOriginRef.current = {
        pointer: pt,
        offsetX: renderParams.offsetX,
        offsetY: renderParams.offsetY,
      };
    }
  };

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isDetectingFloor) return;
    if (isPanning && panOriginRef.current) {
      setPanOffset({
        x: panOriginRef.current.panX + event.clientX - panOriginRef.current.x,
        y: panOriginRef.current.panY + event.clientY - panOriginRef.current.y,
      });
      return;
    }

    const pt = toNormalized(event.clientX, event.clientY);
    if (!pt) return;
    setPointerNormalized(pt);

    if (stageMode === 'compare' && isDraggingCompare) {
      setComparePosition(Math.min(100, Math.max(0, pt.x * 100)));
      return;
    }

    if (activeCorner !== null) {
      // Strictly preserve convexity so the perspective homography can never fold or twist
      const next = constrainConvexCorner(quad, activeCorner, pt);
      onQuadChange(next);
      return;
    }

    if (activePolyVertex !== null) {
      const next = [...polygonPoints];
      next[activePolyVertex] = pt;
      if (isValidFloorPolygon(next)) {
        onPolygonPointsChange(next);
        onPolygonApply(next);
      }
      return;
    }

    if (isBrushing && stageMode === 'furniture-brush') {
      const prev = lastBrushPtRef.current ?? pt;
      onBrushPaint(prev, pt);
      lastBrushPtRef.current = pt;
      return;
    }

    if (isDraggingCarpet && dragOriginRef.current) {
      const dx = (pt.x - dragOriginRef.current.pointer.x) * 1.4;
      const dy = (pt.y - dragOriginRef.current.pointer.y) * 1.6;
      const nextX = Math.min(0.45, Math.max(-0.45, dragOriginRef.current.offsetX + dx));
      const nextY = Math.min(0.45, Math.max(-0.45, dragOriginRef.current.offsetY + dy));
      onOffsetChange(Number(nextX.toFixed(3)), Number(nextY.toFixed(3)));
    }
  };

  const endPointerInteractions = () => {
    setActiveCorner(null);
    setActivePolyVertex(null);
    setIsDraggingCarpet(false);
    setIsBrushing(false);
    setIsDraggingCompare(false);
    setIsPanning(false);
    panOriginRef.current = null;
    dragOriginRef.current = null;
    lastBrushPtRef.current = null;
  };

  const handleCompareKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (stageMode === 'polygon' && (event.key === 'Delete' || event.key === 'Backspace')) {
      if (selectedPolyVertex === null || polygonPoints.length <= 4) return;
      event.preventDefault();
      const next = polygonPoints.filter((_, index) => index !== selectedPolyVertex);
      if (isValidFloorPolygon(next)) {
        onPolygonEditStart();
        onPolygonPointsChange(next);
        onPolygonApply(next);
        setSelectedPolyVertex(null);
      }
      return;
    }
    if (stageMode !== 'compare') return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setComparePosition((p) => Math.max(0, p - 3));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setComparePosition((p) => Math.min(100, p + 3));
    }
  };

  const handleCanvasWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    setZoom((current) => Math.min(3, Math.max(1, current + (event.deltaY < 0 ? 0.1 : -0.1))));
  };

  const resetCanvasView = () => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
    setIsPanMode(false);
  };

  const quadPolygonPointsAttr = quad.map((p) => `${p.x * 100},${p.y * 100}`).join(' ');
  const customPolygonAttr = polygonPoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ');

  return (
    <div className="viz-stage-wrap">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="viz-sr-only"
        onChange={handleFileChange}
      />

      {!room ? (
        <div
          className={`viz-upload-zone${isDragOver ? ' is-drag-over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          <div className="viz-upload-zone__inner">
            <div className="viz-upload-zone__icon" aria-hidden="true">
              <Upload size={26} strokeWidth={1.5} />
            </div>
            <p className="eyebrow">Step 01 · Upload Your Space</p>
            <h2>Preview Krishna Enterprises carpets in your actual room.</h2>
            <p className="viz-upload-zone__copy">
              Drag &amp; drop a photo of your living room, bedroom, office, or hotel suite — or choose a file from your device.
            </p>

            <div className="viz-upload-zone__actions">
              <button
                type="button"
                className="button button--dark"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoadingRoom}
              >
                <ImagePlus size={16} />
                {isLoadingRoom ? 'Optimizing image...' : 'Upload Room Photo'}
              </button>
            </div>

            <p className="viz-upload-zone__formats">
              Supports JPG, PNG, WEBP · Max 15 MB · Automatically optimized in-browser
            </p>

            {uploadError && (
              <div className="viz-error-banner" role="alert">
                {uploadError}
              </div>
            )}

            <div className="viz-privacy-pill">
              <ShieldCheck size={14} />
              <span>Private by design: your room photo is processed locally and never uploaded to a server.</span>
            </div>

            <div className="viz-sample-rooms">
              <span className="viz-sample-rooms__label">Or start immediately with a sample room</span>
              <div className="viz-sample-rooms__grid">
                {SAMPLE_ROOM_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="viz-sample-card"
                    onClick={() => onSelectSampleRoom(preset)}
                    disabled={isLoadingRoom}
                  >
                    <img src={preset.src} alt={`${preset.label} sample`} loading="lazy" />
                    <div>
                      <strong>{preset.label}</strong>
                      <span>{preset.roomType}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="viz-workspace-card">
          {/* Room Info & Photo Actions Bar */}
          <div className="viz-stage-header">
            <div className="viz-room-preview-chip">
              <img src={room.previewDataUrl} alt="Uploaded room thumbnail" />
              <div>
                <strong>{roomMeta?.name ?? 'Room photo'}</strong>
                <span>
                  {roomMeta?.isSample ? 'Sample room · ' : 'Uploaded photo · '}
                  {room.naturalWidth} × {room.naturalHeight}px
                </span>
              </div>
            </div>

            <div className="viz-stage-header__actions">
              <button
                type="button"
                className="viz-chip-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoadingRoom}
              >
                <Upload size={14} />
                Replace photo
              </button>
              <button
                type="button"
                className="viz-chip-btn viz-chip-btn--danger"
                onClick={onRemoveRoom}
                aria-label="Remove room photo"
              >
                <Trash2 size={14} />
                Remove
              </button>
            </div>
          </div>

          {uploadError && (
            <div className="viz-error-banner viz-error-banner--inline" role="alert">
              {uploadError}
            </div>
          )}

          {/* Stage Tool Mode Switcher */}
          <div className="viz-mode-bar" role="toolbar" aria-label="Floor placement and inspection tools">
            <button
              type="button"
              className={`viz-mode-btn${stageMode === 'corners' ? ' is-active' : ''}`}
              onClick={() => onStageModeChange('corners')}
              aria-pressed={stageMode === 'corners'}
            >
              <Move size={14} />
              <span>Edit Floor Selection</span>
            </button>

            <button
              type="button"
              className={`viz-mode-btn${stageMode === 'preview' ? ' is-active' : ''}`}
              onClick={() => onStageModeChange('preview')}
              aria-pressed={stageMode === 'preview'}
            >
              <Eye size={14} />
              <span>Preview Carpet</span>
            </button>

            <button
              type="button"
              className={`viz-mode-btn${stageMode === 'tap-floor' ? ' is-active' : ''}`}
              onClick={() => onStageModeChange('tap-floor')}
              aria-pressed={stageMode === 'tap-floor'}
            >
              <Crosshair size={14} />
              <span>Tap Floor to Detect</span>
            </button>

            <button
              type="button"
              className={`viz-mode-btn${stageMode === 'polygon' ? ' is-active' : ''}`}
              onClick={() => onStageModeChange('polygon')}
              aria-pressed={stageMode === 'polygon'}
            >
              <Pentagon size={14} />
              <span>Edit Floor Boundary</span>
            </button>

            <button
              type="button"
              className={`viz-mode-btn${stageMode === 'furniture-brush' ? ' is-active' : ''}`}
              onClick={() => onStageModeChange('furniture-brush')}
              aria-pressed={stageMode === 'furniture-brush'}
            >
              <Brush size={14} />
              <span>Keep Furniture</span>
            </button>

            <button
              type="button"
              className={`viz-mode-btn${stageMode === 'compare' ? ' is-active' : ''}`}
              onClick={() => {
                setComparePosition(50);
                onStageModeChange('compare');
              }}
              aria-pressed={stageMode === 'compare'}
            >
              <Columns2 size={14} />
              <span>Before / After</span>
            </button>
          </div>

          {/* Contextual Hint & Selection UX Controls */}
          {stageMode === 'corners' && (
            <div className="viz-context-hint viz-context-hint--actions">
              <span className="viz-selection-status">
                <CheckCircle2 size={14} />
                4 perspective corners · Drag to refine the floor plane
              </span>
              <div className="viz-context-hint__btns">
                <button
                  type="button"
                  className="viz-mini-btn"
                  onClick={onUndoQuad}
                  disabled={!canUndoQuad}
                  title="Undo floor corner adjustment"
                >
                  <Undo2 size={13} /> Undo
                </button>
                <button
                  type="button"
                  className="viz-mini-btn"
                  onClick={onRedoQuad}
                  disabled={!canRedoQuad}
                  title="Redo floor corner adjustment"
                >
                  <Redo2 size={13} /> Redo
                </button>
                <button
                  type="button"
                  className="viz-mini-btn"
                  onClick={onResetSelection}
                >
                  <RotateCcw size={13} /> Reset Selection
                </button>
                <button
                  type="button"
                  className="viz-mini-btn viz-mini-btn--primary"
                  onClick={onConfirmFloor}
                  disabled={isDetectingFloor}
                >
                  <CheckCircle2 size={13} /> Confirm Floor
                </button>
              </div>
            </div>
          )}

          {stageMode === 'preview' && (
            <div className="viz-context-hint viz-context-hint--actions">
              <span>
                Floor selection confirmed for <strong>{selectedCarpetName}</strong>. Drag inside the carpet to nudge position.
              </span>
              <div className="viz-context-hint__btns">
                <button
                  type="button"
                  className="viz-mini-btn"
                  onClick={() => onStageModeChange('corners')}
                >
                  <Edit3 size={13} /> Edit Selection
                </button>
              </div>
            </div>
          )}

          {stageMode === 'tap-floor' && (
            <div className="viz-context-hint">
              <span>
                Click or tap directly on an unobstructed area of your floor to estimate its color &amp; edge boundary.
              </span>
              {detectionMessage && <strong className="viz-context-hint__status">{detectionMessage}</strong>}
            </div>
          )}

          {stageMode === 'polygon' && (
            <div className="viz-context-hint viz-context-hint--actions">
              <span>
                {polygonActive
                  ? `${polygonPoints.length} boundary points · Drag points to correct the selected floor region.`
                  : `Click the floor boundary to place points (${polygonPoints.length} placed, minimum 4).`}
              </span>
              <div className="viz-context-hint__btns">
                <button
                  type="button"
                  className={`viz-mini-btn${isAddingBoundaryPoint ? ' is-active' : ''}`}
                  onClick={() => setIsAddingBoundaryPoint((active) => !active)}
                  disabled={isDetectingFloor}
                  title="Click an edge on the image to insert a boundary point"
                >
                  <Pentagon size={13} /> {isAddingBoundaryPoint ? 'Click boundary…' : 'Add Point'}
                </button>
                <button
                  type="button"
                  className="viz-mini-btn"
                  onClick={() => {
                    if (selectedPolyVertex === null || polygonPoints.length <= 4) return;
                    const next = polygonPoints.filter((_, index) => index !== selectedPolyVertex);
                    if (!isValidFloorPolygon(next)) return;
                    onPolygonEditStart();
                    onPolygonPointsChange(next);
                    onPolygonApply(next);
                    setSelectedPolyVertex(null);
                  }}
                  disabled={isDetectingFloor || selectedPolyVertex === null || polygonPoints.length <= 4}
                  title="Remove the selected point (minimum 4 points)"
                >
                  <Trash2 size={13} /> Remove Point
                </button>
                <button type="button" className="viz-mini-btn" onClick={onUndoBoundary} disabled={isDetectingFloor || !canUndoBoundary}>
                  <Undo2 size={13} /> Undo
                </button>
                <button type="button" className="viz-mini-btn" onClick={onRedoBoundary} disabled={isDetectingFloor || !canRedoBoundary}>
                  <Redo2 size={13} /> Redo
                </button>
                <button type="button" className="viz-mini-btn" onClick={onPolygonClear} disabled={isDetectingFloor}>
                  <RotateCcw size={13} /> Reset
                </button>
                <button
                  type="button"
                  className="viz-mini-btn viz-mini-btn--primary"
                  onClick={onConfirmFloor}
                  disabled={isDetectingFloor || !isValidFloorPolygon(polygonPoints)}
                >
                  <CheckCircle2 size={13} /> Confirm Floor
                </button>
                <span className="viz-zoom-tools" aria-label="Floor editor zoom controls">
                  <button
                    type="button"
                    className="viz-mini-btn"
                    onClick={() => setZoom((current) => Math.max(1, current - 0.2))}
                    disabled={zoom <= 1}
                    aria-label="Zoom out"
                  >−</button>
                  <span>{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    className="viz-mini-btn"
                    onClick={() => setZoom((current) => Math.min(3, current + 0.2))}
                    disabled={zoom >= 3}
                    aria-label="Zoom in"
                  >+</button>
                  <button type="button" className="viz-mini-btn" onClick={resetCanvasView}>Fit</button>
                  <button
                    type="button"
                    className={`viz-mini-btn${isPanMode ? ' is-active' : ''}`}
                    onClick={() => setIsPanMode((active) => !active)}
                    disabled={zoom <= 1}
                    aria-pressed={isPanMode}
                  ><Move size={13} /> Pan</button>
                </span>
              </div>
            </div>
          )}

          {stageMode === 'furniture-brush' && (
            <div className="viz-context-hint viz-context-hint--actions">
              <div className="viz-brush-controls">
                <button
                  type="button"
                  className={`viz-mini-btn${brushAction === 'keep-furniture' ? ' is-active' : ''}`}
                  onClick={() => onBrushActionChange('keep-furniture')}
                >
                  <Eraser size={13} /> Keep Furniture
                </button>
                <button
                  type="button"
                  className={`viz-mini-btn${brushAction === 'restore-carpet' ? ' is-active' : ''}`}
                  onClick={() => onBrushActionChange('restore-carpet')}
                >
                  <Brush size={13} /> Restore Carpet
                </button>
                <label className="viz-brush-size">
                  <span>Brush</span>
                  <input
                    type="range"
                    min={10}
                    max={64}
                    value={brushSize}
                    onChange={(e) => onBrushSizeChange(Number(e.target.value))}
                  />
                </label>
                {canUndoBrush && (
                  <button type="button" className="viz-mini-btn" onClick={onBrushUndo}>
                    <Undo2 size={13} /> Undo
                  </button>
                )}
              </div>
            </div>
          )}

          {stageMode === 'compare' && (
            <div className="viz-context-hint viz-context-hint--actions">
              <span>Drag the divider across the room to compare the original floor with {selectedCarpetName}.</span>
              <button
                type="button"
                className="viz-mini-btn"
                onClick={() => setComparePosition(50)}
              >
                <RotateCcw size={13} /> Center Split
              </button>
            </div>
          )}

          {/* Outer letterbox background with exact aspect-fitted interactive image box inside */}
          <div ref={outerContainerRef} className="viz-canvas-outer">
            <div
              ref={stageBoxRef}
              className={`viz-canvas-frame viz-canvas-frame--${stageMode}`}
              style={
                fittedSize
                  ? { width: `${fittedSize.width}px`, height: `${fittedSize.height}px` }
                  : undefined
              }
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={endPointerInteractions}
              onPointerCancel={endPointerInteractions}
              onWheel={handleCanvasWheel}
              onKeyDown={handleCompareKeyDown}
              role={stageMode === 'compare' ? 'slider' : undefined}
              tabIndex={stageMode === 'compare' ? 0 : undefined}
              aria-label={
                stageMode === 'compare'
                  ? `Before and after comparison for ${selectedCarpetName}`
                  : 'Interactive room carpet preview'
              }
              aria-valuemin={stageMode === 'compare' ? 0 : undefined}
              aria-valuemax={stageMode === 'compare' ? 100 : undefined}
              aria-valuenow={stageMode === 'compare' ? Math.round(comparePosition) : undefined}
            >
              <div
                className="viz-canvas-content"
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
                }}
              >
              <canvas ref={canvasRef} className="viz-canvas" />

              {/* Before/After Original Room Overlay */}
              {stageMode === 'compare' && (
                <>
                  <div
                    className="viz-compare-before"
                    style={{ clipPath: `inset(0 ${100 - comparePosition}% 0 0)` }}
                    aria-hidden="true"
                  >
                    <img src={room.previewDataUrl} alt="" draggable={false} />
                  </div>
                  <span className="viz-compare-badge viz-compare-badge--before">Original Room</span>
                  <span className="viz-compare-badge viz-compare-badge--after">{selectedCarpetName}</span>
                  <span className="viz-compare-divider" style={{ left: `${comparePosition}%` }}>
                    <span className="viz-compare-handle" aria-hidden="true">
                      <span />
                      <span />
                    </span>
                  </span>
                </>
              )}

              {/* Perspective Quad Handles Overlay */}
              {stageMode === 'corners' && (
                <div className="viz-overlay">
                  <svg className="viz-overlay__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polygon
                      points={quadPolygonPointsAttr}
                      className="viz-quad-outline"
                    />
                  </svg>
                  {quad.map((pt, idx) => (
                    <button
                      key={CORNER_LABELS[idx]}
                      type="button"
                      className={`viz-corner-handle${activeCorner === idx ? ' is-dragging' : ''}`}
                      style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
                      onPointerDown={(e) => handleCornerPointerDown(idx, e)}
                      aria-label={`Drag ${CORNER_LABELS[idx]} floor corner`}
                      title={CORNER_LABELS[idx]}
                    >
                      <span>{idx + 1}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Custom Polygon Clipping Overlay */}
              {stageMode === 'polygon' && (
                <div className="viz-overlay">
                  {polygonPoints.length >= 2 && (
                    <svg className="viz-overlay__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {polygonActive && polygonPoints.length >= 3 ? (
                        <polygon points={customPolygonAttr} className="viz-quad-outline viz-quad-outline--poly" />
                      ) : (
                        <polyline points={customPolygonAttr} className="viz-poly-line" />
                      )}
                    </svg>
                  )}
                  {polygonPoints.map((pt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`viz-corner-handle viz-corner-handle--poly${activePolyVertex === idx ? ' is-dragging' : ''}${selectedPolyVertex === idx ? ' is-selected' : ''}`}
                      style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
                      onPointerDown={(e) => handlePolyVertexPointerDown(idx, e)}
                      aria-label={`Floor boundary point ${idx + 1}`}
                    >
                      <span />
                    </button>
                  ))}
                </div>
              )}

              {/* Furniture Brush Cursor Guide */}
              {stageMode === 'furniture-brush' && pointerNormalized && (
                <div
                  className={`viz-brush-cursor${brushAction === 'restore-carpet' ? ' is-restore' : ''}`}
                  style={{
                    left: `${pointerNormalized.x * 100}%`,
                    top: `${pointerNormalized.y * 100}%`,
                    width: `${brushSize * 1.4}px`,
                    height: `${brushSize * 1.4}px`,
                  }}
                  aria-hidden="true"
                />
              )}

              {/* Loading Carpet Texture Indicator */}
              {isLoadingCarpet && (
                <div className="viz-loading-pill" role="status">
                  Applying carpet texture…
                </div>
              )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
