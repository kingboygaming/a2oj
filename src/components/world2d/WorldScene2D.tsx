"use client";

import { useEffect, useId, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { LAYERS, layerManager } from "./LayerManager";
import { useAssetLoader } from "./AssetLoader";
import { preloadManifest } from "./assetManifest";
import { useCameraStore } from "@/components/world3d/engine/useCameraStore";

/**
 * WorldScene2DProps — Thuộc tính cho WorldScene2D.
 */
export interface WorldScene2DProps {
  /** Tải cao của camera (Three.js units) */
  cameraHeight?: number;
  /** Zoom tối thiểu */
  minZoom?: number;
  /** Zoom tối đa */
  maxZoom?: number;
  /** Màu nền */
  backgroundColor?: string;
  /** Bật tắt sombra */
  shadowsEnabled?: boolean;
  /** Callback khi scene sẵn sàng */
  onReady?: () => void;
}

/**
 * WorldScene2D — Scene rendering 2D chính cho A2 Kingdom.
 *
 * Tính năng:
 * - Dùng OrthographicCamera (không phải PerspectiveCamera như bản 3D)
 * - Hỗ trợ pan, zoom, viewport scaling
 * - Quản lý layer theo LAYERS (Background → UI)
 * - Tích hợp AssetLoader, SpriteManager, LayerManager
 * - Hỗ trợ camera boundaries và object visibility management
 * - Không ảnh hưởng gameplay logic, chỉ thay đổi rendering layer
 */

const DEFAULT_CAMERA_HEIGHT = 60;
const DEFAULT_MIN_ZOOM = 0.5;
const DEFAULT_MAX_ZOOM = 3.0;

interface SceneControllerProps {
  cameraHeight: number;
  minZoom: number;
  maxZoom: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onReady?: () => void;
}

function SceneController({
  cameraHeight,
  minZoom,
  maxZoom,
  controlsRef,
  onReady,
}: SceneControllerProps) {
  const { camera, size, gl, setSize } = useThree();
  const lastSizeRef = useRef({ width: 0, height: 0, cameraHeight: 0 });
  const onReadyCalledRef = useRef(false);
  const appliedSizeRef = useRef({ width: 0, height: 0 });

  const target = useCameraStore((s) => s.target);
  const viewMode = useCameraStore((s) => s.viewMode);
  const prevViewModeRef = useRef(viewMode);
  const prevTargetRef = useRef(target);

  const syncOrthographicFrustum = (width: number, height: number) => {
    const cam = camera as THREE.OrthographicCamera;
    if (!cam.isOrthographicCamera || height <= 0) return;

    const aspect = width / height;
    const halfHeight = cameraHeight / 2;
    const halfWidth = halfHeight * aspect;

    cam.left = -halfWidth;
    cam.right = halfWidth;
    cam.top = halfHeight;
    cam.bottom = -halfHeight;
    cam.near = 0.1;
    cam.far = 2000;
    cam.zoom = Math.min(Math.max(cam.zoom, minZoom), maxZoom);
    cam.updateProjectionMatrix();

    lastSizeRef.current = { width, height, cameraHeight };
  };

  // Sync host container size (mirrors WorldEngine CanvasSizeSync)
  useEffect(() => {
    let frame = 0;
    let attempts = 0;
    let observer: ResizeObserver | null = null;

    const sync = () => {
      frame = 0;
      const host = gl.domElement.parentElement;
      const rect = host?.getBoundingClientRect();
      if (!host || !rect || rect.width < 1 || rect.height < 1) {
        if (attempts++ < 300) frame = requestAnimationFrame(sync);
        return;
      }
      if (!observer) {
        observer = new ResizeObserver(schedule);
        observer.observe(host);
      }
      const last = appliedSizeRef.current;
      if (
        Math.abs(last.width - rect.width) < 0.5 &&
        Math.abs(last.height - rect.height) < 0.5
      ) {
        return;
      }
      appliedSizeRef.current = { width: rect.width, height: rect.height };
      setSize(rect.width, rect.height);
      gl.setSize(rect.width, rect.height, true);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };

    schedule();
    return () => {
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [gl, setSize]);

  // Sync useCameraStore viewMode changes (city <-> world)
  useEffect(() => {
    if (prevViewModeRef.current === viewMode) return;
    prevViewModeRef.current = viewMode;
    const cam = camera as THREE.OrthographicCamera;
    if (!cam.isOrthographicCamera) return;

    if (viewMode === "city") {
      cam.position.set(0, 0, 100);
      cam.zoom = Math.min(Math.max(1.35, minZoom), maxZoom);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    } else {
      cam.zoom = Math.min(Math.max(0.75, minZoom), maxZoom);
    }
    cam.updateProjectionMatrix();
  }, [viewMode, camera, controlsRef, minZoom, maxZoom]);

  // Sync useCameraStore target focusOn([rx, ry, rz]) -> 2D [rx, -rz, 0]
  useEffect(() => {
    const prev = prevTargetRef.current;
    if (prev[0] === target[0] && prev[1] === target[1] && prev[2] === target[2]) {
      return;
    }
    prevTargetRef.current = target;
    const cam = camera as THREE.OrthographicCamera;
    if (!cam.isOrthographicCamera) return;

    const x2d = target[0];
    const y2d = -target[2];
    cam.position.set(x2d, y2d, 100);
    if (controlsRef.current) {
      controlsRef.current.target.set(x2d, y2d, 0);
      controlsRef.current.update();
    }
  }, [target, camera, controlsRef]);

  useEffect(() => {
    syncOrthographicFrustum(size.width, size.height);
    if (!onReadyCalledRef.current) {
      onReadyCalledRef.current = true;
      onReady?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, size.width, size.height, cameraHeight, minZoom, maxZoom]);

  useFrame((state) => {
    const { width, height } = state.size;
    const last = lastSizeRef.current;
    if (
      width !== last.width ||
      height !== last.height ||
      cameraHeight !== last.cameraHeight
    ) {
      syncOrthographicFrustum(width, height);
    }
  });

  return null;
}

export function WorldScene2D({
  cameraHeight = DEFAULT_CAMERA_HEIGHT,
  minZoom = DEFAULT_MIN_ZOOM,
  maxZoom = DEFAULT_MAX_ZOOM,
  backgroundColor = "#2E5B3A",
  shadowsEnabled = false,
  onReady,
  children,
}: WorldScene2DProps & { children?: React.ReactNode }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    void preloadManifest().catch((err) => {
      console.error("[WorldScene2D] preloadManifest failed:", err);
    });
  }, []);

  return (
    <Canvas
      orthographic
      camera={{ zoom: 1, near: 0.1, far: 2000, position: [0, 0, 100] }}
      shadows={shadowsEnabled}
      dpr={[1, 2]}
      gl={{
        antialias: true,
        preserveDrawingBuffer: true,
      }}
      style={{
        backgroundColor,
        width: "100%",
        height: "100%",
        display: "block",
      }}
    >
      <SceneController
        cameraHeight={cameraHeight}
        minZoom={minZoom}
        maxZoom={maxZoom}
        controlsRef={controlsRef}
        onReady={onReady}
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minZoom={minZoom}
        maxZoom={maxZoom}
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
        enablePan
        screenSpacePanning
        enableRotate={false}
        enableZoom
        zoomSpeed={1.2}
        panSpeed={0.8}
        mouseButtons={{
          LEFT: THREE.MOUSE.PAN,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
      />

      <ambientLight intensity={0.6} color="#ffffff" />
      <directionalLight
        position={[50, 50, 50]}
        intensity={0.8}
        castShadow={shadowsEnabled}
      />

      {/* Skybox / Background plane */}
      <group>
        {children}
      </group>
    </Canvas>
  );
}

/**
 * Layer2D — Component wrapper để tự động đăng ký object vào layer cụ thể.
 * Dùng cho các component con trong WorldScene2D.
 */
export interface Layer2DProps {
  layer: keyof typeof LAYERS | number;
  layerName?: string;
  children: React.ReactNode;
}

export function Layer2D({ layer, layerName, children }: Layer2DProps) {
  const layerID = typeof layer === "number" ? layer : LAYERS[layer];
  const reactId = useId();
  const objectId = `layer-group-${reactId}`;

  useEffect(() => {
    layerManager.register(objectId, layerID, layerName);
    return () => layerManager.unregister(objectId);
  }, [objectId, layerID, layerName]);

  return <group>{children}</group>;
}

/**
 * BackgroundLayer — Lớp nền (trời, backdrop).
 */
export function BackgroundLayer({ color = "#2E5B3A" }: { color?: string }) {
  const { size } = useThree();
  const bgRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    const bg = bgRef.current;
    if (!bg) return;

    const prevGeometry = bg.geometry;
    const prevMaterial = bg.material;

    const geometry = new THREE.PlaneGeometry(size.width, size.height);
    const material = new THREE.MeshBasicMaterial({ color });

    bg.geometry = geometry;
    bg.material = material;
    bg.position.z = -999;
    bg.renderOrder = LAYERS.BACKGROUND;

    prevGeometry?.dispose();
    if (Array.isArray(prevMaterial)) {
      prevMaterial.forEach((m) => m.dispose());
    } else {
      prevMaterial?.dispose();
    }

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [size.width, size.height, color]);

  return <mesh ref={bgRef} />;
}

/**
 * PreloadAssets — Component để preload các asset cần thiết trước khi render.
 */
export interface PreloadAssetsProps {
  assetIds: string[];
  onComplete?: () => void;
  onProgress?: (progress: number) => void;
  onError?: (error: unknown) => void;
}

export function PreloadAssets({
  assetIds,
  onComplete,
  onProgress,
  onError,
}: PreloadAssetsProps) {
  const { loadImages, progress } = useAssetLoader();
  const isMountedRef = useRef(true);
  const onCompleteRef = useRef(onComplete);
  const onProgressRef = useRef(onProgress);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onProgressRef.current = onProgress;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const assetKey = JSON.stringify(assetIds);

  useEffect(() => {
    let cancelled = false;
    const ids = JSON.parse(assetKey) as string[];

    loadImages(ids)
      .then(() => {
        if (!cancelled && isMountedRef.current) {
          onCompleteRef.current?.();
        }
      })
      .catch((err) => {
        console.error("[PreloadAssets] Failed to preload assets:", err);
        if (!cancelled && isMountedRef.current) {
          onErrorRef.current?.(err);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [assetKey, loadImages]);

  useEffect(() => {
    if (isMountedRef.current) {
      onProgressRef.current?.(progress);
    }
  }, [progress]);

  return null;
}
