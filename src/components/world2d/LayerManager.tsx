"use client";

import { create } from "zustand";

/**
 * LayerID — Mã số layer, dùng để sắp xếp thứ tự vẽ (Z-order).
 * Giá trị cao hơn = vẽ sau = ở trên cùng.
 */
export type LayerID = number;

/**
 * LayerRegistry — Danh sách layer chuẩn cho A2 Kingdom 2D.
 * Thứ tự từ dưới lên trên (background → UI).
 */
export const LAYERS = {
  BACKGROUND: 0,      // Trời, backdrop
  FOG_OF_WAR: 10,     // Vùng chưa khám phá (overlay tối)
  TERRAIN: 20,        // Địa hình (cỏ, núi, nước, đất)
  ENVIRONMENT: 30,    // Cây, đá, bụi, hoa
  RESOURCE_NODES: 40, // Node tài nguyên trên bản đồ
  BUILDINGS: 50,      // Công trình trong thành
  WALLS: 55,          // Tường, tháp canh, cổng
  TROOPS: 60,         // Quân lính, đơn vị
  MONSTERS: 65,       // Quái vật, boss
  EFFECTS: 70,        // Hiệu ứng tấn công, kỹ năng, máu, chữa
  UI_OVERLAY: 100,    // Floating text, selection ring, timer
  UI_CANVAS: 999,     // UI React (HTML overlay, không qua Three.js)
} as const;

export type LayerName = keyof typeof LAYERS;

/**
 * LayerManagerState — Trạng thái quản lý layer.
 */
interface LayerManagerState {
  /** Map objectId → layerID */
  objectLayers: Map<string, LayerID>;
  /** Map layerID → danh sách objectId trong layer */
  layerObjects: Map<LayerID, Set<string>>;
  /** Custom layer names */
  layerNames: Map<LayerID, string>;
}

const useLayerStore = create<LayerManagerState>((set) => ({
  objectLayers: new Map(),
  layerObjects: new Map(),
  layerNames: new Map(),
}));

/**
 * LayerManager — Quản lý Z-order và layer cho các object trong scene 2D.
 *
 * Tính năng:
 * - Đăng ký object vào layer cụ thể
 * - Lấy layerID của object
 * - Lấy danh sách object trong layer
 * - Sắp xếp object theo Z-order khi render
 * - Hỗ trợ layer name để dễ debug
 */

export class LayerManager {
  private static instance: LayerManager;

  public static getInstance(): LayerManager {
    if (!LayerManager.instance) {
      LayerManager.instance = new LayerManager();
    }
    return LayerManager.instance;
  }

  private store = useLayerStore;

  /**
   * Đăng ký object vào layer.
   * @param objectId ID duy nhất của object
   * @param layerID Mã số layer (hoặc LayerName)
   * @param layerName Tên layer (tùy chọn, dùng để debug)
   */
  register(objectId: string, layerID: LayerID, layerName?: string): void {
    this.store.setState((state) => {
      // Xóa object khỏi layer cũ nếu có
      const oldLayer = state.objectLayers.get(objectId);
      if (oldLayer !== undefined) {
        const oldSet = state.layerObjects.get(oldLayer);
        oldSet?.delete(objectId);
        if (oldSet?.size === 0) {
          state.layerObjects.delete(oldLayer);
        }
      }

      // Thêm vào layer mới
      state.objectLayers.set(objectId, layerID);
      if (!state.layerObjects.has(layerID)) {
        state.layerObjects.set(layerID, new Set());
      }
      state.layerObjects.get(layerID)!.add(objectId);

      if (layerName) {
        state.layerNames.set(layerID, layerName);
      }

      return { ...state };
    });
  }

  /**
   * Hủy đăng ký object khỏi layer.
   */
  unregister(objectId: string): void {
    this.store.setState((state) => {
      const layerID = state.objectLayers.get(objectId);
      if (layerID === undefined) return state;

      const layerSet = state.layerObjects.get(layerID);
      layerSet?.delete(objectId);
      if (layerSet?.size === 0) {
        state.layerObjects.delete(layerID);
      }
      state.objectLayers.delete(objectId);

      return { ...state };
    });
  }

  /**
   * Lấy layerID của object.
   */
  getLayer(objectId: string): LayerID | undefined {
    return this.store.getState().objectLayers.get(objectId);
  }

  /**
   * Lấy danh sách objectId trong layer.
   */
  getObjectsInLayer(layerID: LayerID): string[] {
    const set = this.store.getState().layerObjects.get(layerID);
    return set ? Array.from(set) : [];
  }

  /**
   * Lấy tất cả layerID đã sử dụng, sắp xếp từ nhỏ đến lớn (dưới lên trên).
   */
  getAllLayers(): LayerID[] {
    const layers = new Set(this.store.getState().objectLayers.values());
    return Array.from(layers).sort((a, b) => a - b);
  }

  /**
   * Lấy tên layer (nếu có).
   */
  getLayerName(layerID: LayerID): string {
    return this.store.getState().layerNames.get(layerID) ?? `Layer ${layerID}`;
  }

  /**
   * Kiểm tra object có tồn tại trong layer không.
   */
  hasObject(objectId: string): boolean {
    return this.store.getState().objectLayers.has(objectId);
  }

  /**
   * Di chuyển object sang layer khác.
   */
  moveToLayer(objectId: string, newLayerID: LayerID, layerName?: string): void {
    this.register(objectId, newLayerID, layerName);
  }

  /**
   * Lấy số object trong mỗi layer.
   */
  getLayerCounts(): Map<LayerID, number> {
    const result = new Map<LayerID, number>();
    for (const [layerID, set] of this.store.getState().layerObjects) {
      result.set(layerID, set.size);
    }
    return result;
  }

  /**
   * Lấy store Zustand (cho việc subscribe từ component React).
   */
  getStore() {
    return this.store;
  }
}

/**
 * Singleton instance.
 */
export const layerManager = LayerManager.getInstance();

/**
 * Helper: Đăng ký object vào layer chuẩn.
 */
export function registerToLayer(
  objectId: string,
  layerName: LayerName,
  customName?: string
): void {
  layerManager.register(objectId, LAYERS[layerName], customName);
}

/**
 * Helper: Lấy layerID từ layer name chuẩn.
 */
export function getLayerId(layerName: LayerName): LayerID {
  return LAYERS[layerName];
}
