/**
 * 通用 IDO Service（核心业务层）
 * 职责：为每一个 IDO 实体提供统一的 CRUD + 分页能力
 */

import { syteLineClient } from './client';
import { PaginationService } from './pagination.service';
import { UpdateHelper } from './update.helper';
import type {
  LoadCollectionQuery,
  PageResult,
  UpdateCollectionRequest,
  UpdateCollectionResponse
} from './types';

export interface IdoConfig<T> {
  /** IDO 名称，如 SLCustomers */
  ido: string;
  /** 默认查询字段 */
  defaultProperties: string[];
  /** 默认排序 */
  defaultOrderBy?: string;
  /** DTO 映射函数 */
  dtoMapper: (row: Record<string, any>) => T;
}

export class IdoService<T> {
  constructor(private config: IdoConfig<T>) {}

  // -------------------------------------------------------
  //  查询（分页）
  // -------------------------------------------------------

  /**
   * 分页查询（推荐前端使用）
   */
  async listPaged(
    pageSize = 100,
    bookmark?: string,
    filter?: string
  ): Promise<PageResult<T>> {
    const page = await PaginationService.loadPage<T>(
      this.config.ido,
      {
        properties: this.config.defaultProperties,
        orderBy: this.config.defaultOrderBy,
        filter,
        recordCap: pageSize
      },
      bookmark
    );

    return {
      rows: page.rows.map(r => this.config.dtoMapper(r as Record<string, any>)),
      bookmark: page.bookmark,
      hasNext: page.hasNext
    };
  }

  /**
   * 查询全部（仅用于初始化 / 同步）
   */
  async listAll(filter?: string): Promise<T[]> {
    const rows = await PaginationService.loadAll<T>(
      this.config.ido,
      {
        properties: this.config.defaultProperties,
        orderBy: this.config.defaultOrderBy,
        filter
      },
      2000
    );

    return rows.map(r => this.config.dtoMapper(r as Record<string, any>));
  }

  // -------------------------------------------------------
  //  写入（Insert / Update / Delete）
  // -------------------------------------------------------

  /**
   * 新增记录
   */
  async insert(
    data: Record<string, any>,
    excludeKeys: string[] = []
  ): Promise<UpdateCollectionResponse> {
    const req = UpdateHelper.buildInsert(data, { excludeKeys });
    return syteLineClient.updateCollection(this.config.ido, req);
  }

  /**
   * 更新记录
   * @param itemId LoadCollection 返回的 ItemId
   */
  async update(
    itemId: string,
    data: Record<string, any>,
    modifiedKeys: string[]
  ): Promise<UpdateCollectionResponse> {
    const req = UpdateHelper.buildUpdate(itemId, data, modifiedKeys);
    return syteLineClient.updateCollection(this.config.ido, req);
  }

  /**
   * 删除记录
   */
  async remove(itemId: string): Promise<UpdateCollectionResponse> {
    const req = UpdateHelper.buildDelete(itemId);
    return syteLineClient.updateCollection(this.config.ido, req);
  }
}