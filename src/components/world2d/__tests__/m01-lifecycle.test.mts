import assert from "node:assert/strict";
import * as THREE from "three";

// --- Controllable Mock Image ---
interface MockImageControl {
  src: string;
  crossOrigin: string | null;
  width: number;
  height: number;
  onload: (() => void) | null;
  onerror: ((err: unknown) => void) | null;
  triggerLoad: () => void;
  triggerError: () => void;
}

const createdImages: MockImageControl[] = [];

class MockImage implements MockImageControl {
  src = "";
  crossOrigin: string | null = null;
  width = 64;
  height = 64;
  onload: (() => void) | null = null;
  onerror: ((err: unknown) => void) | null = null;

  constructor() {
    createdImages.push(this);
  }

  triggerLoad() {
    this.onload?.();
  }

  triggerError() {
    this.onerror?.(new Error(`Mock load error for ${this.src}`));
  }
}

(globalThis as unknown as { Image: typeof MockImage }).Image = MockImage;

import {
  loadImage,
  getImage,
  isLoaded,
  getErrors,
  clearCache,
  getCacheGeneration,
  createTextureFromImage,
  getTexture,
  loadTexture,
  retainTexture,
  releaseTexture,
  isTextureDisposed,
} from "../AssetLoader";
import { registerSprite, loadSpriteTexture } from "../SpriteManager";

const flushMicrotasks = () => new Promise((r) => setTimeout(r, 0));

async function runTests() {
  let passed = 0;

  // 1. Old-load-first resolution order across clearCache()
  {
    clearCache();
    createdImages.length = 0;
    const gen0 = getCacheGeneration();

    const pOld = loadTexture("hero.png");
    assert.equal(createdImages.length, 1);
    const oldImg = createdImages[0];

    clearCache();
    const gen1 = getCacheGeneration();
    assert.equal(gen1, gen0 + 1);

    const pNew = loadTexture("hero.png");
    const pNewDedup = loadTexture("hero.png");
    assert.equal(pNew, pNewDedup, "Same-generation loadTexture should deduplicate");
    assert.equal(createdImages.length, 2);
    const newImg = createdImages[1];

    // Resolve old load FIRST: createTextureFromImage must reject without allocating/caching a stale texture
    oldImg.triggerLoad();
    await assert.rejects(pOld, /Cache cleared while creating texture for hero\.png/);
    await flushMicrotasks();

    assert.equal(getImage("hero.png"), null, "Old load must not populate new generation image cache");
    assert.equal(getTexture("hero.png"), null, "Old load must not populate new generation texture cache");

    // Verify new generation in-flight promise is still deduplicated (old load did not delete textureLoading)
    const pNewDedupAfterOld = loadTexture("hero.png");
    assert.equal(pNewDedupAfterOld, pNew, "Old load must not delete new generation in-flight entry");

    // Resolve new load SECOND
    newImg.triggerLoad();
    const newTex = await pNew;
    await flushMicrotasks();

    assert.equal(getImage("hero.png"), newImg as unknown as HTMLImageElement);
    assert.equal(getTexture("hero.png"), newTex);
    assert.equal(isTextureDisposed(newTex), false);
    passed++;
    console.log("PASS: 1. Old-load-first resolution order across clearCache()");
  }

  // 2. New-load-first resolution order across clearCache()
  {
    clearCache();
    createdImages.length = 0;

    const pOld = loadTexture("tree.png");
    const oldImg = createdImages[0];

    clearCache();

    const pNew = loadTexture("tree.png");
    const newImg = createdImages[1];

    // Resolve new load FIRST
    newImg.triggerLoad();
    const newTex = await pNew;
    await flushMicrotasks();

    assert.equal(getImage("tree.png"), newImg as unknown as HTMLImageElement);
    assert.equal(getTexture("tree.png"), newTex);

    // Resolve old load SECOND: returns existing valid new-generation texture without overwriting or disposing it
    oldImg.triggerLoad();
    const oldResolved = await pOld;
    await flushMicrotasks();

    assert.equal(oldResolved, newTex, "Old load after new load should reuse current valid cached texture");
    assert.equal(getImage("tree.png"), newImg as unknown as HTMLImageElement, "Stale image must not overwrite new image");
    assert.equal(getTexture("tree.png"), newTex, "Stale texture must not overwrite new texture");
    assert.equal(isTextureDisposed(newTex), false, "Stale load must not dispose new texture");
    passed++;
    console.log("PASS: 2. New-load-first resolution order across clearCache()");
  }

  // 3. Cache clearing during texture creation (createTextureFromImage)
  {
    clearCache();
    createdImages.length = 0;

    const pCreate = createTextureFromImage("cleared-mid-create.png", {
      generateMipmaps: true,
    });
    assert.equal(createdImages.length, 1);
    const img = createdImages[0];

    clearCache();
    img.triggerLoad();

    await assert.rejects(pCreate, /Cache cleared while creating texture for cleared-mid-create\.png/);
    assert.equal(getTexture("cleared-mid-create.png"), null);
    passed++;
    console.log("PASS: 3. Cache clearing during texture creation");
  }

  // 4. Cache clearing between texture creation and consumer retention
  {
    clearCache();
    createdImages.length = 0;

    const pTex = loadTexture("race-retain.png");
    createdImages[0].triggerLoad();
    const tex = await pTex;

    // Cache is cleared before consumer calls retainTexture(tex)
    clearCache();

    assert.equal(isTextureDisposed(tex), true, "Unretained texture must be disposed immediately on clearCache()");
    assert.equal(getTexture("race-retain.png"), null);

    // Consumer attempting to retain a disposed texture must be a no-op
    retainTexture(tex);
    assert.equal(isTextureDisposed(tex), true, "Retaining an already-disposed texture must not resurrect it");
    passed++;
    console.log("PASS: 4. Cache clearing between texture creation and consumer retention");
  }

  // 5. Active texture survival until final release & disposed texture rejection
  {
    clearCache();
    createdImages.length = 0;

    const pTex = loadTexture("retained.png");
    createdImages[0].triggerLoad();
    const tex = await pTex;

    // Two active consumers retain the texture
    retainTexture(tex);
    retainTexture(tex);
    clearCache();

    assert.equal(isTextureDisposed(tex), false, "Retained texture must survive clearCache()");
    assert.equal(getTexture("retained.png"), null, "Cleared texture must not be returned by getTexture()");

    // First release leaves 1 active consumer
    releaseTexture(tex);
    assert.equal(isTextureDisposed(tex), false, "Texture must survive until final release");

    // Final release disposes the pending-dispose texture
    releaseTexture(tex);
    assert.equal(isTextureDisposed(tex), true, "Pending-dispose texture must dispose on final release");
    assert.equal(isTextureDisposed(null), true);
    assert.equal(isTextureDisposed(undefined), true);
    passed++;
    console.log("PASS: 5. Active texture survival until final release & disposed rejection");
  }

  // 6. Failed-load retry and stale error cleanup
  {
    clearCache();
    createdImages.length = 0;

    // 6a. Stale error from old generation must not pollute new generation
    const pOld = loadImage("stale-err.png");
    const oldImg = createdImages[0];

    clearCache();

    const pNew = loadImage("stale-err.png");
    const newImg = createdImages[1];

    oldImg.triggerError();
    await assert.rejects(pOld, /Failed to load image: stale-err\.png/);
    assert.equal(getErrors().has("stale-err.png"), false, "Stale error must not pollute new generation");

    newImg.triggerLoad();
    await pNew;
    assert.equal(isLoaded("stale-err.png"), true);
    assert.equal(getErrors().size, 0);

    // 6b. Same-generation failed load followed by successful retry clears error
    const pFail = loadImage("flaky.png");
    const failImg = createdImages[2];
    failImg.triggerError();
    await assert.rejects(pFail, /Failed to load image: flaky\.png/);
    assert.equal(getErrors().get("flaky.png"), "Failed to load image: flaky.png");

    const pRetry = loadImage("flaky.png");
    const retryImg = createdImages[3];
    retryImg.triggerLoad();
    const img = await pRetry;
    assert.equal(img, retryImg as unknown as HTMLImageElement);
    assert.equal(getErrors().has("flaky.png"), false, "Successful retry must clear previous error");
    assert.equal(isLoaded("flaky.png"), true);
    passed++;
    console.log("PASS: 6. Failed-load retry and stale error cleanup");
  }

  // 7. SpriteManager cache-generation race
  {
    clearCache();
    createdImages.length = 0;
    registerSprite({
      id: "hero_sprite",
      assetId: "hero-sprite.png",
      size: { width: 64, height: 64 },
    });

    const pOld = loadSpriteTexture("hero_sprite");
    const oldImg = createdImages[0];

    clearCache();

    const pNew = loadSpriteTexture("hero_sprite");
    const newImg = createdImages[1];

    newImg.triggerLoad();
    const newTex = await pNew;
    oldImg.triggerLoad();
    await pOld;

    const cachedTex = await loadSpriteTexture("hero_sprite");
    assert.equal(cachedTex, newTex, "SpriteManager must keep new-generation texture");
    assert.ok(cachedTex !== null && !isTextureDisposed(cachedTex));

    // Also verify old-load-first in SpriteManager: old load rejects, new load succeeds cleanly
    clearCache();
    createdImages.length = 0;
    const pOld2 = loadSpriteTexture("hero_sprite");
    const oldImg2 = createdImages[0];

    clearCache();

    const pNew2 = loadSpriteTexture("hero_sprite");
    const newImg2 = createdImages[1];

    oldImg2.triggerLoad();
    await assert.rejects(pOld2, /Cache cleared while creating texture for hero-sprite\.png/);

    newImg2.triggerLoad();
    const newTex2 = await pNew2;
    assert.ok(newTex2 !== null && !isTextureDisposed(newTex2));
    assert.equal(await loadSpriteTexture("hero_sprite"), newTex2);
    passed++;
    console.log("PASS: 7. SpriteManager cache-generation race");
  }

  // 8. InstancedMesh bounding volume updates
  {
    const geom = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.SpriteMaterial();
    const mesh = new THREE.InstancedMesh(geom, mat, 2);
    mesh.count = 2;

    const dummy = new THREE.Object3D();
    dummy.position.set(0, 0, 0);
    dummy.scale.set(2, 2, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(0, dummy.matrix);

    dummy.position.set(100, 50, 0);
    dummy.scale.set(2, 2, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(1, dummy.matrix);

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.computeBoundingBox();

    assert.ok(mesh.boundingSphere !== null);
    assert.ok(mesh.boundingBox !== null);
    assert.ok(mesh.boundingBox.min.x <= -1 && mesh.boundingBox.max.x >= 101);
    assert.ok(mesh.boundingBox.min.y <= -1 && mesh.boundingBox.max.y >= 51);
    assert.ok(mesh.boundingSphere.radius > 50);

    // Shrink count to 1 and recompute: bounding volume must reflect active count
    mesh.count = 1;
    mesh.computeBoundingSphere();
    mesh.computeBoundingBox();
    assert.ok(mesh.boundingBox.max.x <= 1.001);
    assert.ok(mesh.boundingSphere.radius < 5);

    geom.dispose();
    mat.dispose();
    mesh.dispose();
    passed++;
    console.log("PASS: 8. InstancedMesh bounding volume updates");
  }

  console.log(`\nAll ${passed} lifecycle & bounding-volume tests passed.`);
}

runTests().catch((err) => {
  console.error("Test suite failed:", err);
  process.exit(1);
});
