/**
 * Customer DTO 类型定义
 * 前端看到的字段结构（不是 SyteLine 原始字段）
 */

export interface CustomerDto {
  custNum: string;
  name: string;
  phone: string;
  creditLimit: number;
}