"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { loadTexture } from "./AssetLoader";
import { getSprite, registerSprite } from "./SpriteManager";

/**
 * AnimationFrame — Một khung hình trong animation.
 */
export interface AnimationFrame {
  /** Thời gian hiển thị (ms) */
  duration: number;
  /** Asset ID của khung hình này */
  assetId: string;
  /** UV Rect nếu là sprite sheet */
  uvRect?: { x: number; y: number; width: number; height: number };
}

/**
 * AnimationDefinition — Định nghĩa một animation (ví dụ: idle, walk, attack).
 */
export interface AnimationDefinition {
  id: string;
  /** Tên animation (idle, walk, attack, etc.) */
  name: string;
  /** Danh sách khung hình */
  frames: AnimationFrame[];
  /** Có lặp lại không */
  loop: boolean;
  /** Tốc độ phát (multiplier, 1 = bình thường) */
  speed: number;
}

/**
 * SpriteSheetDefinition — Định nghĩa sprite sheet chứa nhiều animation.
 */
export interface SpriteSheetDefinition {
  /** ID của sprite sheet */
  id: string;
  /** Texture atlas chứa tất cả frames */
  atlasAssetId: string;
  /** Kích thước mỗi frame (pixels) */
  frameSize: { width: number; height: number };
  /** Danh sách animation */
  animations: Record<string, AnimationDefinition>;
  /** Pivot point mặc định */
  defaultPivot: { x: number; y: number };
}

/**
 * AnimationState — Trạng thái hiện tại của một đối tượng đang chơi animation.
 */
interface ActiveAnimation {
  definition: AnimationDefinition;
  currentFrameIndex: number;
  elapsedTime: number;
  isPlaying: boolean;
  isLooping: boolean;
  onComplete?: () => void;
  speed: number;
}

/**
 * AnimationController — Quản lý animation sprite sheet cho các đối tượng 2D.
 *
 * Tính năng:
 * - Đăng ký sprite sheet với nhiều animation
 * - Phát animation, dừng, pause, resume
 * - Đồng bộ với gameplay events (được gọi từ bên ngoài)
 * - Tự động chuyển khung hình theo thời gian
 * - Hỗ trợ onComplete callback khi animation không lặp kết thúc
 */

interface AnimationControllerState {
  sheets: Map<string, SpriteSheetDefinition>;
  activeAnimations: Map<string, ActiveAnimation>; // objectId → animation
  textures: Map<string, THREE.Texture>;
}

const animState: AnimationControllerState = {
  sheets: new Map(),
  activeAnimations: new Map(),
  textures: new Map(),
};

/**
 * Đăng ký một sprite sheet.
 */
export function registerSpriteSheet(sheet: SpriteSheetDefinition): void {
  animState.sheets.set(sheet.id, sheet);
}

/**
 * Lấy sprite sheet theo id.
 */
export function getSpriteSheet(id: string): SpriteSheetDefinition | null {
  return animState.sheets.get(id) ?? null;
}

/**
 * Bắt đầu chơi animation cho một object.
 * @param objectId ID duy nhất của object (dùng để theo dõi trạng thái)
 * @param sheetId ID của sprite sheet
 * @param animationName Tên animation (idle, walk, attack...)
 * @param options Tùy chọn (loop, speed, onComplete)
 */
export function playAnimation(
  objectId: string,
  sheetId: string,
  animationName: string,
  options?: {
    loop?: boolean;
    speed?: number;
    onComplete?: () => void;
    startFrame?: number;
  }
): boolean {
  const sheet = getSpriteSheet(sheetId);
  if (!sheet) {
    console.warn(`Sprite sheet not found: ${sheetId}`);
    return false;
  }

  const animDef = sheet.animations[animationName];
  if (!animDef) {
    console.warn(`Animation not found: ${animationName} in sheet ${sheetId}`);
    return false;
  }

  const startFrame = options?.startFrame ?? 0;

  const active: ActiveAnimation = {
    definition: animDef,
    currentFrameIndex: startFrame,
    elapsedTime: 0,
    isPlaying: true,
    isLooping: options?.loop ?? animDef.loop,
    onComplete: options?.onComplete,
    speed: options?.speed ?? animDef.speed,
  };

  animState.activeAnimations.set(objectId, active);

  // Load texture atlas nếu chưa có
  if (!animState.textures.has(sheet.atlasAssetId)) {
    loadTexture(sheet.atlasAssetId).then((tex) => {
      animState.textures.set(sheet.atlasAssetId, tex);
    });
  }

  return true;
}

/**
 * Dừng animation của object.
 */
export function stopAnimation(objectId: string): void {
  animState.activeAnimations.delete(objectId);
}

/**
 * Pause animation của object.
 */
export function pauseAnimation(objectId: string): void {
  const anim = animState.activeAnimations.get(objectId);
  if (anim) {
    anim.isPlaying = false;
  }
}

/**
 * Resume animation của object.
 */
export function resumeAnimation(objectId: string): void {
  const anim = animState.activeAnimations.get(objectId);
  if (anim) {
    anim.isPlaying = true;
  }
}

/**
 * Lấy thông tin frame hiện tại của object.
 * Trả về null nếu object không đang chơi animation.
 */
export function getCurrentFrame(objectId: string): {
  assetId: string;
  uvRect?: { x: number; y: number; width: number; height: number };
} | null {
  const anim = animState.activeAnimations.get(objectId);
  if (!anim || !anim.isPlaying) return null;

  const frame = anim.definition.frames[anim.currentFrameIndex];
  if (!frame) return null;

  return {
    assetId: frame.assetId,
    uvRect: frame.uvRect,
  };
}

/**
 * Kiểm tra object có đang chơi animation không.
 */
export function isPlaying(objectId: string): boolean {
  const anim = animState.activeAnimations.get(objectId);
  return !!anim?.isPlaying;
}

/**
 * Cập nhật tất cả animation (được gọi trong useFrame).
 * @param deltaTime Thời gian trôi qua kể từ frame trước (giây)
 */
export function updateAnimations(deltaTime: number): void {
  for (const [objectId, anim] of animState.activeAnimations.entries()) {
    if (!anim.isPlaying) continue;

    anim.elapsedTime += deltaTime * anim.speed;

    const currentFrame = anim.definition.frames[anim.currentFrameIndex];
    if (!currentFrame) continue;

    // Chuyển sang frame tiếp theo nếu đã hết thời gian
    const frameDurationSec = currentFrame.duration / 1000;
    while (anim.elapsedTime >= frameDurationSec) {
      anim.elapsedTime -= frameDurationSec;
      anim.currentFrameIndex++;

      if (anim.currentFrameIndex >= anim.definition.frames.length) {
        if (anim.isLooping) {
          anim.currentFrameIndex = 0;
        } else {
          anim.currentFrameIndex = anim.definition.frames.length - 1;
          anim.isPlaying = false;
          anim.onComplete?.();
          break;
        }
      }
    }
  }
}

/**
 * Hook React để dùng AnimationController trong component.
 * Tự động cập nhật animation trong useFrame và trả về frame hiện tại.
 */
export function useAnimationController(objectId: string) {
  const [currentFrame, setCurrentFrame] = useState<{
    assetId: string;
    uvRect?: { x: number; y: number; height: number; width: number };
  } | null>(null);

  const play = useCallback(
    (sheetId: string, animationName: string, options?: Parameters<typeof playAnimation>[3]) => {
      return playAnimation(objectId, sheetId, animationName, options);
    },
    [objectId]
  );

  const stop = useCallback(() => stopAnimation(objectId), [objectId]);
  const pause = useCallback(() => pauseAnimation(objectId), [objectId]);
  const resume = useCallback(() => resumeAnimation(objectId), [objectId]);
  const checkIsPlaying = useCallback(() => isPlaying(objectId), [objectId]);

  // Cập nhật animation mỗi frame
  useFrame((state) => {
    updateAnimations(state.clock.getDelta());

    const frame = getCurrentFrame(objectId);
    if (frame) {
      setCurrentFrame(frame);
    } else {
      setCurrentFrame(null);
    }
  });

  // Dọn dẹp khi unmount
  useEffect(() => {
    return () => {
      stopAnimation(objectId);
    };
  }, [objectId]);

  return {
    currentFrame,
    play,
    stop,
    pause,
    resume,
    isPlaying: checkIsPlaying,
  };
}

/**
 * Tạo một AnimationDefinition cho idle animation đơn giản (1 frame).
 */
export function createIdleAnimation(
  id: string,
  assetId: string,
  frameSize: { width: number; height: number }
): AnimationDefinition {
  return {
    id,
    name: "idle",
    frames: [
      {
        duration: 100,
        assetId,
        uvRect: { x: 0, y: 0, width: 1, height: 1 },
      },
    ],
    loop: true,
    speed: 1,
  };
}

/**
 * Tạo một AnimationDefinition cho walk animation (nhiều frame).
 */
export function createWalkAnimation(
  id: string,
  assetIds: string[],
  frameDuration: number = 100
): AnimationDefinition {
  return {
    id,
    name: "walk",
    frames: assetIds.map((assetId, index) => ({
      duration: frameDuration,
      assetId,
      uvRect: { x: 0, y: 0, width: 1, height: 1 },
    })),
    loop: true,
    speed: 1,
  };
}
