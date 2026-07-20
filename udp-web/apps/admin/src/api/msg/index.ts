import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  ExportMsgParams,
  FlowMsgResponse,
  MsgReviewParams,
  UdpSysMsgAccountRequest,
  UdpSysMsgAccountResponse,
  UdpSysMsgRequest,
  UdpSysMsgResponse,
  UdpSysReplyPageRequest,
  UdpSysReplyPageResponse,
  UdpSysReplyRequest,
} from '#/api/msg/types';

import { requestClient } from '#/api/request';

enum Api {
  BASE = '/api/msg',
}

/**
 * 分页查询消息
 * @param params 分页参数和查询条件
 * @returns 消息分页结果
 */
export const pageMsg = (
  params: HttpPageRequestParams<UdpSysMsgRequest>,
): Promise<HttpListResponse<UdpSysMsgResponse>> => {
  return requestClient.post<HttpListResponse<UdpSysMsgResponse>>(
    '/api/msg/page',
    params,
  );
};
/**
 * 创建消息
 * @param params 消息请求参数
 * @returns 操作结果
 */
export const createMsg = (params: UdpSysMsgRequest): Promise<string> => {
  return requestClient.post<string>(`${Api.BASE}/create`, params);
};
/**
 * 更新消息
 * @param params 消息请求参数
 * @returns 操作结果
 */
export const updateMsg = (params: UdpSysMsgRequest): Promise<string> => {
  return requestClient.post<string>(`${Api.BASE}/update`, params);
};

/**
 * 删除消息
 * @param id 消息ID
 * @returns 操作结果
 */
export const deleteMsg = (id: string): Promise<string> =>
  requestClient.post<string>(`${Api.BASE}/delete`, { id });

/**
 * 发布消息
 * @param id 消息ID
 * @returns 操作结果
 */
export const publishMsg = (id: string): Promise<string> =>
  requestClient.post<string>(`${Api.BASE}/publish`, { id });

/**
 * 审核消息
 * @param params 审核参数（包含消息ID、审核结果和审核意见）
 * @returns 操作结果
 */
export const reviewMsg = (params: MsgReviewParams): Promise<string> =>
  requestClient.post<string>(`${Api.BASE}/review`, params);

/**
 * 根据消息ID获取消息详情
 * @param id 消息ID
 * @returns 消息详情
 */
export const getMsgDetail = (id: string): Promise<UdpSysMsgResponse> => {
  return requestClient.post<UdpSysMsgResponse>(`${Api.BASE}/getDetailByMsgId`, {
    id,
  });
};

/**
 * 置顶
 * @param id 消息ID
 * @returns
 */
export const pinToTop = (id: string): Promise<string> =>
  requestClient.post<string>(`${Api.BASE}/pinToTop`, { id });

/**
 * 置顶
 * @param id 消息ID
 * @returns
 */
export const upPinToTop = (id: string): Promise<string> =>
  requestClient.post<string>(`${Api.BASE}/unPinToTop`, { id });

/**
 * 获取当前账号的消息列表
 * @returns 消息列表
 */
export const getMsgByAccount = (): Promise<UdpSysMsgAccountResponse[]> =>
  requestClient.post<UdpSysMsgAccountResponse[]>(`${Api.BASE}/getMsgByAccount`);

/**
 * 分页查询当前账号的消息
 * @param params 分页参数
 * @returns 消息分页结果
 */
export const pageMsgByAccount = (params: HttpPageRequestParams<void>) => {
  return requestClient.post(`${Api.BASE}/pageByAccount`, params);
};

/**
 * 分页查询催办消息
 * @param params 分页参数
 * @returns 催办消息分页结果
 */
export const pageFlowMsg = (
  params: HttpPageRequestParams<void>,
): Promise<HttpListResponse<FlowMsgResponse>> => {
  return requestClient.post<HttpListResponse<FlowMsgResponse>>(
    '/api/msg/common/flow/page',
    params,
  );
};

/**
 * 标记催办消息为已读
 * @param id 消息ID
 * @returns 操作结果
 */
export const readFlowMsg = (id: string): Promise<void> => {
  return requestClient.post('/api/msg/common/flow/readMsg', { id });
};

/**
 * 分页查询当前账号的消息
 * @param params 分页参数
 * @returns 消息分页结果
 */
export const pageMsgByMsgId = (
  params: HttpPageRequestParams<UdpSysMsgAccountRequest>,
) => {
  return requestClient.post(`${Api.BASE}/pageByMsgId`, params);
};

/**
 * 标记消息为已读
 * @param id 消息账号关联ID
 * @returns 操作结果
 */
export const readMsg = (id: string): Promise<void> =>
  requestClient.post<void>(`${Api.BASE}/readMsg`, { id });

/**
 * 获取栏目树
 * @param params 栏目树查询参数
 * @returns 栏目树数据
 */
export const getCategoryTree = (params: {
  id?: null | string;
}): Promise<any[]> => {
  return requestClient.post<any[]>('/api/column/manger/listTree', params);
};

/**
 * 获取栏目列表（按父级ID查询）
 * @param params 查询参数
 * @returns 栏目列表
 */
export const getCategoryList = (params: {
  parentId?: string;
}): Promise<any[]> => {
  return requestClient.post<any[]>(`/api/column/manger/list`, params);
};

/**
 * 导出消息
 * @param params 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob
 */
export const exportMsg = (
  params: ExportMsgParams,
  onProgress?: (progress: number) => void,
): Promise<Blob> => {
  return requestClient.download<Blob>(
    `${Api.BASE}/excel/export/fields`,
    params,
    {
      responseReturn: 'body',
      ...(onProgress && {
        onDownloadProgress: ({ progress }) => {
          if (progress !== undefined) {
            onProgress(progress);
          }
        },
      }),
    },
  );
};

/**
 * 创建评论回复
 * @param params 评论回复请求参数
 * @returns 创建的评论ID
 */
export const createReply = (params: UdpSysReplyRequest): Promise<number> => {
  return requestClient.post<number>('/api/reply/create', params);
};

/**
 * 分页查询评论列表
 * @param params 分页参数和查询条件
 * @returns 评论分页结果
 */
export const pageReply = (
  params: HttpPageRequestParams<UdpSysReplyPageRequest>,
): Promise<HttpListResponse<UdpSysReplyPageResponse>> => {
  return requestClient.post<HttpListResponse<UdpSysReplyPageResponse>>(
    '/api/reply/page',
    params,
  );
};

/**
 * 删除评论
 * @param id 评论ID
 * @returns 操作结果
 */
export const deleteReply = (id: string): Promise<string> => {
  return requestClient.post<string>('/api/reply/delete', { id });
};

/**
 * 查询轮播图数量
 * @param params 查询参数，包含 bannerShowFlag 标志
 * @returns 当前轮播图数量
 */
export const listCount = (params: {
  bannerShowFlag: number;
}): Promise<number> => {
  return requestClient.post<number>(`/api/msg/listCount`, params);
};

export function queryViewCount(id: string): Promise<any> {
  return requestClient.post('/api/msg/getViewCount', { id });
}

export function queryReplyCount(id: string): Promise<any> {
  return requestClient.post('/api/msg/getReplyCount', { id });
}
