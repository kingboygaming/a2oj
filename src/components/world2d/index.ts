/**
 * A2 Kingdom — 2D Rendering Foundation (Stage 3)
 *
 * Export tất cả module của hệ thống rendering 2D Hand-painted Fantasy.
 * Dùng OrthographicCamera + Three.js Sprite, không rebuild engine mới.
 */

export {
  loadImage,
  loadImages,
  getImage,
  isLoaded,
  getErrors,
  clearCache,
  useAssetLoader,
  createTextureFromImage,
  getTexture,
  loadTexture,
} from "./AssetLoader";

export type { SpriteInfo, SpriteDefinition } from "./SpriteManager";
export {
  registerSprite,
  registerSprites,
  getSprite,
  getSpriteIds,
  loadSpriteTexture,
  loadSpriteTextures,
  useSpriteManager,
  createSpriteMaterial,
  createSpriteInfo,
} from "./SpriteManager";

export type { LayerID, LayerName } from "./LayerManager";
export {
  LAYERS,
  LayerManager,
  layerManager,
  registerToLayer,
  getLayerId,
} from "./LayerManager";

export type { SpriteRendererProps, BatchSpriteProps } from "./SpriteRenderer";
export { SpriteRenderer, BatchSpriteRenderer } from "./SpriteRenderer";

export type { AssetCategory, ManifestEntry } from "./assetManifest";
export {
  ASSET_DEFINITIONS,
  MANIFEST,
  PENDING_ASSETS,
  registerManifest,
  preloadManifest,
  getManifestEntry,
  isAssetLoaded,
  getLoadErrors,
} from "./assetManifest";

export type {
  AnimationFrame,
  AnimationDefinition,
  SpriteSheetDefinition,
} from "./AnimationController";
export {
  registerSpriteSheet,
  getSpriteSheet,
  playAnimation,
  stopAnimation,
  pauseAnimation,
  resumeAnimation,
  getCurrentFrame,
  isPlaying,
  updateAnimations,
  useAnimationController,
  createIdleAnimation,
  createWalkAnimation,
} from "./AnimationController";

export { projectRenderTo2D, worldTo2D } from "./coords2d";
export type { WorldScene2DProps, Layer2DProps, PreloadAssetsProps } from "./WorldScene2D";
export { WorldScene2D, Layer2D, BackgroundLayer, PreloadAssets } from "./WorldScene2D";
export type { WorldContent2DProps } from "./WorldContent2D";
export { WorldContent2D } from "./WorldContent2D";
export type { Terrain2DProps } from "./Terrain2D";
export { Terrain2D } from "./Terrain2D";
export type { Vegetation2DProps } from "./Vegetation2D";
export { Vegetation2D } from "./Vegetation2D";
export type { Castle2DProps } from "./Castle2D";
export { Castle2D } from "./Castle2D";
export type { WorldMap2DProps } from "./WorldMap2D";
export { WorldMap2D } from "./WorldMap2D";
export type { Army2DProps } from "./Army2D";
export { Army2D } from "./Army2D";
export type { RemoteCastles2DProps } from "./RemoteCastles2D";
export { RemoteCastles2D } from "./RemoteCastles2D";
export type { FogOfWar2DProps } from "./FogOfWar2D";
export { FogOfWar2D } from "./FogOfWar2D";
export type { Effects2DProps, WorldEffectItem, EffectSpriteKind } from "./Effects2D";
export { Effects2D } from "./Effects2D";
