/**
 * SyteLine RESTv2 核心客户端
 * 职责：Token 管理 + LoadCollection + UpdateCollection
 * 其他文件不直接调 axios，都通过这个类
 */

import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import type {
  GetMongooseTokenResponse,
  LoadCollectionQuery,
  LoadCollectionResponse,
  UpdateCollectionRequest,
  UpdateCollectionResponse
} from './types';

export class SyteLineClient {
  private token: string | null = null;

  // -------------------------------------------------------
  //  Token 管理
  // -------------------------------------------------------

  /**
   * 调用 GET /token/{config}/{username}/{password}
   * 成功后将 Token 缓存到内存
   */
  private async login(): Promise<void> {
    const { baseUrl, configName, username, password } = config.syteline;

    // 注意：密码中的特殊字符需要 URL 编码
    const url = `${baseUrl}/token/${encodeURIComponent(configName)}/${encodeURIComponent(username)}/${encodeURIComponent(password)}`;

    console.log('[SyteLine] Requesting token...');

    const res = await axios.get<GetMongooseTokenResponse>(url, {
      timeout: 30000
    });

    if (!res.data.Success || !res.data.Token) {
      throw new Error(`SyteLine login failed: ${res.data.Message || 'Unknown error'}`);
    }

    this.token = res.data.Token;
    console.log('[SyteLine] Token acquired successfully');
  }

  /**
   * 确保有有效 Token，没有就先登录
   * 每次发请求前调用
   */
  private async ensureToken(): Promise<void> {
    if (!this.token) {
      await this.login();
    }
  }

  // -------------------------------------------------------
  //  LoadCollection（GET）
  // -------------------------------------------------------

  /**
   * 查询 IDO 数据（RESTv2 GET 方式）
   * GET /load/{ido}?properties=...&filter=...&bookmark=...
   */
  async loadCollection<T = Record<string, any>>(
    ido: string,
    q: LoadCollectionQuery
  ): Promise<LoadCollectionResponse<T>> {
    await this.ensureToken();

    const res = await axios.get<LoadCollectionResponse<T>>(
      `${config.syteline.baseUrl}/load/${ido}`,
      {
        params: {
          properties: q.properties.join(','),
          filter: q.filter,
          orderBy: q.orderBy,
          recordCap: q.recordCap ?? 100,
          loadType: q.loadType ?? 'FIRST',
          bookmark: q.bookmark,
          readOnly: q.readOnly ?? true
        },
        headers: {
          Authorization: this.token as string,
          Accept: 'application/json'
        },
        timeout: 30000
      }
    );

    return res.data;
  }

  // -------------------------------------------------------
  //  UpdateCollection（POST）
  // -------------------------------------------------------

  /**
   * 写入 IDO 数据（Insert / Update / Delete）
   * POST /update/{ido}?refresh=true
   */
  async updateCollection(
    ido: string,
    body: UpdateCollectionRequest
  ): Promise<UpdateCollectionResponse> {
    await this.ensureToken();

    const res = await axios.post<UpdateCollectionResponse>(
      `${config.syteline.baseUrl}/update/${ido}`,
      body,
      {
        params: { refresh: true },
        headers: {
          Authorization: this.token as string,
          'Content-Type': 'application/json'
        },
        timeout: 60000
      }
    );

    return res.data;
  }

  // -------------------------------------------------------
  //  工具方法（测试 / 调试用）
  // -------------------------------------------------------

  /** 清除缓存的 Token（强制下次重新登录） */
  clearToken(): void {
    this.token = null;
  }

  /** 查看当前是否有 Token（调试用） */
  hasToken(): boolean {
    return this.token !== null;
  }
}

// 导出单例（全局共用一个客户端）
export const syteLineClient = new SyteLineClient();
