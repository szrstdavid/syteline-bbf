/**
 * BookMark 分页服务
 * 职责：封装 FIRST / NEXT 分页逻辑
 */

import { syteLineClient } from './client';
import type {
  LoadCollectionQuery,
  LoadCollectionResponse,
  PageResult
} from './types';

export class PaginationService {
  /**
   * 加载单页数据
   */
  static async loadPage<T = Record<string, any>>(
    ido: string,
    query: Omit<LoadCollectionQuery, 'loadType' | 'bookmark'>,
    bookmark?: string
  ): Promise<PageResult<T>> {
    const data = await syteLineClient.loadCollection<T>(ido, {
      ...query,
      loadType: bookmark ? 'NEXT' : 'FIRST',
      bookmark
    });

    if (!data.Success) {
      throw new Error(data.Message || 'LoadCollection failed');
    }

    return {
      rows: data.Items as T[],
      bookmark: data.Bookmark ?? null,
      hasNext: data.MoreRowsExist
    };
  }

  /**
   * 加载全部数据（慎用：可能很慢）
   */
  static async loadAll<T = Record<string, any>>(
    ido: string,
    query: Omit<LoadCollectionQuery, 'loadType' | 'bookmark' | 'recordCap'>,
    pageSize = 2000
  ): Promise<T[]> {
    const all: T[] = [];
    let bookmark: string | undefined;

    do {
      const page = await this.loadPage<T>(
        ido,
        { ...query, recordCap: pageSize },
        bookmark
      );

      all.push(...page.rows);
      bookmark = page.bookmark ?? undefined;

      console.log(`[Pagination] Loaded ${page.rows.length}, total=${all.length}`);
    } while (bookmark);

    return all;
  }

  /**
   * 流式处理（回调每一页）
   */
  static async iterate<T = Record<string, any>>(
    ido: string,
    query: Omit<LoadCollectionQuery, 'loadType' | 'bookmark'>,
    handler: (page: PageResult<T>) => Promise<void> | void
  ): Promise<void> {
    let bookmark: string | undefined;

    do {
      const page = await this.loadPage<T>(ido, query, bookmark);
      await handler(page);
      bookmark = page.bookmark ?? undefined;
    } while (bookmark);
  }
}