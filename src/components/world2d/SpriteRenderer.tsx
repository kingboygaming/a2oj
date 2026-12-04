"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { layerManager, LAYERS, type LayerName } from "./LayerManager";
import {
  getSprite,
  loadSpriteTexture,
  createSpriteMaterial,
  createSpriteInfo,
} from "./SpriteManager";
import { retainTexture, releaseTexture, isTextureDisposed } from "./AssetLoader";

/**
 * SpriteRendererProps — Thuộc tính cho component render một sprite 2D.
 */
export interface SpriteRendererProps {
  /** ID sprite đã đăng ký trong SpriteManager */
  spriteId: string;
  /** Vị trí trong thế giới (Three.js units, 1 unit = 200 meters) */
  position: [number, number, number];
  /** Kích thước hiển thị (Three.js units). Nếu không chỉ định, dùng kích thước gốc của sprite. */
  size?: [number, number];
  /** Layer name chuẩn (từ LAYERS) hoặc layerID tùy chỉnh */
  layer?: LayerName | number;
  /** Tên layer tùy chỉnh (dùng khi layer là số tùy chỉnh) */
  layerName?: string;
  /** Hiển thị hay không */
  visible?: boolean;
  /** Độ trong suốt (0-1) */
  opacity?: number;
  /** Quay quanh trục Z (radian) */
  rotation?: number;
  /** Có culling khi ngoài viewport không */
  cullOutsideViewport?: boolean;
  /** Callback khi texture loaded */
  onTextureLoaded?: (texture: THREE.Texture) => void;
  /** Optional pointer interaction handlers */
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
  onPointerOver?: (event: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (event: ThreeEvent<PointerEvent>) => void;
}

/**
 * SpriteRenderer — Render một sprite 2D sử dụng Three.js Sprite.
 *
 * Tính năng:
 * - Tự động load texture từ SpriteManager
 * - Tự động đăng ký vào LayerManager để quản lý Z-order
 * - Hỗ trợ culling khi ngoài viewport (tùy chọn)
 * - Hỗ trợ opacity, rotation, size, pivot tùy chỉnh
 * - Tự động hủy đăng ký và giải phóng tài nguyên khi component unmount
 */

export function SpriteRenderer({
  spriteId,
  position = [0, 0, 0],
  size,
  layer = "TROOPS",
  layerName,
  visible = true,
  opacity = 1,
  rotation = 0,
  cullOutsideViewport = true,
  onTextureLoaded,
  onClick,
  onPointerOver,
  onPointerOut,
}: SpriteRendererProps) {
  const { camera } = useThree();
  const spriteRef = useRef<THREE.Sprite | null>(null);
  if (!spriteRef.current) {
    spriteRef.current = new THREE.Sprite();
  }
  const materialRef = useRef<THREE.SpriteMaterial | null>(null);
  const textureRef = useRef<THREE.Texture | null>(null);
  const opacityRef = useRef(opacity);
  opacityRef.current = opacity;
  const rotationRef = useRef(rotation);
  rotationRef.current = rotation;
  const onTextureLoadedRef = useRef(onTextureLoaded);
  onTextureLoadedRef.current = onTextureLoaded;

  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reactId = useId();
  const layerID = typeof layer === "number" ? layer : LAYERS[layer];
  const objectId = `sprite-${spriteId}-${reactId}`;

  // Load texture khi component mount hoặc spriteId thay đổi
  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    setError(null);

    loadSpriteTexture(spriteId)
      .then((texture) => {
        if (cancelled) return;
        if (!texture || isTextureDisposed(texture)) {
          setError(`Texture not found or disposed for sprite: ${spriteId}`);
          return;
        }

        retainTexture(texture);
        textureRef.current = texture;

        const spriteDef = getSprite(spriteId);
        const material = spriteDef
          ? createSpriteInfo(spriteId, texture).material
          : createSpriteMaterial(texture);

        material.transparent = true;
        material.opacity = opacityRef.current;
        material.rotation = rotationRef.current;
        materialRef.current = material;

        if (spriteRef.current) {
          spriteRef.current.material = material;
          const pivotX = spriteDef?.pivot?.x ?? 0.5;
          const pivotY = spriteDef?.pivot?.y ?? 0.5;
          spriteRef.current.center.set(pivotX, 1 - pivotY);
        }

        setLoaded(true);
        onTextureLoadedRef.current?.(texture);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      cancelled = true;
      if (materialRef.current) {
        if (
          materialRef.current.map &&
          materialRef.current.map !== textureRef.current
        ) {
          materialRef.current.map.dispose();
        }
        materialRef.current.dispose();
        materialRef.current = null;
      }
      if (textureRef.current) {
        releaseTexture(textureRef.current);
        textureRef.current = null;
      }
    };
  }, [spriteId]);

  // Đăng ký vào LayerManager khi mount
  useEffect(() => {
    layerManager.register(objectId, layerID, layerName);
    return () => {
      layerManager.unregister(objectId);
    };
  }, [objectId, layerID, layerName]);

  // Cập nhật opacity khi thay đổi
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.opacity = opacity;
    }
  }, [opacity]);

  // Cập nhật visible khi thay đổi
  useEffect(() => {
    if (spriteRef.current) {
      spriteRef.current.visible = visible;
    }
  }, [visible]);

  // Cập nhật rotation khi thay đổi
  useEffect(() => {
    if (spriteRef.current) {
      spriteRef.current.rotation.z = rotation;
    }
    if (materialRef.current) {
      materialRef.current.rotation = rotation;
    }
  }, [rotation]);

  // Viewport culling (áp dụng cho OrthographicCamera)
  useFrame(() => {
    const sprite = spriteRef.current;
    if (!sprite || !camera || !loaded) return;

    if (cullOutsideViewport) {
      const cam = camera as THREE.OrthographicCamera;
      if (!cam.isOrthographicCamera) {
        sprite.visible = visible;
        return;
      }

      const zoom = Math.max(cam.zoom || 1, 0.0001);
      const viewHalfW = Math.abs((cam.right ?? 0) - (cam.left ?? 0)) / (2 * zoom);
      const viewHalfH = Math.abs((cam.top ?? 0) - (cam.bottom ?? 0)) / (2 * zoom);
      const viewCenterX =
        cam.position.x + ((cam.left ?? 0) + (cam.right ?? 0)) / (2 * zoom);
      const viewCenterY =
        cam.position.y + ((cam.top ?? 0) + (cam.bottom ?? 0)) / (2 * zoom);

      const viewMinX = viewCenterX - viewHalfW;
      const viewMaxX = viewCenterX + viewHalfW;
      const viewMinY = viewCenterY - viewHalfH;
      const viewMaxY = viewCenterY + viewHalfH;

      const spritePos = sprite.position;
      const w = Math.abs(sprite.scale.x);
      const h = Math.abs(sprite.scale.y);
      const cx = sprite.center.x;
      const cy = sprite.center.y;

      let minX: number;
      let maxX: number;
      let minY: number;
      let maxY: number;

      if (Math.abs(rotationRef.current) < 1e-5) {
        minX = spritePos.x - cx * w;
        maxX = spritePos.x + (1 - cx) * w;
        minY = spritePos.y - cy * h;
        maxY = spritePos.y + (1 - cy) * h;
      } else {
        const radius = Math.hypot(w, h);
        minX = spritePos.x - radius;
        maxX = spritePos.x + radius;
        minY = spritePos.y - radius;
        maxY = spritePos.y + radius;
      }

      const isInView =
        maxX >= viewMinX &&
        minX <= viewMaxX &&
        maxY >= viewMinY &&
        minY <= viewMaxY;

      sprite.visible = visible && isInView;
    } else {
      sprite.visible = visible;
    }
  });

  // Cập nhật kích thước, pivot và vị trí sprite
  useEffect(() => {
    if (!spriteRef.current || !textureRef.current) return;

    const sprite = spriteRef.current;
    const tex = textureRef.current;
    const spriteDef = getSprite(spriteId);
    const pivotX = spriteDef?.pivot?.x ?? 0.5;
    const pivotY = spriteDef?.pivot?.y ?? 0.5;
    sprite.center.set(pivotX, 1 - pivotY);

    if (size) {
      sprite.scale.set(size[0], size[1], 1);
    } else {
      const img = tex.image as HTMLImageElement | undefined;
      const aspect =
        img && img.height > 0 ? img.width / img.height : 1;
      const baseScale = 1;
      sprite.scale.set(baseScale * aspect, baseScale, 1);
    }

    sprite.position.set(position[0], position[1], position[2]);
    sprite.rotation.z = rotation;
    if (materialRef.current) {
      materialRef.current.rotation = rotation;
    }
  }, [spriteId, size, position, rotation, loaded]);

  if (error) {
    return null;
  }

  if (!loaded || !materialRef.current || !textureRef.current) {
    return null;
  }

  return (
    <primitive
      object={spriteRef.current}
      dispose={null}
      renderOrder={layerID}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    />
  );
}

/**
 * BatchSpriteProps — Thuộc tính cho BatchSpriteRenderer.
 */
export interface BatchSpriteProps {
  spriteId: string;
  instances: Array<{
    id: string;
    position: [number, number, number];
    size?: [number, number];
    rotation?: number;
    opacity?: number;
    layer?: LayerName | number;
  }>;
  layer?: LayerName | number;
  visible?: boolean;
}

/**
 * BatchSpriteRenderer — Render nhiều sprite cùng lúc với cùng texture.
 * Dùng cho instanced rendering (ví dụ: nhiều cây, nhiều unit cùng loại).
 */
export function BatchSpriteRenderer({
  spriteId,
  instances,
  layer = "TROOPS",
  visible = true,
}: BatchSpriteProps) {
  const instMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const [meshObject, setMeshObject] = useState<THREE.InstancedMesh | null>(null);
  const [resources, setResources] = useState<{
    texture: THREE.Texture;
    geometry: THREE.PlaneGeometry;
    material: THREE.SpriteMaterial;
  } | null>(null);

  const layerID = typeof layer === "number" ? layer : LAYERS[layer];

  // Load texture and allocate shared geometry/material per spriteId
  useEffect(() => {
    let cancelled = false;
    let ownedTexture: THREE.Texture | null = null;
    let ownedClonedTexture: THREE.Texture | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.SpriteMaterial | null = null;

    loadSpriteTexture(spriteId)
      .then((texture) => {
        if (cancelled || !texture || isTextureDisposed(texture)) return;

        retainTexture(texture);
        ownedTexture = texture;

        const spriteDef = getSprite(spriteId);
        material = spriteDef
          ? createSpriteInfo(spriteId, texture).material
          : createSpriteMaterial(texture);
        if (material.map && material.map !== texture) {
          ownedClonedTexture = material.map;
        }

        geometry = new THREE.PlaneGeometry(1, 1);
        setResources({ texture, geometry, material });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error(`[BatchSpriteRenderer] Failed to load sprite ${spriteId}:`, err);
      });

    return () => {
      cancelled = true;
      if (instMeshRef.current) {
        instMeshRef.current.dispose();
        instMeshRef.current = null;
      }
      setMeshObject(null);
      setResources(null);
      geometry?.dispose();
      ownedClonedTexture?.dispose();
      material?.dispose();
      if (ownedTexture) {
        releaseTexture(ownedTexture);
      }
    };
  }, [spriteId]);

  // Update InstancedMesh matrices, layer registrations, and bounding volume
  useEffect(() => {
    if (!resources) return;

    const { texture, geometry, material } = resources;
    const requiredCapacity = Math.max(instances.length, 1);

    let mesh = instMeshRef.current;
    if (!mesh || mesh.instanceMatrix.count < requiredCapacity) {
      if (mesh) {
        mesh.dispose();
      }
      mesh = new THREE.InstancedMesh(geometry, material, requiredCapacity);
      instMeshRef.current = mesh;
      setMeshObject(mesh);
    }

    mesh.count = instances.length;
    mesh.renderOrder = layerID;
    mesh.frustumCulled = true;
    mesh.visible = visible && instances.length > 0;

    const dummy = new THREE.Object3D();
    const img = texture.image as HTMLImageElement | undefined;
    const defaultAspect = img && img.height > 0 ? img.width / img.height : 1;
    const registeredIds: string[] = [];

    instances.forEach((inst, i) => {
      dummy.position.set(inst.position[0], inst.position[1], inst.position[2]);
      dummy.rotation.set(0, 0, inst.rotation ?? 0);
      if (inst.size) {
        dummy.scale.set(inst.size[0], inst.size[1], 1);
      } else {
        dummy.scale.set(defaultAspect, 1, 1);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const objId = `batch-${spriteId}-${inst.id}`;
      layerManager.register(objId, layerID);
      registeredIds.push(objId);
    });

    mesh.instanceMatrix.needsUpdate = true;

    // Recompute bounding volume after all final instance matrices and count are applied
    mesh.computeBoundingSphere();
    mesh.computeBoundingBox();

    return () => {
      for (const objId of registeredIds) {
        layerManager.unregister(objId);
      }
    };
  }, [resources, spriteId, instances, layerID, visible]);

  useFrame(() => {
    if (!instMeshRef.current) return;
    instMeshRef.current.visible = visible && instMeshRef.current.count > 0;
  });

  if (!meshObject) return null;

  return <primitive object={meshObject} dispose={null} />;
}
