export interface UdpSysMsgRequest {
  id?: string;
  msgTitle?: string;
  msgContent?: string;
  msgType?: string;
  msgStatus?: number;
  publishTime?: string;
  publisher?: string;
  publisherId?: string;
  ids?: string[];
  isSmsNotice?: number; // 是否短信通知 0否 1是 默认否
  pinToTop?: number; // 是否置顶 0否 1是 默认否
}

export interface UdpSysMsgResponse {
  id: string;
  msgTitle: string;
  msgContent: string;
  detail: string;
  msgType: string;
  msgStatus: number;
  msgReleaseTime: string;
  releaseBy: string;
  createTime: string;
  createBy: string;
  udpSysReviewHisResponses?: UdpSysReviewHisResponse[];
  isSmsNotice?: number; // 是否短信通知 0否 1是 默认否
  pinToTop?: number; // 是否置顶 0否 1是 默认否
}

// 审核记录响应接口
export interface UdpSysReviewHisResponse {
  id: string;
  msgId: string;
  reviewer: string;
  reviewerId: string;
  reviewContent: string;
  reviewStatus: number; // 审核状态：0通过，1不通过
  reviewTime: string;
}

export interface UdpSysMsgAccountRequest {
  msgId: string;
  nickName: string;
}

export interface UdpSysMsgAccountResponse {
  id: string;
  accountId: string;
  accountName: string;
  msgId: string;
  msgTitle: string;
  msgAcceptTime: string;
  msgType: number;
  sendAccountId: string;
  sendAccountName: string;
}

// 消息导出参数
export interface ExportMsgParams {
  queryCondition: UdpSysMsgRequest;
  selectedFields: string[];
  fileName: string;
}

// 消息审核参数
export interface MsgReviewParams {
  id: string;
  reviewStatus: number; // 审核状态：0通过，1不通过
  reviewContent: string; // 审核意见
}

// 评论回复请求参数
export interface UdpSysReplyRequest {
  id?: string;
  msgId?: string;
  replyId: string; // 必填字段：新评论传"0"，回复评论传被回复评论的ID
  replyContent: string; // 必填字段
  createUser?: number;
  createTime?: string;
  updateUser?: number;
  updateTime?: string;
  tenantId?: number;
  delFlag?: number;
  // 回复评论
  applyAccountId?: string;
  replyObjectId?: string;
  replyObjectContent?: string;
}

// 评论回复响应
export interface UdpSysReplyResponse {
  id: string;
  msgId: string;
  replyId?: string;
  replyContent: string;
  createUser: string;
  createTime: string;
  updateUser?: string;
  updateTime?: string;
  tenantId?: string;
  delFlag?: number;
}

// 评论分页查询请求参数
export interface UdpSysReplyPageRequest {
  msgId: string; // 必填：消息ID
  replyId?: string; // 可选：父评论ID，查询回复时使用
}

// 回复用户信息
export interface ReplyUserMsg {
  id: string;
  loginCode: string;
  nickname: string;
  userId: string;
  tenantId: string;
  departmentId: string;
  departmentName: string;
  type: number;
  description: string;
  sort: number;
  status: number;
  createUser: string;
  createTime: string;
  delFlag: number;
  isRealNameAuth: number;
  thirdAccount: string;
  avatar?: string; // 用户头像
}

// 评论分页查询响应（根据实际API返回结构定义）
export interface UdpSysReplyPageResponse extends UdpSysReplyResponse {
  // 实际API返回的字段
  replyUserName?: string | null;
  replyTime?: string | null;
  postName?: string | null;
  replyObjectId?: string | null;
  replyObjectContent?: string | null;
  replyObjectMsg?: any | null;
  replyUserMsg?: ReplyUserMsg; // 回复用户完整信息
  childList?: UdpSysReplyPageResponse[] | null; // 子回复列表
  firstChildIds?: string[] | null; // 第一级子回复ID列表
  childCount?: number | null; // 子回复数量

  // 回复对象信息字段
  applyAccountId?: string | null; // 被回复用户的账户ID
  applyKickname?: string | null; // 被回复用户的昵称

  // 保留原有字段以兼容现有代码（标记为废弃）
  userName?: string; // 用户名（已废弃，使用replyUserMsg.nickname）
  userAvatar?: string; // 用户头像（已废弃，使用replyUserMsg.avatar）
  replyCount?: number; // 回复数量（已废弃，使用childCount）
  likeCount?: number; // 点赞数量
  isLiked?: boolean; // 是否已点赞
  replies?: UdpSysReplyPageResponse[]; // 子回复列表（已废弃，使用childList）
}

// 催办消息响应
export interface FlowMsgResponse {
  id: string;
  accountId: string;
  taskId: string;
  instId: string;
  msgTitle: string;
  startAccountId: string;
  msgType: number;
  readStatus: number;
  nickName: string | null;
  createTime: string | null;
  createUser: string | null;
  updateUser: string | null;
  updateTime: string | null;
  tenantId: string | null;
  delFlag: number;
}
