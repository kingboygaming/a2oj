"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import * as THREE from "three";

/**
 * AssetLoader — Quản lý tải và cache ảnh cho hệ thống rendering 2D.
 *
 * Tính năng:
 * - Load ảnh một lần, cache trong bộ nhớ (Map<string, HTMLImageElement>)
 * - Tránh tải lại asset không cần thiết (lazy loading)
 * - Hỗ trợ preload danh sách asset trước khi sử dụng
 * - Trả về texture Three.js từ cache để dùng trong Sprite/Plane
 */

interface AssetLoaderState {
  generation: number;
  images: Map<string, HTMLImageElement>;
  textures: Map<string, THREE.Texture>;
  loading: Map<string, Promise<HTMLImageElement>>;
  textureLoading: Map<string, Promise<THREE.Texture>>;
  errors: Map<string, string>;
  textureRefs: Map<THREE.Texture, number>;
  pendingDisposeTextures: Set<THREE.Texture>;
  disposedTextures: WeakSet<THREE.Texture>;
}

const loaderState: AssetLoaderState = {
  generation: 0,
  images: new Map(),
  textures: new Map(),
  loading: new Map(),
  textureLoading: new Map(),
  errors: new Map(),
  textureRefs: new Map(),
  pendingDisposeTextures: new Set(),
  disposedTextures: new WeakSet(),
};

/**
 * Trả về cache generation hiện tại (tăng mỗi lần clearCache() chạy).
 */
export function getCacheGeneration(): number {
  return loaderState.generation;
}

/**
 * Kiểm tra texture đã bị dispose chưa.
 */
export function isTextureDisposed(texture: THREE.Texture | null | undefined): boolean {
  return !texture || loaderState.disposedTextures.has(texture);
}

const clearCacheListeners = new Set<() => void>();

/**
 * Đăng ký callback được gọi khi clearCache() chạy (dùng bởi SpriteManager).
 */
export function onClearCache(listener: () => void): () => void {
  clearCacheListeners.add(listener);
  return () => {
    clearCacheListeners.delete(listener);
  };
}

function disposeTextureSafely(texture: THREE.Texture | null | undefined): void {
  if (!texture || loaderState.disposedTextures.has(texture)) return;
  loaderState.disposedTextures.add(texture);
  loaderState.pendingDisposeTextures.delete(texture);
  loaderState.textureRefs.delete(texture);
  texture.dispose();
}

/**
 * Đánh dấu một texture đang được sử dụng bởi sprite/mesh để tránh bị dispose khi clearCache().
 */
export function retainTexture(texture: THREE.Texture): void {
  if (loaderState.disposedTextures.has(texture)) return;
  const count = loaderState.textureRefs.get(texture) ?? 0;
  loaderState.textureRefs.set(texture, count + 1);
}

/**
 * Giải phóng một reference tới texture. Nếu texture đang chờ dispose và refCount về 0, dispose ngay.
 */
export function releaseTexture(texture: THREE.Texture): void {
  const count = loaderState.textureRefs.get(texture) ?? 0;
  if (count <= 1) {
    loaderState.textureRefs.delete(texture);
    if (loaderState.pendingDisposeTextures.has(texture)) {
      disposeTextureSafely(texture);
    }
  } else {
    loaderState.textureRefs.set(texture, count - 1);
  }
}

/**
 * Tải một ảnh từ URL, cache lại và trả về promise.
 * Nếu ảnh đã được tải trước đó, trả về ngay lập tức.
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  if (loaderState.images.has(src)) {
    return Promise.resolve(loaderState.images.get(src)!);
  }

  if (loaderState.loading.has(src)) {
    return loaderState.loading.get(src)!;
  }

  const gen = loaderState.generation;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (loaderState.generation === gen) {
        loaderState.images.set(src, img);
        loaderState.loading.delete(src);
        loaderState.errors.delete(src);
      }
      resolve(img);
    };
    img.onerror = () => {
      const msg = `Failed to load image: ${src}`;
      if (loaderState.generation === gen) {
        loaderState.loading.delete(src);
        loaderState.errors.set(src, msg);
      }
      reject(new Error(msg));
    };
    img.src = src;
  });

  loaderState.loading.set(src, promise);
  return promise;
}

/**
 * Tải nhiều ảnh cùng lúc, trả về khi tất cả hoàn thành.
 */
export function loadImages(srcs: string[]): Promise<HTMLImageElement[]> {
  return Promise.all(srcs.map((src) => loadImage(src)));
}

/**
 * Lấy ảnh đã cache. Trả về null nếu chưa tải.
 */
export function getImage(src: string): HTMLImageElement | null {
  return loaderState.images.get(src) ?? null;
}

/**
 * Kiểm tra xem ảnh đã được tải chưa.
 */
export function isLoaded(src: string): boolean {
  return loaderState.images.has(src);
}

/**
 * Lấy danh sách các src đã lỗi.
 */
export function getErrors(): Map<string, string> {
  return new Map(loaderState.errors);
}

/**
 * Xóa toàn bộ cache (dùng khi thay đổi art direction hoặc logout).
 */
export function clearCache(): void {
  loaderState.generation += 1;
  for (const texture of loaderState.textures.values()) {
    const refs = loaderState.textureRefs.get(texture) ?? 0;
    if (refs > 0) {
      // Còn sprite đang giữ reference: đánh dấu chờ dispose khi release cuối cùng
      loaderState.pendingDisposeTextures.add(texture);
    } else {
      disposeTextureSafely(texture);
    }
  }
  loaderState.images.clear();
  loaderState.textures.clear();
  loaderState.loading.clear();
  loaderState.textureLoading.clear();
  loaderState.errors.clear();
  for (const listener of clearCacheListeners) {
    listener();
  }
}

/**
 * Hook React để dùng AssetLoader trong component.
 * Trả về trạng thái load và hàm loadImage.
 */
export function useAssetLoader() {
  const [loadedCount, setLoadedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadAsset = useCallback((src: string) => {
    return loadImage(src).then(() => {
      if (isMountedRef.current) {
        setLoadedCount((c) => c + 1);
      }
    });
  }, []);

  const loadAssetBatch = useCallback((srcs: string[]) => {
    if (isMountedRef.current) {
      setTotalCount(srcs.length);
      setLoadedCount(0);
    }
    return loadImages(srcs).then((imgs) => {
      if (isMountedRef.current) {
        setLoadedCount(imgs.length);
      }
      return imgs;
    });
  }, []);

  const progress = totalCount > 0 ? loadedCount / totalCount : 0;

  return {
    loadImage: loadAsset,
    loadImages: loadAssetBatch,
    getImage,
    isLoaded,
    progress,
    loadedCount,
    totalCount,
    getErrors,
    clearCache,
  };
}

/**
 * Chuyển HTMLImageElement thành Three.js Texture.
 * Dùng cho việc tạo texture từ ảnh đã cache.
 */
export function createTextureFromImage(
  src: string,
  options?: {
    wrapS?: THREE.Wrapping;
    wrapT?: THREE.Wrapping;
    magFilter?: THREE.MagnificationTextureFilter;
    minFilter?: THREE.MinificationTextureFilter;
    generateMipmaps?: boolean;
  }
): Promise<THREE.Texture> {
  const gen = loaderState.generation;
  return loadImage(src).then((img) => {
    if (loaderState.generation !== gen) {
      const currentCached = loaderState.textures.get(src);
      if (currentCached && !loaderState.disposedTextures.has(currentCached) && !options) {
        return currentCached;
      }
      throw new Error(`Cache cleared while creating texture for ${src}`);
    }

    const existing = loaderState.textures.get(src);
    if (existing && !loaderState.disposedTextures.has(existing) && !options) {
      return existing;
    }

    const texture = new THREE.Texture(img);
    texture.wrapS = options?.wrapS ?? THREE.ClampToEdgeWrapping;
    texture.wrapT = options?.wrapT ?? THREE.ClampToEdgeWrapping;
    texture.magFilter = options?.magFilter ?? THREE.NearestFilter;
    texture.minFilter = options?.minFilter ?? THREE.NearestFilter;
    texture.generateMipmaps = options?.generateMipmaps ?? false;
    texture.needsUpdate = true;

    if (existing && existing !== texture) {
      const refs = loaderState.textureRefs.get(existing) ?? 0;
      if (refs > 0) {
        loaderState.pendingDisposeTextures.add(existing);
      } else {
        disposeTextureSafely(existing);
      }
    }

    loaderState.textures.set(src, texture);
    return texture;
  });
}

/**
 * Lấy texture đã tạo từ cache.
 */
export function getTexture(src: string): THREE.Texture | null {
  const tex = loaderState.textures.get(src) ?? null;
  if (tex && loaderState.disposedTextures.has(tex)) {
    loaderState.textures.delete(src);
    return null;
  }
  return tex;
}

/**
 * Tải ảnh và tạo texture, cache cả hai (deduplicated).
 */
export function loadTexture(src: string): Promise<THREE.Texture> {
  const cached = getTexture(src);
  if (cached) {
    return Promise.resolve(cached);
  }
  const inFlight = loaderState.textureLoading.get(src);
  if (inFlight) {
    return inFlight;
  }

  const gen = loaderState.generation;
  const promise = createTextureFromImage(src).finally(() => {
    if (loaderState.generation === gen) {
      loaderState.textureLoading.delete(src);
    }
  });
  loaderState.textureLoading.set(src, promise);
  return promise;
}
