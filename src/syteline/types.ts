// src/syteline/types.ts

// ===== 兜底：强制声明这是一个 ES Module =====
export {};

// -------------------- Token --------------------
export interface GetMongooseTokenResponse {
  Success: boolean;
  Token?: string;
  Message?: string;
}

// -------------------- LoadCollection --------------------
export interface LoadCollectionQuery {
  properties: string[];
  filter?: string;
  orderBy?: string;
  recordCap?: number;
  loadType?: 'FIRST' | 'NEXT' | 'PREVIOUS' | 'LAST';
  bookmark?: string;
  readOnly?: boolean;
}

export interface LoadCollectionResponse<T = Record<string, any>> {
  Success: boolean;
  Message?: string;
  Items: T[];
  Bookmark?: string;
  MoreRowsExist: boolean;
}

// -------------------- 通用分页结果 --------------------
export interface PageResult<T> {
  rows: T[];
  bookmark: string | null;
  hasNext: boolean;
}

// -------------------- UpdateCollection --------------------
export interface UpdateProperty {
  Name: string;
  Value?: string | null;
  Modified: boolean;
  IsNull?: boolean;
}

export interface IDOUpdateItem {
  Action: 1 | 2 | 4;
  ItemId?: string;
  Properties: UpdateProperty[];
}

export interface UpdateCollectionRequest {
  Changes: IDOUpdateItem[];
}

export interface UpdateCollectionResponse {
  Success: boolean;
  Message?: string;
  Bookmark?: string;
  RefreshItems?: IDOUpdateItem[];
}

// -------------------- Infolog --------------------
export interface InfologEntry {
  level: 'E' | 'W' | 'I';
  message: string;
}