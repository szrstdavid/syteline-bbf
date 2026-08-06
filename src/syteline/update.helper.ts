/**
 * UpdateCollection 辅助工具
 * 职责：构造 Properties、Insert / Update / Delete 请求体
 */

import type {
  IDOUpdateItem,
  UpdateCollectionRequest,
  UpdateProperty
} from './types';

export class UpdateHelper {
  // -------------------------------------------------------
  //  Properties 构造
  // -------------------------------------------------------

  /**
   * 将普通对象转换为 UpdateProperty[] 数组
   * @param data 键值对数据
   * @param modifiedKeys 标记为 Modified=true 的字段（其余为 false）
   */
  static toProperties(
    data: Record<string, any>,
    modifiedKeys: string[]
  ): UpdateProperty[] {
    const modifiedSet = new Set(modifiedKeys);

    return Object.entries(data).map(([key, value]) => ({
      Name: key,
      Value: value == null ? undefined : String(value),
      Modified: modifiedSet.has(key),
      IsNull: value == null
    }));
  }

  // -------------------------------------------------------
  //  Insert（Action = 1）
  // -------------------------------------------------------

  /**
   * 构造 Insert 请求
   */
  static buildInsert(
    data: Record<string, any>,
    options?: {
      excludeKeys?: string[];
    }
  ): UpdateCollectionRequest {
    const exclude = new Set(options?.excludeKeys ?? []);

    const properties = Object.entries(data)
      .filter(([k]) => !exclude.has(k))
      .map(([key, value]) => ({
        Name: key,
        Value: value == null ? undefined : String(value),
        Modified: true,
        IsNull: value == null
      }));

    const change: IDOUpdateItem = {
      Action: 1, // Insert
      Properties: properties
    };

    return { Changes: [change] };
  }

  // -------------------------------------------------------
  //  Update（Action = 2）
  // -------------------------------------------------------

  /**
   * 构造 Update 请求
   * @param itemId LoadCollection 返回的 ItemId
   */
  static buildUpdate(
    itemId: string,
    data: Record<string, any>,
    modifiedKeys: string[]
  ): UpdateCollectionRequest {
    const change: IDOUpdateItem = {
      Action: 2, // Update
      ItemId: itemId,
      Properties: this.toProperties(data, modifiedKeys)
    };

    return { Changes: [change] };
  }

  // -------------------------------------------------------
  //  Delete（Action = 4）
  // -------------------------------------------------------

  /**
   * 构造 Delete 请求
   */
  static buildDelete(itemId: string): UpdateCollectionRequest {
    const change: IDOUpdateItem = {
      Action: 4, // Delete
      ItemId: itemId,
      Properties: []
    };

    return { Changes: [change] };
  }
}