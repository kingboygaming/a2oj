"use client";

import { useCallback } from "react";
import * as THREE from "three";
import {
  loadTexture,
  isLoaded,
  onClearCache,
  getCacheGeneration,
  isTextureDisposed,
} from "./AssetLoader";

/**
 * SpriteInfo — Thông tin về một sprite (vùng cắt từ sprite sheet hoặc ảnh đơn lẻ).
 */
export interface SpriteInfo {
  id: string;
  /** Asset ID dùng để load texture */
  assetId: string;
  /** Vùng cắt trong texture (nếu là sprite sheet), normalized [0,1] */
  uvRect?: { x: number; y: number; width: number; height: number };
  /** Kích thước thực tế của sprite (pixels) */
  size: { width: number; height: number };
  /** Pivot point (anchor), normalized [0,1], mặc định là trung tâm [0.5, 0.5] */
  pivot: { x: number; y: number };
}

/**
 * SpriteDefinition — Định nghĩa sprite từ spec.
 */
export interface SpriteDefinition {
  id: string;
  assetId: string;
  size: { width: number; height: number };
  pivot?: { x: number; y: number };
  uvRect?: { x: number; y: number; width: number; height: number };
}

/**
 * SpriteManager — Quản lý các sprite đã đăng ký và texture liên kết.
 *
 * Tính năng:
 * - Đăng ký sprite definition
 * - Ánh minh assetId → Three.js Texture
 * - Hỗ trợ sprite sheet (cắt vùng UV từ một texture lớn)
 * - Trả về SpriteInfo để dùng trong SpriteRenderer
 */

interface SpriteManagerState {
  sprites: Map<string, SpriteDefinition>;
  textures: Map<string, THREE.Texture>;
  loading: Map<string, Promise<THREE.Texture | null>>;
}

const spriteState: SpriteManagerState = {
  sprites: new Map(),
  textures: new Map(),
  loading: new Map(),
};

/**
 * Xóa cache texture trong SpriteManager (được gọi tự động khi AssetLoader.clearCache() chạy).
 */
export function clearSpriteCache(): void {
  spriteState.textures.clear();
  spriteState.loading.clear();
}

onClearCache(clearSpriteCache);

/**
 * Đăng ký một sprite definition.
 */
export function registerSprite(def: SpriteDefinition): void {
  spriteState.sprites.set(def.id, {
    ...def,
    pivot: def.pivot ?? { x: 0.5, y: 0.5 },
  });
}

/**
 * Đăng ký nhiều sprite cùng lúc.
 */
export function registerSprites(defs: SpriteDefinition[]): void {
  for (const def of defs) {
    registerSprite(def);
  }
}

/**
 * Lấy thông tin sprite theo id.
 */
export function getSprite(id: string): SpriteDefinition | null {
  return spriteState.sprites.get(id) ?? null;
}

/**
 * Lấy danh sách tất cả sprite id đã đăng ký.
 */
export function getSpriteIds(): string[] {
  return Array.from(spriteState.sprites.keys());
}

/**
 * Tải texture cho một sprite (nếu chưa có).
 */
export async function loadSpriteTexture(spriteId: string): Promise<THREE.Texture | null> {
  const sprite = getSprite(spriteId);
  if (!sprite) return null;

  // Nếu texture đã có và chưa bị dispose, trả về ngay
  const cached = spriteState.textures.get(sprite.assetId);
  if (cached) {
    if (!isTextureDisposed(cached)) {
      return cached;
    }
    spriteState.textures.delete(sprite.assetId);
  }

  // Nếu đang tải, chờ
  if (spriteState.loading.has(sprite.assetId)) {
    return spriteState.loading.get(sprite.assetId)!.then((tex) => {
      const current = spriteState.textures.get(sprite.assetId);
      if (current && !isTextureDisposed(current)) {
        return current;
      }
      return isTextureDisposed(tex) ? null : tex;
    });
  }

  const gen = getCacheGeneration();
  const promise = loadTexture(sprite.assetId)
    .then((tex) => {
      if (getCacheGeneration() !== gen || isTextureDisposed(tex)) {
        return null;
      }
      spriteState.textures.set(sprite.assetId, tex);
      return tex;
    })
    .finally(() => {
      if (getCacheGeneration() === gen) {
        spriteState.loading.delete(sprite.assetId);
      }
    });

  spriteState.loading.set(sprite.assetId, promise);
  return promise;
}

/**
 * Tải textures cho nhiều sprite cùng lúc.
 */
export async function loadSpriteTextures(spriteIds: string[]): Promise<Map<string, THREE.Texture>> {
  const results = new Map<string, THREE.Texture>();
  await Promise.all(
    spriteIds.map(async (id) => {
      const tex = await loadSpriteTexture(id);
      if (tex) results.set(id, tex);
    })
  );
  return results;
}

/**
 * Hook React để dùng SpriteManager trong component.
 */
export function useSpriteManager() {
  const register = useCallback((def: SpriteDefinition) => registerSprite(def), []);
  const registerBatch = useCallback((defs: SpriteDefinition[]) => registerSprites(defs), []);
  const get = useCallback((id: string) => getSprite(id), []);
  const load = useCallback((id: string) => loadSpriteTexture(id), []);
  const loadBatch = useCallback((ids: string[]) => loadSpriteTextures(ids), []);

  return {
    registerSprite: register,
    registerSprites: registerBatch,
    getSprite: get,
    getSpriteIds,
    loadSpriteTexture: load,
    loadSpriteTextures: loadBatch,
    isLoaded: (assetId: string) => isLoaded(assetId),
  };
}

/**
 * Tạo một Three.js SpriteMaterial từ texture đã có.
 */
export function createSpriteMaterial(texture: THREE.Texture): THREE.SpriteMaterial {
  return new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    fog: false,
  });
}

/**
 * Tạo một SpriteInfo từ definition + texture.
 */
export function createSpriteInfo(
  id: string,
  texture: THREE.Texture
): { info: SpriteInfo; material: THREE.SpriteMaterial } {
  const sprite = getSprite(id);
  if (!sprite) {
    throw new Error(`Sprite not registered: ${id}`);
  }

  const material = createSpriteMaterial(texture);

  const info: SpriteInfo = {
    id: sprite.id,
    assetId: sprite.assetId,
    size: sprite.size,
    pivot: sprite.pivot ?? { x: 0.5, y: 0.5 },
    uvRect: sprite.uvRect,
  };

  // Nếu có uvRect (sprite sheet), clone texture trước khi gán offset/repeat để không mutate texture dùng chung
  if (sprite.uvRect) {
    const clonedTexture = texture.clone();
    clonedTexture.offset.set(sprite.uvRect.x, sprite.uvRect.y);
    clonedTexture.repeat.set(sprite.uvRect.width, sprite.uvRect.height);
    clonedTexture.needsUpdate = true;
    material.map = clonedTexture;
    material.needsUpdate = true;
  }

  return { info, material };
}
