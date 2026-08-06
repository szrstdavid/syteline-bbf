/**
 * SyteLine Infolog 解析器
 * 职责：把 "(E) xxx" / "(W) xxx" 转成结构化错误
 */

import type { InfologEntry } from './types';

export class ErrorParser {
  /**
   * 解析 Infolog 字符串
   * 示例：(E) Invalid customer number.(W) Credit limit exceeded.
   */
  static parse(infolog?: string): InfologEntry[] {
    if (!infolog) return [];

    const entries: InfologEntry[] = [];

    // 按括号分割：(E) ... (W) ... (I) ...
    const regex = /\(([EWI])\)\s*([^()]+)/g;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(infolog)) !== null) {
      const level = match[1] as 'E' | 'W' | 'I';
      const message = match[2].trim();

      if (message) {
        entries.push({ level, message });
      }
    }

    return entries;
  }

  /**
   * 提取第一条错误信息（用于 HTTP 响应）
   */
  static extractErrorMessage(infolog?: string): string | undefined {
    const errors = this.parse(infolog)
      .filter(e => e.level === 'E')
      .map(e => e.message);

    return errors.length > 0 ? errors[0] : undefined;
  }

  /**
   * 判断是否包含错误
   */
  static hasError(infolog?: string): boolean {
    return this.parse(infolog).some(e => e.level === 'E');
  }
}