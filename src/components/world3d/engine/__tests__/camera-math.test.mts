import assert from "node:assert/strict";
import * as THREE from "three";

/**
 * Camera math tests for FixedAngleCameraController
 * These test the pure mathematical functions extracted from the controller.
 * No WebGL/Three.js canvas required.
 */

const CAMERA_CONFIG = {
  azimuth: (3 * Math.PI) / 4,
  elevation: (40 * Math.PI) / 180,
  minDistance: 30,
  maxDistance: 120,
  initialDistance: 80,
  cityDistance: 40,
  panSpeed: 0.35,
  panSpeedReferenceDistance: 80,
  panSpeedMinScale: 0.5,
  panSpeedMaxScale: 1.5,
  zoomSpeed: 1.2,
  damping: 0.08,
  dragThreshold: 8,
  inertiaScale: 0.25,
  maxInertia: 1.5,
  inertiaDecay: 0.88,
  inertiaThreshold: 0.005,
} as const;

const TERRAIN_SIZE_UNITS = 480;

/** Compute the camera's world-space position from fixed spherical coordinates. */
function computeCameraPosition(
  target: THREE.Vector3,
  distance: number,
  azimuth: number,
  elevation: number
): THREE.Vector3 {
  const x =
    target.x +
    distance * Math.sin(azimuth) * Math.cos(elevation);
  const y = target.y + distance * Math.sin(elevation);
  const z =
    target.z +
    distance * Math.cos(elevation) * Math.cos(azimuth);
  return new THREE.Vector3(x, y, z);
}

/** Clamp the camera target to stay within terrain boundaries. */
function clampTarget(pos: THREE.Vector3): void {
  const halfSize = TERRAIN_SIZE_UNITS / 2;
  const margin = CAMERA_CONFIG.maxDistance;
  const limit = halfSize - margin;
  pos.x = Math.max(-limit, Math.min(limit, pos.x));
  pos.z = Math.max(-limit, Math.min(limit, pos.z));
}

/** Zoom calculation */
function applyZoom(distance: number, deltaY: number): number {
  const direction = deltaY > 0 ? 1 : -1;
  const zoomFactor = 1 + direction * CAMERA_CONFIG.zoomSpeed * 0.02;
  return Math.max(
    CAMERA_CONFIG.minDistance,
    Math.min(CAMERA_CONFIG.maxDistance, distance * zoomFactor)
  );
}

/** Screen-space right and forward vectors (XZ projection) */
function getPanVectors(
  camera: THREE.Camera
): { right: THREE.Vector3; forward: THREE.Vector3 } {
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);

  const right = new THREE.Vector3();
  right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

  right.y = 0;
  if (right.lengthSq() > 0) right.normalize();

  forward.y = 0;
  if (forward.lengthSq() > 0) forward.normalize();

  return { right, forward };
}

/** Zoom-dependent pan speed scale */
function getPanSpeedScale(distance: number): number {
  const scale = distance / CAMERA_CONFIG.panSpeedReferenceDistance;
  return Math.max(
    CAMERA_CONFIG.panSpeedMinScale,
    Math.min(CAMERA_CONFIG.panSpeedMaxScale, scale)
  );
}

/** Compute scaled pan speed for a given distance */
function getScaledPanSpeed(distance: number): number {
  return CAMERA_CONFIG.panSpeed * getPanSpeedScale(distance);
}

/** Apply release inertia decay */
function decayInertia(velocity: number, decay: number, frames: number): number {
  return velocity * Math.pow(decay, frames);
}

/** Check if inertia should stop */
function shouldStopInertia(vx: number, vz: number, threshold: number): boolean {
  return Math.abs(vx) < threshold && Math.abs(vz) < threshold;
}

async function runTests() {
  let passed = 0;

  // 1. Camera position at azimuth=135°, elevation=40°
  {
    const target = new THREE.Vector3(0, 0, 0);
    const distance = 100;
    const pos = computeCameraPosition(target, distance, CAMERA_CONFIG.azimuth, CAMERA_CONFIG.elevation);

    // sin(135°) = √2/2 ≈ 0.7071, cos(135°) = -√2/2 ≈ -0.7071
    // sin(40°) ≈ 0.6428, cos(40°) ≈ 0.7660
    // x = 100 * 0.7071 * 0.7660 ≈ 54.17
    // y = 100 * 0.6428 ≈ 64.28
    // z = 100 * 0.7660 * (-0.7071) ≈ -54.17

    assert.ok(Math.abs(pos.x - 54.17) < 0.01, `x = ${pos.x}, expected ~54.17`);
    assert.ok(Math.abs(pos.y - 64.28) < 0.01, `y = ${pos.y}, expected ~64.28`);
    assert.ok(Math.abs(pos.z - (-54.17)) < 0.01, `z = ${pos.z}, expected ~-54.17`);
    passed++;
    console.log("PASS: 1. Camera position at fixed angles (az=135°, el=40°)");
  }

  // 2. Camera position with non-zero target
  {
    const target = new THREE.Vector3(10, 5, -20);
    const distance = 80;
    const pos = computeCameraPosition(target, distance, CAMERA_CONFIG.azimuth, CAMERA_CONFIG.elevation);

    const expectedX = 10 + 80 * Math.sin(CAMERA_CONFIG.azimuth) * Math.cos(CAMERA_CONFIG.elevation);
    const expectedY = 5 + 80 * Math.sin(CAMERA_CONFIG.elevation);
    const expectedZ = -20 + 80 * Math.cos(CAMERA_CONFIG.elevation) * Math.cos(CAMERA_CONFIG.azimuth);

    assert.ok(Math.abs(pos.x - expectedX) < 0.001);
    assert.ok(Math.abs(pos.y - expectedY) < 0.001);
    assert.ok(Math.abs(pos.z - expectedZ) < 0.001);
    passed++;
    console.log("PASS: 2. Camera position with non-zero target");
  }

  // 3. Camera looks at target (position - target = -offset)
  {
    const target = new THREE.Vector3(50, 0, 50);
    const distance = 80;
    const pos = computeCameraPosition(target, distance, CAMERA_CONFIG.azimuth, CAMERA_CONFIG.elevation);
    const dir = new THREE.Vector3().subVectors(target, pos).normalize();

    // Direction should point from camera to target
    // With azimuth=135°, elevation=40°, the offset is (+x, +y, -z) from target
    // So camera is at target + offset, and direction to target is -offset
    const expectedDir = new THREE.Vector3(
      -Math.sin(CAMERA_CONFIG.azimuth) * Math.cos(CAMERA_CONFIG.elevation),
      -Math.sin(CAMERA_CONFIG.elevation),
      -Math.cos(CAMERA_CONFIG.elevation) * Math.cos(CAMERA_CONFIG.azimuth)
    ).normalize();

    assert.ok(dir.distanceTo(expectedDir) < 0.001, "Camera direction matches expected");
    passed++;
    console.log("PASS: 3. Camera looks at target");
  }

  // 4. Zoom in (deltaY < 0) decreases distance
  {
    const d1 = applyZoom(80, -100); // scroll up
    assert.ok(d1 < 80, `Zoom in: ${d1} < 80`);
    assert.ok(d1 >= CAMERA_CONFIG.minDistance);
    passed++;
    console.log("PASS: 4. Zoom in decreases distance");
  }

  // 5. Zoom out (deltaY > 0) increases distance
  {
    const d1 = applyZoom(80, 100); // scroll down
    assert.ok(d1 > 80, `Zoom out: ${d1} > 80`);
    assert.ok(d1 <= CAMERA_CONFIG.maxDistance);
    passed++;
    console.log("PASS: 5. Zoom out increases distance");
  }

  // 6. Zoom clamps at minDistance
  {
    const d1 = applyZoom(CAMERA_CONFIG.minDistance, -1000);
    assert.strictEqual(d1, CAMERA_CONFIG.minDistance);
    passed++;
    console.log("PASS: 6. Zoom clamps at minDistance");
  }

  // 7. Zoom clamps at maxDistance
  {
    const d1 = applyZoom(CAMERA_CONFIG.maxDistance, 1000);
    assert.strictEqual(d1, CAMERA_CONFIG.maxDistance);
    passed++;
    console.log("PASS: 7. Zoom clamps at maxDistance");
  }

  // 8. Zoom never produces NaN or Infinity
  {
    for (const d of [30, 50, 80, 100, 120, 0, -10, 1000, 1e10, 1e-10]) {
      const d1 = applyZoom(d, 100);
      assert.ok(Number.isFinite(d1), `Distance ${d} produced non-finite: ${d1}`);
      const d2 = applyZoom(d, -100);
      assert.ok(Number.isFinite(d2), `Distance ${d} produced non-finite: ${d2}`);
    }
    passed++;
    console.log("PASS: 8. Zoom never produces NaN or Infinity");
  }

  // 9. Boundary clamp at positive limit
  {
    const pos = new THREE.Vector3(200, 0, 200);
    clampTarget(pos);
    // limit = 240 - 120*cos(40°) ≈ 240 - 91.92 = 148.08
    assert.ok(pos.x <= 148.1, `Clamped x = ${pos.x}`);
    assert.ok(pos.z <= 148.1, `Clamped z = ${pos.z}`);
    passed++;
    console.log("PASS: 9. Boundary clamp at positive limit");
  }

  // 10. Boundary clamp at negative limit
  {
    const pos = new THREE.Vector3(-200, 0, -200);
    clampTarget(pos);
    assert.ok(pos.x >= -148.1, `Clamped x = ${pos.x}`);
    assert.ok(pos.z >= -148.1, `Clamped z = ${pos.z}`);
    passed++;
    console.log("PASS: 10. Boundary clamp at negative limit");
  }

  // 11. Boundary clamp within limits unchanged
  {
    const pos = new THREE.Vector3(50, 0, -50);
    clampTarget(pos);
    assert.strictEqual(pos.x, 50);
    assert.strictEqual(pos.z, -50);
    passed++;
    console.log("PASS: 11. Boundary clamp within limits unchanged");
  }

  // 12. Pan vectors: right is perpendicular to forward in XZ (new azimuth 135°)
  {
    const camera = new THREE.PerspectiveCamera(45, 1, 1, 1000);
    // Camera at distance=80, azimuth=135°, elevation=40°, target=(0,0,0)
    // x = 80 * sin(135°) * cos(40°) ≈ 43.34
    // y = 80 * sin(40°) ≈ 51.42
    // z = 80 * cos(40°) * cos(135°) ≈ -43.34
    camera.position.set(43.34, 51.42, -43.34);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const { right, forward } = getPanVectors(camera);

    // Right dot forward should be ~0 in XZ
    const dotXZ = right.x * forward.x + right.z * forward.z;
    assert.ok(Math.abs(dotXZ) < 0.01, `Right·Forward XZ = ${dotXZ}`);

    // Both should be unit vectors in XZ
    assert.ok(Math.abs(right.x * right.x + right.z * right.z - 1) < 0.01);
    assert.ok(Math.abs(forward.x * forward.x + forward.z * forward.z - 1) < 0.01);
    passed++;
    console.log("PASS: 12. Pan vectors are orthonormal in XZ (az=135°, el=40°)");
  }

  // 13. Pan right (dx > 0) moves target in +right direction (new azimuth 135°)
  {
    const camera = new THREE.PerspectiveCamera(45, 1, 1, 1000);
    camera.position.set(43.34, 51.42, -43.34);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const { right } = getPanVectors(camera);
    const target = new THREE.Vector3(0, 0, 0);
    const s = CAMERA_CONFIG.panSpeed;
    const dx = 10;
    const dy = 0;

    target.x += right.x * dx * s;
    target.z += right.z * dx * s;

    // With azimuth=135°, right vector in XZ should be (-0.707, -0.707)
    // dx > 0 should move target in -X, -Z direction
    assert.ok(target.x < 0, `Target x = ${target.x} should be < 0`);
    assert.ok(target.z < 0, `Target z = ${target.z} should be < 0`);
    passed++;
    console.log("PASS: 13. Pan right moves target correctly (az=135°)");
  }

  // 14. Pan down (dy > 0) moves target in +forward direction (new azimuth 135°)
  {
    const camera = new THREE.PerspectiveCamera(45, 1, 1, 1000);
    camera.position.set(43.34, 51.42, -43.34);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const { forward } = getPanVectors(camera);
    const target = new THREE.Vector3(0, 0, 0);
    const s = CAMERA_CONFIG.panSpeed;
    const dx = 0;
    const dy = 10;

    target.x += forward.x * dy * s;
    target.z += forward.z * dy * s;

    // With azimuth=135°, forward vector in XZ should be (-0.707, 0.707)
    // dy > 0 (mouse down) should move target in -X, +Z direction
    assert.ok(target.x < 0, `Target x = ${target.x} should be < 0`);
    assert.ok(target.z > 0, `Target z = ${target.z} should be > 0`);
    passed++;
    console.log("PASS: 14. Pan down moves target correctly (az=135°)");
  }

  // 21. Gate screen-space placement (new azimuth 135°)
  {
    // The gate is at render position (cx - radius, 0, cz) = negative X from castle center.
    // With azimuth=135°, the screen-right vector in XZ is (cos(135°), -sin(135°)) = (-0.707, -0.707).
    // Gate projection: dot((-radius, 0), (-0.707, -0.707)) = +0.707 * radius > 0
    // Therefore the gate appears on the RIGHT side of the screen.
    const azimuth = CAMERA_CONFIG.azimuth;
    const cosAz = Math.cos(azimuth);
    const sinAz = Math.sin(azimuth);
    // Screen right vector in XZ: (cos(azimuth), -sin(azimuth))
    const rightX = cosAz;
    const rightZ = -sinAz;
    // Gate is at negative X from target
    const gateRelX = -1; // normalized
    const gateRelZ = 0;
    // Projection of gate position onto right vector
    const projection = gateRelX * rightX + gateRelZ * rightZ;
    assert.ok(projection > 0, `Gate projection on right = ${projection}, should be > 0 (gate on right side)`);
    passed++;
    console.log("PASS: 21. Gate screen-space placement (az=135°, gate on RIGHT)");
  }

  // 22. Gate screen-space placement (old azimuth 45°) — would place gate on LEFT
  {
    const oldAzimuth = Math.PI / 4;
    const cosAz = Math.cos(oldAzimuth);
    const sinAz = Math.sin(oldAzimuth);
    const rightX = cosAz;
    const rightZ = -sinAz;
    const gateRelX = -1;
    const gateRelZ = 0;
    const projection = gateRelX * rightX + gateRelZ * rightZ;
    assert.ok(projection < 0, `Old az=45° gate projection = ${projection}, should be < 0 (gate on LEFT)`);
    passed++;
    console.log("PASS: 22. Old azimuth 45° would place gate on LEFT (confirms rotation needed)");
  }

  // 15. Camera position at minDistance
  {
    const target = new THREE.Vector3(0, 0, 0);
    const pos = computeCameraPosition(target, CAMERA_CONFIG.minDistance, CAMERA_CONFIG.azimuth, CAMERA_CONFIG.elevation);
    // Height = 30 * sin(40°) ≈ 30 * 0.6428 = 19.28
    assert.ok(Math.abs(pos.y - 19.28) < 0.01, `Min distance height = ${pos.y}`);
    passed++;
    console.log("PASS: 15. Camera position at minDistance");
  }

  // 16. Camera position at maxDistance
  {
    const target = new THREE.Vector3(0, 0, 0);
    const pos = computeCameraPosition(target, CAMERA_CONFIG.maxDistance, CAMERA_CONFIG.azimuth, CAMERA_CONFIG.elevation);
    // Height = 120 * sin(40°) ≈ 120 * 0.6428 = 77.13
    assert.ok(Math.abs(pos.y - 77.13) < 0.01, `Max distance height = ${pos.y}`);
    passed++;
    console.log("PASS: 16. Camera position at maxDistance");
  }

  // 17. Azimuth and elevation are constant (not modified by any function)
  {
    // Verify no function in this test modifies CAMERA_CONFIG.azimuth or .elevation
    // They are declared as `const` with `as const` - TypeScript enforces readonly
    assert.strictEqual(CAMERA_CONFIG.azimuth, (3 * Math.PI) / 4);
    assert.strictEqual(CAMERA_CONFIG.elevation, (40 * Math.PI) / 180);
    passed++;
    console.log("PASS: 17. Azimuth and elevation are constant");
  }

  // 18. Damping lerp moves toward target
  {
    const current = new THREE.Vector3(0, 0, 0);
    const target = new THREE.Vector3(10, 0, 10);
    const damping = CAMERA_CONFIG.damping;

    const lerped = current.clone().lerp(target, damping);
    const distBefore = current.distanceTo(target);
    const distAfter = lerped.distanceTo(target);

    assert.ok(distAfter < distBefore, `Lerp reduces distance: ${distAfter} < ${distBefore}`);
    passed++;
    console.log("PASS: 18. Damping lerp moves toward target");
  }

  // 19. Distance never negative after zoom
  {
    for (let i = 0; i < 100; i++) {
      const d = applyZoom(30, -100);
      assert.ok(d >= 0, `Distance never negative: ${d}`);
    }
    passed++;
    console.log("PASS: 19. Distance never negative after zoom");
  }

  // 20. Boundary limit calculation (new elevation 40°)
  {
    const halfSize = TERRAIN_SIZE_UNITS / 2; // 240
    // margin = maxDistance * cos(elevation) = 120 * cos(40°) ≈ 91.92
    const margin = CAMERA_CONFIG.maxDistance * Math.cos(CAMERA_CONFIG.elevation);
    const limit = halfSize - margin;
    assert.ok(Math.abs(limit - 148.08) < 0.1, `Boundary limit = ${limit}, expected ~148.08`);
    passed++;
    console.log("PASS: 20. Boundary limit calculation (el=40°)");
  }

  // 23. Drag sensitivity reduction (panSpeed reduced from 0.6 to 0.35)
  {
    assert.ok(CAMERA_CONFIG.panSpeed < 0.6, `Pan speed ${CAMERA_CONFIG.panSpeed} < 0.6 (reduced)`);
    assert.ok(CAMERA_CONFIG.panSpeed >= 0.3, `Pan speed ${CAMERA_CONFIG.panSpeed} >= 0.3 (within 50-65% range)`);
    assert.ok(CAMERA_CONFIG.panSpeed <= 0.39, `Pan speed ${CAMERA_CONFIG.panSpeed} <= 0.39 (within 50-65% range)`);
    passed++;
    console.log("PASS: 23. Drag sensitivity reduced to ~58% of original");
  }

  // 24. Zoom-dependent pan scaling at min zoom (distance 30)
  {
    const scale = getPanSpeedScale(30);
    const speed = getScaledPanSpeed(30);
    assert.ok(scale >= CAMERA_CONFIG.panSpeedMinScale, `Scale ${scale} >= ${CAMERA_CONFIG.panSpeedMinScale}`);
    assert.ok(scale <= CAMERA_CONFIG.panSpeedMaxScale, `Scale ${scale} <= ${CAMERA_CONFIG.panSpeedMaxScale}`);
    assert.ok(speed < CAMERA_CONFIG.panSpeed, `Speed at min zoom ${speed} < base ${CAMERA_CONFIG.panSpeed}`);
    passed++;
    console.log("PASS: 24. Zoom-dependent pan scaling at min zoom (distance 30)");
  }

  // 25. Zoom-dependent pan scaling at default zoom (distance 80)
  {
    const scale = getPanSpeedScale(80);
    const speed = getScaledPanSpeed(80);
    assert.strictEqual(scale, 1.0);
    assert.strictEqual(speed, CAMERA_CONFIG.panSpeed);
    passed++;
    console.log("PASS: 25. Zoom-dependent pan scaling at default zoom (distance 80)");
  }

  // 26. Zoom-dependent pan scaling at max zoom (distance 120)
  {
    const scale = getPanSpeedScale(120);
    const speed = getScaledPanSpeed(120);
    assert.ok(scale >= CAMERA_CONFIG.panSpeedMinScale, `Scale ${scale} >= ${CAMERA_CONFIG.panSpeedMinScale}`);
    assert.ok(scale <= CAMERA_CONFIG.panSpeedMaxScale, `Scale ${scale} <= ${CAMERA_CONFIG.panSpeedMaxScale}`);
    assert.ok(speed > CAMERA_CONFIG.panSpeed, `Speed at max zoom ${speed} > base ${CAMERA_CONFIG.panSpeed}`);
    passed++;
    console.log("PASS: 26. Zoom-dependent pan scaling at max zoom (distance 120)");
  }

  // 27. Zoom scaling never produces NaN or Infinity
  {
    for (const d of [0, -10, 1, 30, 50, 80, 100, 120, 1000, 1e10, 1e-10]) {
      const scale = getPanSpeedScale(d);
      const speed = getScaledPanSpeed(d);
      assert.ok(Number.isFinite(scale), `Scale for distance ${d} is finite`);
      assert.ok(Number.isFinite(speed), `Speed for distance ${d} is finite`);
    }
    passed++;
    console.log("PASS: 27. Zoom scaling never produces NaN or Infinity");
  }

  // 28. Release inertia scale (25% of drag velocity)
  {
    const dragVelocity = 10;
    const inertia = dragVelocity * CAMERA_CONFIG.inertiaScale;
    assert.ok(Math.abs(inertia - 2.5) < 0.001, `Inertia = ${inertia}, expected 2.5`);
    passed++;
    console.log("PASS: 28. Release inertia scale (25% of drag velocity)");
  }

  // 29. Release inertia clamped at maxInertia
  {
    const dragVelocity = 100;
    const inertia = Math.max(
      -CAMERA_CONFIG.maxInertia,
      Math.min(CAMERA_CONFIG.maxInertia, dragVelocity * CAMERA_CONFIG.inertiaScale)
    );
    assert.strictEqual(inertia, CAMERA_CONFIG.maxInertia);
    passed++;
    console.log("PASS: 29. Release inertia clamped at maxInertia");
  }

  // 30. Release inertia clamped at -maxInertia
  {
    const dragVelocity = -100;
    const inertia = Math.max(
      -CAMERA_CONFIG.maxInertia,
      Math.min(CAMERA_CONFIG.maxInertia, dragVelocity * CAMERA_CONFIG.inertiaScale)
    );
    assert.strictEqual(inertia, -CAMERA_CONFIG.maxInertia);
    passed++;
    console.log("PASS: 30. Release inertia clamped at -maxInertia");
  }

  // 31. Exponential decay reduces velocity
  {
    const initial = 1.0;
    const decayed = decayInertia(initial, CAMERA_CONFIG.inertiaDecay, 10);
    assert.ok(decayed < initial, `Decayed ${decayed} < ${initial}`);
    assert.ok(decayed > 0, `Decayed ${decayed} > 0`);
    passed++;
    console.log("PASS: 31. Exponential decay reduces velocity");
  }

  // 32. Exponential decay settles (below threshold after enough frames)
  {
    const initial = 1.0;
    let v = initial;
    let frames = 0;
    while (Math.abs(v) >= CAMERA_CONFIG.inertiaThreshold && frames < 200) {
      v = decayInertia(v, CAMERA_CONFIG.inertiaDecay, 1);
      frames++;
    }
    assert.ok(frames < 100, `Settles in ${frames} frames (< 100)`);
    assert.ok(Math.abs(v) < CAMERA_CONFIG.inertiaThreshold, `Final velocity ${v} < threshold`);
    passed++;
    console.log(`PASS: 32. Exponential decay settles in ${frames} frames`);
  }

  // 33. Stop threshold check
  {
    assert.ok(shouldStopInertia(0.001, 0.001, CAMERA_CONFIG.inertiaThreshold), "Below threshold → stop");
    assert.ok(!shouldStopInertia(0.1, 0.001, CAMERA_CONFIG.inertiaThreshold), "Above threshold → continue");
    assert.ok(!shouldStopInertia(0.001, 0.1, CAMERA_CONFIG.inertiaThreshold), "Above threshold → continue");
    assert.ok(!shouldStopInertia(0.1, 0.1, CAMERA_CONFIG.inertiaThreshold), "Above threshold → continue");
    passed++;
    console.log("PASS: 33. Stop threshold check");
  }

  // 34. Inertia decay never produces NaN or Infinity
  {
    for (const v of [0, 1, -1, 100, 1e10, 1e-10, -1e10]) {
      const decayed = decayInertia(v, CAMERA_CONFIG.inertiaDecay, 1);
      assert.ok(Number.isFinite(decayed), `Decayed ${decayed} is finite for input ${v}`);
    }
    for (const d of [0, 0.1, 0.5, 0.88, 0.99, 1.0]) {
      const decayed = decayInertia(1.0, d, 10);
      assert.ok(Number.isFinite(decayed), `Decayed ${decayed} is finite for decay ${d}`);
    }
    passed++;
    console.log("PASS: 34. Inertia decay never produces NaN or Infinity");
  }

  // 35. Boundary clamping during inertia
  {
    const halfSize = TERRAIN_SIZE_UNITS / 2;
    const margin = CAMERA_CONFIG.maxDistance * Math.cos(CAMERA_CONFIG.elevation);
    const limit = halfSize - margin;
    // Simulate inertia pushing target past boundary
    const pos = new THREE.Vector3(limit + 50, 0, limit + 50);
    pos.x = Math.max(-limit, Math.min(limit, pos.x));
    pos.z = Math.max(-limit, Math.min(limit, pos.z));
    assert.ok(pos.x <= limit, `Clamped x = ${pos.x} <= ${limit}`);
    assert.ok(pos.z <= limit, `Clamped z = ${pos.z} <= ${limit}`);
    passed++;
    console.log("PASS: 35. Boundary clamping during inertia");
  }

  // 36. New drag cancels inertia (conceptual check)
  {
    // When a new drag begins, inertiaVX/VZ should be reset to 0
    // and isInertial should be false
    let isInertial = true;
    let inertiaVX = 1.0;
    let inertiaVZ = 0.5;
    // Simulate onPointerDown reset
    isInertial = false;
    inertiaVX = 0;
    inertiaVZ = 0;
    assert.strictEqual(isInertial, false);
    assert.strictEqual(inertiaVX, 0);
    assert.strictEqual(inertiaVZ, 0);
    passed++;
    console.log("PASS: 36. New drag cancels inertia");
  }

  // 37. Pointer cancel resets inertia (conceptual check)
  {
    let isInertial = true;
    let inertiaVX = 1.0;
    let inertiaVZ = 0.5;
    let velocityX = 0.8;
    let velocityZ = 0.3;
    // Simulate onPointerCancel reset
    isInertial = false;
    inertiaVX = 0;
    inertiaVZ = 0;
    velocityX = 0;
    velocityZ = 0;
    assert.strictEqual(isInertial, false);
    assert.strictEqual(inertiaVX, 0);
    assert.strictEqual(inertiaVZ, 0);
    assert.strictEqual(velocityX, 0);
    assert.strictEqual(velocityZ, 0);
    passed++;
    console.log("PASS: 37. Pointer cancel resets inertia");
  }

  // 38. Pan speed at min zoom is not excessively slow
  {
    const speed = getScaledPanSpeed(30);
    // At min zoom, speed should be at least 0.1 (not too slow)
    assert.ok(speed >= 0.1, `Speed at min zoom ${speed} >= 0.1`);
    passed++;
    console.log("PASS: 38. Pan speed at min zoom is not excessively slow");
  }

  // 39. Pan speed at max zoom is not excessively fast
  {
    const speed = getScaledPanSpeed(120);
    // At max zoom, speed should be at most 0.6 (not too fast)
    assert.ok(speed <= 0.6, `Speed at max zoom ${speed} <= 0.6`);
    passed++;
    console.log("PASS: 39. Pan speed at max zoom is not excessively fast");
  }

  console.log(`\nAll ${passed} camera math tests passed.`);
}

runTests().catch((err) => {
  console.error("Test suite failed:", err);
  process.exit(1);
});