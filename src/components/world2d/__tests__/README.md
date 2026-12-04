# World2D Lifecycle & Preload Tests (Milestone 0.1 / 0.2)

## Test File Locations

- `src/components/world2d/__tests__/m01-lifecycle.test.mts`
- `src/components/world2d/__tests__/m01-preload.test.mts`

## Execution

Run from the repository root (`d:\a2clttoj`):

```bash
npx tsx src/components/world2d/__tests__/m01-lifecycle.test.mts
npx tsx src/components/world2d/__tests__/m01-preload.test.mts
```

## What Each Suite Verifies

### `m01-lifecycle.test.mts` (8 checks)

Exercises production logic in `AssetLoader.tsx`, `SpriteManager.tsx`, and Three.js `InstancedMesh`:

1. **Old-load-first resolution across `clearCache()`**: Verifies stale in-flight `createTextureFromImage()` / `loadTexture()` rejects without allocating/caching a stale texture and does not clear new-generation in-flight tracking.
2. **New-load-first resolution across `clearCache()`**: Verifies new-generation cache entries are not overwritten or disposed when an older-generation load resolves afterwards.
3. **Cache clearing during texture creation**: Verifies `createTextureFromImage()` with options rejects cleanly if `clearCache()` increments the cache generation mid-load.
4. **Cache clearing between texture creation and consumer retention**: Verifies unretained textures are disposed immediately on `clearCache()` and `retainTexture()` on an already-disposed texture is a no-op.
5. **Active texture survival until final release & disposed rejection**: Verifies multi-consumer `retainTexture()` keeps a texture alive across `clearCache()` until the final `releaseTexture()` call, after which `isTextureDisposed()` is `true` and `getTexture()` returns `null`.
6. **Failed-load retry and stale error cleanup**: Verifies old-generation errors do not pollute new generations and same-generation retries clear prior entries in `getErrors()`.
7. **SpriteManager cache-generation race**: Verifies `loadSpriteTexture()` retains only valid current-generation textures across `clearCache()` races (both new-load-first and old-load-first).
8. **InstancedMesh bounding volume updates**: Verifies `computeBoundingBox()` and `computeBoundingSphere()` reflect active `count` and instance matrices, including shrinking when `count` decreases.

### `m01-preload.test.mts` (3 checks)

Exercises `PreloadAssets` in `WorldScene2D.tsx` with `react-dom/client`:

1. **Equivalent asset arrays**: Re-rendering with a new array reference containing identical `assetIds` and new inline callbacks does not re-trigger image loads, and invokes the latest `onComplete` / `onProgress` refs.
2. **Unmount cancellation**: Unmounting before image resolution or rejection prevents `onComplete` and `onError` callbacks from firing and produces no `unhandledRejection`.
3. **Rejection & error reporting**: Failed image loads are caught, reported via `onError` and `console.error`, do not invoke `onComplete`, and do not trigger `process` `unhandledRejection`.

## Mocked Dependencies

- **`globalThis.Image` (both suites)**: Replaced with a deterministic controllable `MockImage` class exposing `triggerLoad()` and `triggerError()` to simulate async browser image loading and race ordering without network or DOM image decoding.
- **Minimal DOM globals (`m01-preload.test.mts`)**: Stubs `document`, `window`, `HTMLElement`, `HTMLIFrameElement`, `Element`, `Node`, and `IS_REACT_ACT_ENVIRONMENT` so `react-dom/client`'s `createRoot` can mount/unmount `PreloadAssets` (which renders `null`) in Node.js without `jsdom`.

## Remaining Coverage Limitations

- **Full R3F `<Canvas>` / WebGL rendering**: `SpriteRenderer` and `BatchSpriteRenderer` rely on `@react-three/fiber` (`useThree`, `useFrame`, `<primitive>`) and a WebGL/R3F reconciler, so their React mount/unmount and `useFrame` culling paths are not mounted in headless Node.js. Instead, their underlying texture ownership (`retainTexture`/`releaseTexture`/`isTextureDisposed`) and `InstancedMesh` bounding-volume recomputation are tested directly in `m01-lifecycle.test.mts`.
- **Real browser image decoding & GPU upload**: Texture upload to WebGL (`gl.texImage2D`) and actual image decoding are outside Node.js scope and require browser/Playwright E2E verification.
