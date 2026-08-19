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
  private axiosInstance: AxiosInstance;

  constructor() {
    // 使用 axios 实例，统一 baseURL/timeout
    this.axiosInstance = axios.create({
      baseURL: config.syteline.baseUrl,
      timeout: 30000
    });

    // 请求拦截：注入 Authorization（如果存在）与 X-Correlation-ID
    this.axiosInstance.interceptors.request.use((cfg) => {
      cfg.headers = cfg.headers || {};

      if (this.token) {
        cfg.headers['Authorization'] = this.token;
      }

      // 简单生成 correlation id（不依赖外部包）
      const cid = `cid-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      cfg.headers['X-Correlation-ID'] = cid;

      // 标记以便调试
      (cfg as any).__correlationId = cid;

      return cfg;
    });

    // 响应拦截：自动处理 401（尝试 refresh token 并重试一次）
    this.axiosInstance.interceptors.response.use(
      r => r,
      async (error: any) => {
        const originalConfig = error.config;

        if (error && error.response && error.response.status === 401) {
          // 如果已经重试过登录，则不要无限循环
          if (!originalConfig || (originalConfig as any).__retriedAfterLogin) {
            return Promise.reject(error);
          }

          try {
            // 清空并重新 login
            this.token = null;
            await this.login();

            // 更新 header 并标记已重试
            (originalConfig as any).__retriedAfterLogin = true;
            originalConfig.headers = originalConfig.headers || {};
            originalConfig.headers['Authorization'] = this.token;

            return this.axiosInstance.request(originalConfig);
          } catch (loginErr) {
            return Promise.reject(loginErr);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // -------------------------------------------------------
  //  Token 管理
  // -------------------------------------------------------

  private async login(): Promise<void> {
    const { configName, username, password } = config.syteline;

    // 注意：密码中的特殊字符需要 URL 编码
    const url = `/token/${encodeURIComponent(configName)}/${encodeURIComponent(username)}/${encodeURIComponent(password)}`;

    console.log('[SyteLine] Requesting token...');

    const res = await this.axiosInstance.get<GetMongooseTokenResponse>(url, {
      timeout: 30000,
      // 不带 Authorization header
      headers: { Accept: 'application/json' }
    });

    if (!res.data.Success || !res.data.Token) {
      throw new Error(`SyteLine login failed: ${res.data.Message || 'Unknown error'}`);
    }

    this.token = res.data.Token;
    console.log('[SyteLine] Token acquired successfully');
  }

  private async ensureToken(): Promise<void> {
    if (!this.token) {
      await this.login();
    }
  }

  // 简单的重试逻辑：对网络错误、5xx、429 做指数退避重试（最多 3 次）
  private async doRequestWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    let attempt = 0;
    let lastErr: any;

    while (attempt <= maxRetries) {
      try {
        return await fn();
      } catch (err: any) {
        lastErr = err;

        // 不重试客观 4xx（除 429/401，401 已由拦截器处理）
        const status = err?.response?.status;
        if (status && status >= 400 && status < 500 && status !== 429) {
          throw err;
        }

        attempt++;
        if (attempt > maxRetries) break;

        const backoff = Math.pow(2, attempt) * 100 + Math.floor(Math.random() * 100);
        console.warn(`[SyteLine] transient error, retrying attempt=${attempt} backoff=${backoff}ms`, err?.message || err);
        await new Promise(r => setTimeout(r, backoff));
      }
    }

    throw lastErr;
  }

  // -------------------------------------------------------
  //  LoadCollection（GET）
  // -------------------------------------------------------
  async loadCollection<T = Record<string, any>>(
    ido: string,
    q: LoadCollectionQuery
  ): Promise<LoadCollectionResponse<T>> {
    await this.ensureToken();

    const params = {
      properties: q.properties.join(','),
      filter: q.filter,
      orderBy: q.orderBy,
      recordCap: q.recordCap ?? 100,
      loadType: q.loadType ?? 'FIRST',
      bookmark: q.bookmark,
      readOnly: q.readOnly ?? true
    } as any;

    const fn = async () => {
      const res = await this.axiosInstance.get<LoadCollectionResponse<T>>(`/load/${ido}`, {
        params,
        timeout: 30000,
        headers: { Accept: 'application/json' }
      });

      return res.data;
    };

    return this.doRequestWithRetry(fn);
  }

  // -------------------------------------------------------
  //  UpdateCollection（POST）
  // -------------------------------------------------------
  async updateCollection(
    ido: string,
    body: UpdateCollectionRequest
  ): Promise<UpdateCollectionResponse> {
    await this.ensureToken();

    const fn = async () => {
      const res = await this.axiosInstance.post<UpdateCollectionResponse>(`/update/${ido}`, body, {
        params: { refresh: true },
        timeout: 60000,
        headers: { 'Content-Type': 'application/json' }
      });

      return res.data;
    };

    return this.doRequestWithRetry(fn);
  }

  // -------------------------------------------------------
  //  工具方法（测试 / 调试用）
  // -------------------------------------------------------

  clearToken(): void {
    this.token = null;
  }

  hasToken(): boolean {
    return this.token !== null;
  }
}

// 导出单例（全局共用一个客户端）
export const syteLineClient = new SyteLineClient();
