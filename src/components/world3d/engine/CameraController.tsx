"use client";

import { useRef, useEffect, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCameraStore } from "./useCameraStore";
import { TERRAIN_SIZE_UNITS } from "@/lib/world-coordinates";

/**
 * Fixed-angle camera configuration.
 *
 * These values control the camera's azimuth, elevation, zoom limits,
 * pan/zoom speed, and inertia. Adjust these values to tune the camera feel.
 * All distances are in Three.js render units (1 unit = 200 metres).
 */
const CAMERA_CONFIG = {
  /** Camera azimuth angle in radians (rotation around Y axis). 3*PI/4 = 135 degrees. */
  azimuth: (3 * Math.PI) / 4,
  /** Camera elevation angle in radians (angle above the horizontal plane). 40 degrees. */
  elevation: (40 * Math.PI) / 180,
  /** Minimum camera distance from target (zoom-in limit). */
  minDistance: 30,
  /** Maximum camera distance from target (zoom-out limit). */
  maxDistance: 120,
  /** Default camera distance for world view. */
  initialDistance: 80,
  /** Camera distance for city view (closer). */
  cityDistance: 40,
  /**
   * Base panning speed factor (render units per pixel dragged at reference distance).
   * Reduced from 0.6 to 0.35 (about 58% of original) to make dragging feel more
   * controlled and deliberate, closer to Rise of Kingdoms.
   */
  panSpeed: 0.35,
  /**
   * Reference distance for zoom-dependent pan scaling. At this distance (80 units),
   * pan speed equals panSpeed. At other distances, pan speed is scaled proportionally.
   */
  panSpeedReferenceDistance: 80,
  /**
   * Minimum zoom scale factor for pan speed. Prevents panning from becoming
   * too slow when zoomed in (distance 30).
   */
  panSpeedMinScale: 0.5,
  /**
   * Maximum zoom scale factor for pan speed. Prevents panning from becoming
   * too fast when zoomed out (distance 120).
   */
  panSpeedMaxScale: 1.5,
  /** Zoom speed factor applied per wheel tick (multiplicative). */
  zoomSpeed: 1.2,
  /**
   * Damping factor for smooth target transitions (0 = instant, closer to 1 = slower).
   * 0.08 gives smooth but responsive focusOn transitions.
   */
  damping: 0.08,
  /** Minimum pixel movement before a pointer drag counts as a pan (not a click). */
  dragThreshold: 8,
  /**
   * Release inertia scale. Only this fraction of the tracked drag velocity
   * carries over as momentum after releasing the mouse. 0.25 = subtle inertia.
   */
  inertiaScale: 0.25,
  /**
   * Maximum release inertia velocity (render units per frame at 60fps reference).
   * Prevents excessive drift after fast drags.
   */
  maxInertia: 1.5,
  /**
   * Exponential decay factor for release inertia per frame (at 60fps reference).
   * 0.88 means velocity decays by 12% per frame. At 60fps, settles in ~30-35
   * frames (~0.5-0.6 seconds). Provides smooth deceleration without endless drift.
   */
  inertiaDecay: 0.88,
  /**
   * Stop threshold for release inertia. When both velocity components fall
   * below this value, inertia is cancelled and the camera stops completely.
   */
  inertiaThreshold: 0.005,
} as const;

interface CameraState {
  target: THREE.Vector3;
  distance: number;
  isDragging: boolean;
  hasDragStarted: boolean;
  lastMousePos: { x: number; y: number };
  dragStartPos: { x: number; y: number };
  pendingTarget: THREE.Vector3 | null;
  pendingViewMode: "world" | "city" | null;
  // Inertia tracking
  velocityX: number;       // Smoothed drag velocity (X), units per frame at 60fps
  velocityZ: number;       // Smoothed drag velocity (Z), units per frame at 60fps
  inertiaVX: number;       // Release inertia velocity (X)
  inertiaVZ: number;       // Release inertia velocity (Z)
  isInertial: boolean;     // Whether release inertia is active
}

export function CameraController() {
  const { camera, gl } = useThree();
  const { target: storeTarget, viewMode } = useCameraStore();

  const state = useRef<CameraState>({
    target: new THREE.Vector3(...storeTarget),
    distance: CAMERA_CONFIG.initialDistance,
    isDragging: false,
    hasDragStarted: false,
    lastMousePos: { x: 0, y: 0 },
    dragStartPos: { x: 0, y: 0 },
    pendingTarget: null,
    pendingViewMode: null,
    velocityX: 0,
    velocityZ: 0,
    inertiaVX: 0,
    inertiaVZ: 0,
    isInertial: false,
  });

  // Sync with store target changes (triggered by focusOn from WorldPageClient3D)
  useEffect(() => {
    const newTarget = new THREE.Vector3(...storeTarget);
    const current = state.current.target;
    if (
      Math.abs(current.x - newTarget.x) > 0.001 ||
      Math.abs(current.y - newTarget.y) > 0.001 ||
      Math.abs(current.z - newTarget.z) > 0.001
    ) {
      state.current.pendingTarget = newTarget;
    }
  }, [storeTarget]);

  // Handle view mode changes (world <-> city)
  useEffect(() => {
    state.current.pendingViewMode = viewMode;
  }, [viewMode]);

  /** Clamp the camera target to stay within terrain boundaries. */
  const clampTarget = useCallback((pos: THREE.Vector3): void => {
    const halfSize = TERRAIN_SIZE_UNITS / 2; // 240 render units
    // Margin based on max camera horizontal offset from target at max zoom.
    // Camera horizontal offset = maxDistance * cos(elevation) ≈ 120 * 0.766 = 91.9.
    // This keeps the camera position over the terrain mesh.
    // Note: At max zoom the view frustum extends beyond the terrain edge;
    // the fog system (drawDistance = 800 at HIGH) hides the empty space.
    const margin = CAMERA_CONFIG.maxDistance * Math.cos(CAMERA_CONFIG.elevation);
    const limit = halfSize - margin;
    pos.x = Math.max(-limit, Math.min(limit, pos.x));
    pos.z = Math.max(-limit, Math.min(limit, pos.z));
  }, []);

  /** Compute zoom-dependent pan speed scale. */
  const getPanSpeedScale = useCallback((distance: number): number => {
    const scale = distance / CAMERA_CONFIG.panSpeedReferenceDistance;
    return Math.max(
      CAMERA_CONFIG.panSpeedMinScale,
      Math.min(CAMERA_CONFIG.panSpeedMaxScale, scale)
    );
  }, []);

  /** Compute the camera's world-space position from fixed spherical coordinates. */
  const computeCameraPosition = useCallback(
    (target: THREE.Vector3, distance: number): THREE.Vector3 => {
      const x =
        target.x +
        distance * Math.sin(CAMERA_CONFIG.azimuth) * Math.cos(CAMERA_CONFIG.elevation);
      const y = target.y + distance * Math.sin(CAMERA_CONFIG.elevation);
      const z =
        target.z +
        distance * Math.cos(CAMERA_CONFIG.elevation) * Math.cos(CAMERA_CONFIG.azimuth);
      return new THREE.Vector3(x, y, z);
    },
    []
  );

  /** Pan the camera target across the XZ world plane with zoom-dependent speed. */
  const panCamera = useCallback(
    (dx: number, dy: number): void => {
      const cam = camera;
      if (!cam) return;

      // Scale pan speed by zoom distance for consistent feel across zoom levels
      const zoomScale = getPanSpeedScale(state.current.distance);
      const scaledPanSpeed = CAMERA_CONFIG.panSpeed * zoomScale;

      // Camera forward direction (from camera toward target)
      const forward = new THREE.Vector3();
      cam.getWorldDirection(forward);

      // Camera right vector (perpendicular to forward and world up)
      const right = new THREE.Vector3();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      // Project both onto the XZ plane (remove vertical component)
      right.y = 0;
      if (right.lengthSq() > 0) right.normalize();

      forward.y = 0;
      if (forward.lengthSq() > 0) forward.normalize();

      // Compute displacement
      const dispX = right.x * dx * scaledPanSpeed + forward.x * dy * scaledPanSpeed;
      const dispZ = right.z * dx * scaledPanSpeed + forward.z * dy * scaledPanSpeed;

      // Move target
      state.current.target.x += dispX;
      state.current.target.z += dispZ;

      // Track smoothed velocity for release inertia (exponential smoothing)
      state.current.velocityX = state.current.velocityX * 0.7 + dispX * 0.3;
      state.current.velocityZ = state.current.velocityZ * 0.7 + dispZ * 0.3;

      clampTarget(state.current.target);
    },
    [camera, clampTarget, getPanSpeedScale]
  );

  // Pointer event handlers — attached directly to the Three.js canvas element.
  // We do NOT call stopPropagation so R3F's raycaster still receives events
  // for object selection/hover on clicks that do not become drags.

  const onPointerDown = useCallback((e: PointerEvent): void => {
    if (e.button !== 0) return; // Left mouse button only
    state.current.isDragging = true;
    state.current.hasDragStarted = false;
    state.current.lastMousePos = { x: e.clientX, y: e.clientY };
    state.current.dragStartPos = { x: e.clientX, y: e.clientY };
    // Cancel any active release inertia when a new drag begins
    state.current.isInertial = false;
    state.current.inertiaVX = 0;
    state.current.inertiaVZ = 0;
    state.current.velocityX = 0;
    state.current.velocityZ = 0;
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent): void => {
      if (!state.current.isDragging) return;

      const dx = e.clientX - state.current.lastMousePos.x;
      const dy = e.clientY - state.current.lastMousePos.y;
      state.current.lastMousePos = { x: e.clientX, y: e.clientY };

      if (!state.current.hasDragStarted) {
        const dist = Math.hypot(
          e.clientX - state.current.dragStartPos.x,
          e.clientY - state.current.dragStartPos.y
        );
        if (dist < CAMERA_CONFIG.dragThreshold) return;
        state.current.hasDragStarted = true;
      }

      panCamera(dx, dy);
    },
    [panCamera]
  );

  const onPointerUp = useCallback((e: PointerEvent): void => {
    if (e.button !== 0) return;
    const wasDragging = state.current.hasDragStarted;
    state.current.isDragging = false;
    state.current.hasDragStarted = false;

    // Set release inertia from tracked drag velocity (only if a real drag occurred)
    if (wasDragging) {
      state.current.inertiaVX = Math.max(
        -CAMERA_CONFIG.maxInertia,
        Math.min(
          CAMERA_CONFIG.maxInertia,
          state.current.velocityX * CAMERA_CONFIG.inertiaScale
        )
      );
      state.current.inertiaVZ = Math.max(
        -CAMERA_CONFIG.maxInertia,
        Math.min(
          CAMERA_CONFIG.maxInertia,
          state.current.velocityZ * CAMERA_CONFIG.inertiaScale
        )
      );
      state.current.isInertial = true;
    }

    // Reset velocity for next drag
    state.current.velocityX = 0;
    state.current.velocityZ = 0;
  }, []);

  const onPointerCancel = useCallback((): void => {
    state.current.isDragging = false;
    state.current.hasDragStarted = false;
    // Cancel inertia on pointer cancel
    state.current.isInertial = false;
    state.current.inertiaVX = 0;
    state.current.inertiaVZ = 0;
    state.current.velocityX = 0;
    state.current.velocityZ = 0;
  }, []);

  const onPointerLeave = useCallback((): void => {
    // Only cancel drag if we're actually dragging (not just hovering)
    if (state.current.hasDragStarted) {
      state.current.isDragging = false;
      state.current.hasDragStarted = false;
      // Cancel inertia on pointer leave
      state.current.isInertial = false;
      state.current.inertiaVX = 0;
      state.current.inertiaVZ = 0;
      state.current.velocityX = 0;
      state.current.velocityZ = 0;
    }
  }, []);

  const onWheel = useCallback(
    (e: WheelEvent): void => {
      e.preventDefault(); // Prevent page scroll while zooming the camera
      const direction = e.deltaY > 0 ? 1 : -1;
      const zoomFactor = 1 + direction * CAMERA_CONFIG.zoomSpeed * 0.02;
      state.current.distance = Math.max(
        CAMERA_CONFIG.minDistance,
        Math.min(CAMERA_CONFIG.maxDistance, state.current.distance * zoomFactor)
      );
    },
    []
  );

  // Attach DOM event listeners to the Three.js canvas element
  useEffect(() => {
    const domElement = gl.domElement;
    if (!domElement) return;

    domElement.addEventListener("pointerdown", onPointerDown);
    domElement.addEventListener("pointermove", onPointerMove);
    domElement.addEventListener("pointerup", onPointerUp);
    domElement.addEventListener("pointercancel", onPointerCancel);
    domElement.addEventListener("pointerleave", onPointerLeave);
    domElement.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      domElement.removeEventListener("pointerdown", onPointerDown);
      domElement.removeEventListener("pointermove", onPointerMove);
      domElement.removeEventListener("pointerup", onPointerUp);
      domElement.removeEventListener("pointercancel", onPointerCancel);
      domElement.removeEventListener("pointerleave", onPointerLeave);
      domElement.removeEventListener("wheel", onWheel);
    };
  }, [gl, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onPointerLeave, onWheel]);

  // Main camera update loop — runs before each render frame
  useFrame(({ clock }) => {
    if (!camera) return;

    const s = state.current;
    const delta = clock.getDelta();
    // Clamp delta to prevent huge jumps on frame drops or tab backgrounding
    const frameScale = Math.min(delta * 60, 2);

    // Apply pending view mode change FIRST (must run before pendingTarget
    // to avoid jump when handleLocateTarget calls setViewMode then focusOn
    // in the same frame)
    if (s.pendingViewMode !== null) {
      if (s.pendingViewMode === "city") {
        s.distance = CAMERA_CONFIG.cityDistance;
      } else {
        // World view: reset to default distance and centre target
        s.distance = CAMERA_CONFIG.initialDistance;
        s.target.set(0, 0, 0);
      }
      // Clear any stale pendingTarget and inertia from before the view mode change
      s.pendingTarget = null;
      s.isInertial = false;
      s.inertiaVX = 0;
      s.inertiaVZ = 0;
      s.velocityX = 0;
      s.velocityZ = 0;
      s.pendingViewMode = null;
    }

    // Apply pending target change (from focusOn) with smooth damping
    if (s.pendingTarget) {
      s.target.lerp(s.pendingTarget, CAMERA_CONFIG.damping);
      if (s.target.distanceTo(s.pendingTarget) < 0.01) {
        s.target.copy(s.pendingTarget);
        s.pendingTarget = null;
      }
      // Cancel inertia when focusOn is active
      s.isInertial = false;
      s.inertiaVX = 0;
      s.inertiaVZ = 0;
    }

    // Apply release inertia when not dragging
    if (!s.isDragging && s.isInertial) {
      // Apply inertia velocity (scaled by frame time)
      s.target.x += s.inertiaVX * frameScale;
      s.target.z += s.inertiaVZ * frameScale;

      // Clamp target to boundaries
      clampTarget(s.target);

      // Exponential decay (frame-rate independent)
      const decayFactor = Math.pow(CAMERA_CONFIG.inertiaDecay, frameScale);
      s.inertiaVX *= decayFactor;
      s.inertiaVZ *= decayFactor;

      // Stop when velocity falls below threshold
      if (
        Math.abs(s.inertiaVX) < CAMERA_CONFIG.inertiaThreshold &&
        Math.abs(s.inertiaVZ) < CAMERA_CONFIG.inertiaThreshold
      ) {
        s.inertiaVX = 0;
        s.inertiaVZ = 0;
        s.isInertial = false;
      }
    }

    // Clamp target to world boundaries
    clampTarget(s.target);

    // Compute camera position from fixed-angle spherical coordinates
    const camPos = computeCameraPosition(s.target, s.distance);
    camera.position.copy(camPos);
    camera.lookAt(s.target);
    camera.updateMatrixWorld();
  });

  return null;
}
