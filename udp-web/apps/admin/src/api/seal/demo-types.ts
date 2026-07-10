// 电子签章使用案例相关类型定义

export interface DocumentItem {
  id: number;
  name: string;
  spec: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  amount: number;
  remark?: string;
}

export interface DocumentInfo {
  title: string;
  subtitle: string;
  to: string;
  description: string;
  items: DocumentItem[];
  supplierInfo: {
    account: string;
    contact: string;
    fax: string;
    phone: string;
  };
  clientInfo: {
    account: string;
    contact: string;
    fax: string;
    phone: string;
  };
  date: string;
  signatory: string;
}

export interface SealPosition {
  x: number;
  y: number;
  sealId: number | string; // 支持大整数ID，避免精度丢失
  sealName: string;
  timestamp: string;
  signatory: string;
}

export interface DocumentSignRequest {
  documentId?: string;
  documentContent: DocumentInfo;
  sealPositions: SealPosition[];
  signaturePositions: SignaturePosition[];
}

export interface DocumentSignResponse {
  documentId: string;
  signedDocumentUrl: string;
  signHistory: SealPosition[];
  signatureHistory: SignaturePosition[];
  success: boolean;
  message: string;
}

export interface SealListItem {
  id: number | string; // 支持大整数ID，避免精度丢失
  sealName: string;
  sealType: string;
  sealImage: string;
  status: number;
  description?: string;
}

// 签名列表项类型
export interface SignatureListItem {
  id: number | string; // 支持大整数ID，避免精度丢失
  signatureName: string;
  svgData: string;
  hashValue: string;
  isDefault: boolean;
  status: number;
  description?: string;
  createTime: string;
}

// 签名位置类型
export interface SignaturePosition {
  x: number;
  y: number;
  signatureId: number | string; // 支持大整数ID，避免精度丢失
  signatureName: string;
  svgData: string;
  timestamp: string;
  signatory: string;
}

// 统一位置管理类型
export interface UnifiedPosition {
  id: string;
  type: 'seal' | 'signature';
  x: number;
  y: number;
  width: number;
  height: number;
  // 印章数据
  sealId?: number | string; // 支持大整数ID，避免精度丢失
  sealName?: string;
  sealImage?: string;
  // 签名数据
  signatureId?: number | string; // 支持大整数ID，避免精度丢失
  signatureName?: string;
  svgData?: string;
  hashValue?: string;
  // 公共属性
  timestamp: string;
  signatory: string;
  isResizing?: boolean;
  isDragging?: boolean;
}

// 工具选择类型
export type SigningTool = 'seal' | 'signature';
export type SigningMode = 'mixed' | 'seal-only' | 'signature-only';

// 可用工具集合
export interface AvailableTools {
  seals: SealListItem[];
  signatures: SignatureListItem[];
}
