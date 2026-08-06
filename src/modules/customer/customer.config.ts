/**
 * Customer 实体配置
 * 新增实体时，照抄此文件，仅需修改：
 * 1. ido
 * 2. defaultProperties
 * 3. dtoMapper
 */

import { IdoService } from '../../syteline/ido.service';
import type { CustomerDto } from './customer.types';

export const customerService = new IdoService<CustomerDto>({
  // SyteLine IDO 名称
  ido: 'SLCustomers',

  // 默认查询字段
  defaultProperties: ['CustNum', 'Name', 'Phone_1', 'CreditLimit'],

  // 默认排序
  defaultOrderBy: 'CustNum ASC',

  // SyteLine 原始字段 → 前端 DTO
  dtoMapper: (row: Record<string, any>): CustomerDto => ({
    custNum: String(row.CustNum ?? ''),
    name: String(row.Name ?? ''),
    phone: String(row.Phone_1 ?? ''),
    creditLimit: Number(row.CreditLimit ?? 0)
  })
});