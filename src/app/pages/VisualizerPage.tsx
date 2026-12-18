import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Sparkles } from 'lucide-react';
import {
  CARPET_SWATCH_QUADS,
  carpetCatalog,
  type CarpetItem,
  type CarpetSpaceCategory,
  type SampleRoomPreset,
} from '../../data/carpetCatalog';
import {
  defaultFloorQuad,
  detectFloorRegion,
  isValidFloorPolygon,
  loadCarpetTexture,
  loadOptimizedRoomFromFile,
  loadOptimizedRoomFromUrl,
  paintBrushStroke,
  rasterizePolygonMask,
  segmentFloorRegion,
  type CarpetRenderParams,
  type FloorQuad,
  type Point2D,
  type RoomImageBuffer,
} from '../../utils/perspectiveEngine';
import {
  RoomCanvasStage,
  type BrushAction,
  type StageMode,
} from '../components/visualizer/RoomCanvasStage';
import { CarpetCollectionPanel } from '../components/visualizer/CarpetCollectionPanel';
import { VisualizerControls } from '../components/visualizer/VisualizerControls';
import { SaveEnquireBar } from '../components/visualizer/SaveEnquireBar';

const INITIAL_RENDER_PARAMS: CarpetRenderParams = {
  fitMode: 'wall-to-wall',
  carpetWidth: 0.72,
  carpetLength: 0.74,
  offsetX: 0,
  offsetY: 0,
  rotationDeg: 0,
  textureScale: 1.35,
  shadowBlend: 78,
  opacity: 100,
  brightness: 0,
  contrast: 0,
  quality: 'high',
};

type FloorDetectionKind = 'semantic' | 'uncertain' | 'assisted' | 'sample';

function cloneQuad(q: FloorQuad): FloorQuad {
  return q.map((p) => ({ x: p.x, y: p.y })) as FloorQuad;
}

export function VisualizerPage() {
  const [searchParams] = useSearchParams();
  const initialCarpetId = Number(searchParams.get('carpet'));
  const initialCarpet =
    carpetCatalog.find((c) => c.id === initialCarpetId) ?? carpetCatalog[0];

  const [room, setRoom] = useState<RoomImageBuffer | null>(null);
  const [roomMeta, setRoomMeta] = useState<{ name: string; isSample: boolean } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isLoadingRoom, setIsLoadingRoom] = useState(false);

  const [activeCategory, setActiveCategory] = useState<CarpetSpaceCategory>('All Carpets');
  const [selectedCarpetId, setSelectedCarpetId] = useState<number>(initialCarpet.id);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number>(0);
  const [carpetTexture, setCarpetTexture] = useState<ImageData | null>(null);
  const [isLoadingCarpet, setIsLoadingCarpet] = useState(false);

  const [quad, setQuad] = useState<FloorQuad>(defaultFloorQuad);
  const [defaultPresetQuad, setDefaultPresetQuad] = useState<FloorQuad>(defaultFloorQuad);
  const quadHistoryRef = useRef<FloorQuad[]>([]);
  const quadFutureRef = useRef<FloorQuad[]>([]);
  const [canUndoQuad, setCanUndoQuad] = useState(false);
  const [canRedoQuad, setCanRedoQuad] = useState(false);

  const [polygonPoints, setPolygonPoints] = useState<Point2D[]>([]);
  const [polygonActive, setPolygonActive] = useState(false);
  const [polygonMask, setPolygonMask] = useState<Uint8Array | null>(null);
  const [defaultBoundaryPoints, setDefaultBoundaryPoints] = useState<Point2D[]>(
    () => defaultFloorQuad(),
  );
  const boundaryHistoryRef = useRef<Point2D[][]>([]);
  const boundaryFutureRef = useRef<Point2D[][]>([]);
  const [canUndoBoundary, setCanUndoBoundary] = useState(false);
  const [canRedoBoundary, setCanRedoBoundary] = useState(false);

  const [autoFloorMask, setAutoFloorMask] = useState<Uint8Array | null>(null);
  const [useAutoFloorMask, setUseAutoFloorMask] = useState(false);
  const [detectionMessage, setDetectionMessage] = useState<string | null>(null);
  const [isDetectingFloor, setIsDetectingFloor] = useState(false);
  const [floorDetectionKind, setFloorDetectionKind] = useState<FloorDetectionKind>('assisted');
  const [hasUserAdjustedBoundary, setHasUserAdjustedBoundary] = useState(false);
  const detectionRequestRef = useRef(0);

  const [brushMask, setBrushMask] = useState<Uint8Array | null>(null);
  const [brushAction, setBrushAction] = useState<BrushAction>('keep-furniture');
  const [brushSize, setBrushSize] = useState(28);
  const brushHistoryRef = useRef<Uint8Array[]>([]);
  const [canUndoBrush, setCanUndoBrush] = useState(false);

  const [stageMode, setStageMode] = useState<StageMode>('corners');
  const [renderParams, setRenderParams] = useState<CarpetRenderParams>(() => ({
    ...INITIAL_RENDER_PARAMS,
    fitMode: initialCarpet.defaultFitMode,
  }));
  const [isDownloading, setIsDownloading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureCacheRef = useRef<Map<string, ImageData>>(new Map());

  const selectedCarpet = useMemo(
    () => carpetCatalog.find((item) => item.id === selectedCarpetId) ?? carpetCatalog[0],
    [selectedCarpetId],
  );

  const activeTextureUrl =
    selectedCarpet.images[selectedVariantIndex] ?? selectedCarpet.images[0];

  const syncQuadHistoryFlags = useCallback(() => {
    setCanUndoQuad(quadHistoryRef.current.length > 0);
    setCanRedoQuad(quadFutureRef.current.length > 0);
  }, []);

  const pushQuadSnapshot = useCallback(
    (snapshot: FloorQuad) => {
      quadHistoryRef.current = [...quadHistoryRef.current.slice(-24), cloneQuad(snapshot)];
      quadFutureRef.current = [];
      syncQuadHistoryFlags();
    },
    [syncQuadHistoryFlags],
  );

  const syncBoundaryHistoryFlags = useCallback(() => {
    setCanUndoBoundary(boundaryHistoryRef.current.length > 0);
    setCanRedoBoundary(boundaryFutureRef.current.length > 0);
  }, []);

  const pushBoundarySnapshot = useCallback((points: Point2D[]) => {
    boundaryHistoryRef.current = [
      ...boundaryHistoryRef.current.slice(-24),
      points.map((point) => ({ ...point })),
    ];
    boundaryFutureRef.current = [];
    syncBoundaryHistoryFlags();
  }, [syncBoundaryHistoryFlags]);

  const applyBoundaryPoints = useCallback((points: Point2D[]) => {
    if (!room || !isValidFloorPolygon(points)) return;
    setPolygonPoints(points);
    setPolygonMask(rasterizePolygonMask(points, room.width, room.height));
    setPolygonActive(true);
    setUseAutoFloorMask(false);
  }, [room]);

  const handleUndoBoundary = () => {
    const history = boundaryHistoryRef.current;
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    boundaryHistoryRef.current = history.slice(0, -1);
    boundaryFutureRef.current = [...boundaryFutureRef.current, polygonPoints.map((point) => ({ ...point }))];
    applyBoundaryPoints(previous);
    syncBoundaryHistoryFlags();
  };

  const handleRedoBoundary = () => {
    const future = boundaryFutureRef.current;
    if (future.length === 0) return;
    const next = future[future.length - 1];
    boundaryFutureRef.current = future.slice(0, -1);
    boundaryHistoryRef.current = [...boundaryHistoryRef.current, polygonPoints.map((point) => ({ ...point }))];
    applyBoundaryPoints(next);
    syncBoundaryHistoryFlags();
  };

  const handleUndoQuad = () => {
    const history = quadHistoryRef.current;
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    quadHistoryRef.current = history.slice(0, -1);
    quadFutureRef.current = [...quadFutureRef.current, cloneQuad(quad)];
    setQuad(prev);
    setPolygonPoints(prev.map((point) => ({ ...point })));
    if (room) setPolygonMask(rasterizePolygonMask(prev, room.width, room.height));
    syncQuadHistoryFlags();
  };

  const handleRedoQuad = () => {
    const future = quadFutureRef.current;
    if (future.length === 0) return;
    const next = future[future.length - 1];
    quadFutureRef.current = future.slice(0, -1);
    quadHistoryRef.current = [...quadHistoryRef.current, cloneQuad(quad)];
    setQuad(next);
    setPolygonPoints(next.map((point) => ({ ...point })));
    if (room) setPolygonMask(rasterizePolygonMask(next, room.width, room.height));
    syncQuadHistoryFlags();
  };

  const handleQuadChange = (next: FloorQuad) => {
    setQuad(next);
    const boundary = next.map((point) => ({ ...point }));
    setPolygonPoints(boundary);
    if (room) setPolygonMask(rasterizePolygonMask(boundary, room.width, room.height));
    setPolygonActive(true);
    setUseAutoFloorMask(false);
    setHasUserAdjustedBoundary(true);
    setDetectionMessage('User-adjusted four-corner floor selection. Review the boundary before confirming.');
  };

  // Load, rectify pure carpet swatch, and cache texture
  useEffect(() => {
    let cancelled = false;
    const cached = textureCacheRef.current.get(activeTextureUrl);
    if (cached) {
      setCarpetTexture(cached);
      return;
    }

    setIsLoadingCarpet(true);
    const swatchQuad = CARPET_SWATCH_QUADS[activeTextureUrl];
    loadCarpetTexture(activeTextureUrl, swatchQuad)
      .then((textureData) => {
        if (cancelled) return;
        textureCacheRef.current.set(activeTextureUrl, textureData);
        setCarpetTexture(textureData);
      })
      .catch(() => {
        if (!cancelled) {
          setUploadError('Could not load the selected carpet texture. Please try another finish.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCarpet(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTextureUrl]);

  const performFloorDetection = useCallback(async (
    target: RoomImageBuffer,
    isInitial = false,
    baseQuad: FloorQuad = defaultFloorQuad(),
  ) => {
    const requestId = ++detectionRequestRef.current;
    setIsDetectingFloor(true);
    setDetectionMessage('Detecting floor… Loading the on-device segmentation model. Your photo stays on this device.');

    let semanticDetection = null;
    try {
      semanticDetection = await segmentFloorRegion(target);
    } catch {
      // The public model may be unavailable or unsupported; use the clearly labeled local assist.
    }
    if (requestId !== detectionRequestRef.current) return;

    const detection = semanticDetection ?? detectFloorRegion(target);
    const semantic = detection.source === 'semantic';
    const reliableSemanticBoundary =
      semantic && detection.confidence !== 'low' && isValidFloorPolygon(detection.boundaryPoints);
    const detectedQuad = reliableSemanticBoundary
      ? detection.suggestedQuad
      : baseQuad;
    const suggestedBoundary = reliableSemanticBoundary
      ? detection.boundaryPoints
      : baseQuad.map((point) => ({ ...point }));
    const boundary = isValidFloorPolygon(suggestedBoundary)
      ? suggestedBoundary
      : baseQuad.map((point) => ({ ...point }));
    setFloorDetectionKind(
      semantic ? (reliableSemanticBoundary ? 'semantic' : 'uncertain') : 'assisted',
    );
    setHasUserAdjustedBoundary(false);

    if (!isInitial) {
      pushQuadSnapshot(quad);
      pushBoundarySnapshot(polygonPoints);
    }
    setQuad(detectedQuad);
    setDefaultPresetQuad(detectedQuad);
    setDefaultBoundaryPoints(boundary.map((point) => ({ ...point })));
    setPolygonPoints(boundary);
    setPolygonActive(true);
    setPolygonMask(rasterizePolygonMask(boundary, target.width, target.height));
    setAutoFloorMask(detection.mask);
    setUseAutoFloorMask(reliableSemanticBoundary);
    setStageMode(reliableSemanticBoundary ? 'polygon' : 'corners');

    if (reliableSemanticBoundary) {
      setDetectionMessage(
        `Floor detected — review boundaries. On-device ADE20K segmentation found about ${Math.round(detection.coverageRatio * 100)}% floor coverage; edit points for furniture or missed edges.`,
      );
    } else {
      setDetectionMessage(
        `Manual correction required. ${semantic ? 'The semantic floor result was uncertain. ' : 'On-device semantic segmentation was unavailable or inconclusive; '}` +
          `Showing an assisted color/edge estimate (${Math.round(detection.coverageRatio * 100)}% estimated coverage), not an AI result. Adjust the boundary before confirming.`,
      );
    }
    setIsDetectingFloor(false);
  }, [polygonPoints, pushBoundarySnapshot, pushQuadSnapshot, quad]);

  const initializeRoomSession = useCallback(
    (loaded: RoomImageBuffer, name: string, isSample: boolean, fallbackQuad?: FloorQuad) => {
      const baseQuad = fallbackQuad ?? defaultFloorQuad();
      detectionRequestRef.current++;
      setRoom(loaded);
      setRoomMeta({ name, isSample });
      setDefaultPresetQuad(baseQuad);
      setQuad(baseQuad);
      setDefaultBoundaryPoints(baseQuad.map((point) => ({ ...point })));
      quadHistoryRef.current = [];
      quadFutureRef.current = [];
      boundaryHistoryRef.current = [];
      boundaryFutureRef.current = [];
      syncQuadHistoryFlags();
      syncBoundaryHistoryFlags();
      setPolygonPoints(baseQuad.map((point) => ({ ...point })));
      setPolygonActive(true);
      setPolygonMask(rasterizePolygonMask(baseQuad, loaded.width, loaded.height));
      setBrushMask(null);
      brushHistoryRef.current = [];
      setCanUndoBrush(false);
      setStageMode(isSample ? 'corners' : 'polygon');
      setAutoFloorMask(null);
      setUseAutoFloorMask(false);
      setUploadError(null);

      if (isSample) {
        setFloorDetectionKind('sample');
        setHasUserAdjustedBoundary(false);
        setDetectionMessage('Curated sample-room perspective loaded. Review the floor boundary before confirming.');
        setIsDetectingFloor(false);
      } else {
        void performFloorDetection(loaded, true, baseQuad);
      }
    },
    [performFloorDetection, syncBoundaryHistoryFlags, syncQuadHistoryFlags],
  );

  const handleUploadFile = async (file: File) => {
    setUploadError(null);
    setIsLoadingRoom(true);
    try {
      const loaded = await loadOptimizedRoomFromFile(file);
      initializeRoomSession(loaded, file.name, false);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not process this image. Please try another file.',
      );
    } finally {
      setIsLoadingRoom(false);
    }
  };

  const handleSelectSampleRoom = async (preset: SampleRoomPreset) => {
    setUploadError(null);
    setIsLoadingRoom(true);
    try {
      const loaded = await loadOptimizedRoomFromUrl(preset.src);
      initializeRoomSession(loaded, preset.label, true, preset.suggestedQuad);
    } catch {
      setUploadError('Could not load sample room image. Please try uploading your own photo.');
    } finally {
      setIsLoadingRoom(false);
    }
  };

  const handleRemoveRoom = () => {
    detectionRequestRef.current++;
    setIsDetectingFloor(false);
    setRoom(null);
    setRoomMeta(null);
    quadHistoryRef.current = [];
    quadFutureRef.current = [];
    syncQuadHistoryFlags();
    setAutoFloorMask(null);
    setUseAutoFloorMask(false);
    setPolygonPoints([]);
    setPolygonActive(false);
    setPolygonMask(null);
    boundaryHistoryRef.current = [];
    boundaryFutureRef.current = [];
    syncBoundaryHistoryFlags();
    setBrushMask(null);
    brushHistoryRef.current = [];
    setCanUndoBrush(false);
    setDetectionMessage(null);
    setUploadError(null);
  };

  const handleAutoDetectFloor = () => {
    if (!room || isDetectingFloor) return;
    void performFloorDetection(room);
  };

  const handleTapFloorDetect = (point: Point2D) => {
    if (!room) return;
    const detection = detectFloorRegion(room, point);
    setAutoFloorMask(detection.mask);
    const boundary = isValidFloorPolygon(detection.boundaryPoints)
      ? detection.boundaryPoints
      : detection.suggestedQuad;
    setFloorDetectionKind(detection.confidence === 'low' ? 'uncertain' : 'assisted');
    setHasUserAdjustedBoundary(false);
    if (detection.confidence === 'low') {
      setUseAutoFloorMask(false);
      setDetectionMessage(
        'That spot had limited color continuity. Try tapping an open, well-lit area of the floor or adjust the 4 corners.',
      );
    } else {
      pushQuadSnapshot(quad);
      pushBoundarySnapshot(polygonPoints);
      setUseAutoFloorMask(false);
      setQuad(detection.suggestedQuad);
      setPolygonPoints(boundary);
      setPolygonActive(true);
      setPolygonMask(rasterizePolygonMask(boundary, room.width, room.height));
      setStageMode('polygon');
      setDetectionMessage(
        `Assisted floor sample (~${Math.round(detection.coverageRatio * 100)}% area; not semantic AI). Review and adjust the boundary before confirming.`,
      );
    }
  };

  const handlePolygonApply = (points: Point2D[]) => {
    if (!room || !isValidFloorPolygon(points)) return;
    const mask = rasterizePolygonMask(points, room.width, room.height);
    setPolygonMask(mask);
    setPolygonActive(true);
    setUseAutoFloorMask(false);
    setHasUserAdjustedBoundary(true);
    setDetectionMessage(
      `User-adjusted floor boundary (${floorDetectionKind === 'semantic' ? 'started from on-device segmentation' : floorDetectionKind === 'sample' ? 'sample-room preset' : 'assisted/manual estimate'}).`,
    );
  };

  const handlePolygonClear = () => {
    if (!room || !isValidFloorPolygon(defaultBoundaryPoints)) return;
    pushBoundarySnapshot(polygonPoints);
    applyBoundaryPoints(defaultBoundaryPoints);
    setQuad(cloneQuad(defaultPresetQuad));
    setHasUserAdjustedBoundary(false);
    setDetectionMessage('Floor boundary reset to the original detected/manual selection.');
  };

  const handleConfirmFloor = () => {
    if (isDetectingFloor) return;
    setStageMode('preview');
    const source = floorDetectionKind === 'semantic'
      ? 'on-device semantic detection'
      : floorDetectionKind === 'sample'
        ? 'curated sample-room perspective'
        : floorDetectionKind === 'uncertain'
          ? 'uncertain detection with your manual review'
          : 'an assisted/manual estimate, not an AI result';
    setDetectionMessage(
      `Floor selection confirmed — ${hasUserAdjustedBoundary ? 'user-adjusted boundary based on ' : 'reviewed '}${source}. Choose a carpet to preview it on the selected floor.`,
    );
  };

  const handleBrushStart = () => {
    if (!room) return;
    const current = brushMask ?? new Uint8Array(room.width * room.height).fill(255);
    brushHistoryRef.current = [...brushHistoryRef.current.slice(-14), new Uint8Array(current)];
    setCanUndoBrush(true);
    if (!brushMask) {
      setBrushMask(current);
    }
  };

  const handleBrushPaint = (from: Point2D, to: Point2D) => {
    if (!room) return;
    setBrushMask((prev) => {
      const next = prev ? new Uint8Array(prev) : new Uint8Array(room.width * room.height).fill(255);
      paintBrushStroke(
        next,
        room.width,
        room.height,
        from,
        to,
        brushSize,
        brushAction === 'keep-furniture' ? 0 : 255,
      );
      return next;
    });
  };

  const handleBrushUndo = () => {
    const history = brushHistoryRef.current;
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    brushHistoryRef.current = history.slice(0, -1);
    setBrushMask(previous);
    setCanUndoBrush(brushHistoryRef.current.length > 0);
  };

  const handleSelectCarpet = (carpet: CarpetItem, variantIndex = 0) => {
    setSelectedCarpetId(carpet.id);
    setSelectedVariantIndex(variantIndex);
    setRenderParams((prev) => ({
      ...prev,
      fitMode: carpet.id === 5 ? 'area-rug' : prev.fitMode,
    }));
  };

  const handleResetSelection = () => {
    pushQuadSnapshot(quad);
    pushBoundarySnapshot(polygonPoints);
    setQuad(cloneQuad(defaultPresetQuad));
    applyBoundaryPoints(defaultBoundaryPoints);
    setUseAutoFloorMask(false);
    setHasUserAdjustedBoundary(false);
    setDetectionMessage('Floor selection reset to its original detected/manual boundary.');
  };

  const handleResetPreview = () => {
    pushQuadSnapshot(quad);
    setQuad(cloneQuad(defaultPresetQuad));
    setRenderParams({
      ...INITIAL_RENDER_PARAMS,
      fitMode: selectedCarpet.defaultFitMode,
    });
    setPolygonPoints(defaultBoundaryPoints.map((point) => ({ ...point })));
    setPolygonActive(true);
    if (room && isValidFloorPolygon(defaultBoundaryPoints)) {
      setPolygonMask(rasterizePolygonMask(defaultBoundaryPoints, room.width, room.height));
    } else {
      setPolygonMask(null);
    }
    setBrushMask(null);
    brushHistoryRef.current = [];
    setCanUndoBrush(false);
    setUseAutoFloorMask(false);
    setHasUserAdjustedBoundary(false);
    setDetectionMessage('Floor boundary reset. Review the selection before confirming.');
    setStageMode('corners');
  };

  const handleDownloadPreview = () => {
    const canvas = canvasRef.current;
    if (!canvas || !room) return;
    setIsDownloading(true);
    canvas.toBlob(
      (blob) => {
        setIsDownloading(false);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const slug = selectedCarpet.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        link.href = url;
        link.download = `krishna-enterprises-${slug}-preview.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      'image/png',
      0.95,
    );
  };

  return (
    <main className="viz-page">
      {/* Studio Editorial Header */}
      <section className="viz-hero-band">
        <div className="section-shell viz-hero-band__inner">
          <div>
            <p className="eyebrow">Krishna Enterprises · Room Studio</p>
            <h1>See Your Carpet in Your Space</h1>
          </div>
          <p className="viz-hero-band__copy">
            Upload your room and discover how our carpets transform your interiors. Adjust the floor
            perspective, compare your original and preview, and keep the photo on your device.
          </p>
        </div>
      </section>

      <section className="viz-ai-disclosure" aria-label="Image generation availability">
        <div className="viz-ai-disclosure__inner">
          <div>
            <p className="eyebrow">AI image generation is not configured</p>
            <p>
              This studio creates a local carpet preview rather than an AI-generated room image.
              Floor segmentation runs in your browser when available; the room photo is never
              uploaded, though the model may be downloaded from its public model host on first use.
            </p>
          </div>
          <span>PRIVATE · ON-DEVICE PREVIEW</span>
        </div>
      </section>

      {/* Main Split Workspace */}
      <section className="viz-studio-section">
        <div className="viz-studio-shell">
          <div className="viz-workspace-grid">
            {/* Left: Large Interactive Room Preview + Controls */}
            <div className="viz-left-column">
              <RoomCanvasStage
                room={room}
                roomMeta={roomMeta}
                carpetTexture={carpetTexture}
                selectedCarpetName={selectedCarpet.name}
                quad={quad}
                onQuadDragStart={() => pushQuadSnapshot(quad)}
                onQuadChange={handleQuadChange}
                onUndoQuad={handleUndoQuad}
                onRedoQuad={handleRedoQuad}
                canUndoQuad={canUndoQuad}
                canRedoQuad={canRedoQuad}
                onResetSelection={handleResetSelection}
                polygonPoints={polygonPoints}
                polygonActive={polygonActive}
                onPolygonPointsChange={setPolygonPoints}
                onPolygonApply={handlePolygonApply}
                onPolygonClear={handlePolygonClear}
                onPolygonEditStart={() => pushBoundarySnapshot(polygonPoints)}
                canUndoBoundary={canUndoBoundary}
                canRedoBoundary={canRedoBoundary}
                onUndoBoundary={handleUndoBoundary}
                onRedoBoundary={handleRedoBoundary}
                onConfirmFloor={handleConfirmFloor}
                polygonMask={polygonMask}
                autoFloorMask={autoFloorMask}
                useAutoFloorMask={useAutoFloorMask}
                brushMask={brushMask}
                onBrushStart={handleBrushStart}
                onBrushPaint={handleBrushPaint}
                onBrushUndo={handleBrushUndo}
                canUndoBrush={canUndoBrush}
                brushAction={brushAction}
                onBrushActionChange={setBrushAction}
                brushSize={brushSize}
                onBrushSizeChange={setBrushSize}
                renderParams={renderParams}
                onOffsetChange={(offsetX, offsetY) =>
                  setRenderParams((prev) => ({ ...prev, offsetX, offsetY }))
                }
                stageMode={stageMode}
                onStageModeChange={setStageMode}
                onUploadFile={handleUploadFile}
                onSelectSampleRoom={handleSelectSampleRoom}
                onRemoveRoom={handleRemoveRoom}
                onTapFloorDetect={handleTapFloorDetect}
                uploadError={uploadError}
                isLoadingRoom={isLoadingRoom}
                isLoadingCarpet={isLoadingCarpet}
                isDetectingFloor={isDetectingFloor}
                detectionMessage={detectionMessage}
                canvasRef={canvasRef}
              />

              <VisualizerControls
                params={renderParams}
                onChange={(patch) => setRenderParams((prev) => ({ ...prev, ...patch }))}
                onVisualizeInMyRoom={() => setStageMode('compare')}
                onResetAll={handleResetPreview}
                onAutoDetectFloor={handleAutoDetectFloor}
                hasRoom={Boolean(room)}
                isDetectingFloor={isDetectingFloor}
                hasAutoMask={Boolean(autoFloorMask)}
                useAutoMask={useAutoFloorMask}
                onToggleAutoMask={setUseAutoFloorMask}
                detectionStatus={detectionMessage}
              />

              <SaveEnquireBar
                hasRoom={Boolean(room)}
                selectedCarpet={selectedCarpet}
                selectedVariantIndex={selectedVariantIndex}
                renderParams={renderParams}
                onDownloadPreview={handleDownloadPreview}
                isDownloading={isDownloading}
              />
            </div>

            {/* Right: Carpet Collection Selector */}
            <div className="viz-right-column">
              <CarpetCollectionPanel
                carpets={carpetCatalog}
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
                selectedCarpetId={selectedCarpetId}
                selectedVariantIndex={selectedVariantIndex}
                onSelectCarpet={handleSelectCarpet}
              />

              {/* Honest Computer Vision Note */}
              <div className="viz-honest-note">
                <Sparkles size={15} />
                <div>
                  <strong>How this preview works</strong>
                  <p>
                    Uses on-device ADE20K floor segmentation when available, editable polygon masking,
                    client-side 8-DOF homography, and luminance transfer. If the model is unavailable
                    or uncertain, the page labels its assisted estimate and asks you to correct it.
                    Furniture can be protected with the manual brush. Colors may vary under different lighting.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
