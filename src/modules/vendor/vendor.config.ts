/**
 * Vendor实体配置
 * 新增实体时，照抄这个文件，改 3 个地方即可：
 *   1. ido 名称
 *   2. defaultProperties
 *   3. dtoMapper 映射
 */

import { IdoService } from '../../syteline/ido.service';
import type { VendorDto } from './vendor.types';

export const vendorService = new IdoService<VendorDto>({
  // SyteLine IDO 名称
  ido: 'SLVendors',

  // 默认查询字段
  defaultProperties: ['VendorNum', 'Name'],

  // 默认排序
  defaultOrderBy: 'VendorNum ASC',

  // SyteLine 原始字段 → 前端 DTO 映射
  dtoMapper: (row: Record<string, any>): VendorDto => ({
    vendorNum: String(row.VendorNum ?? ''),
    name: String(row.Name ?? '')
  })
});