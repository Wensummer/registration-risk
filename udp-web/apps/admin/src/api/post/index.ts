import { requestClient as request } from '../request';

// 岗位相关接口
export interface PostListParams {
  model: {
    postName?: string;
    departId?: string;
  };
  current: number;
  size: number;
}

export interface PostItem {
  id: string;
  postName: string;
  postCode: string;
  departId: string;
  postSort: number;
  createTime: string;
  updateTime?: string;
  extendValues?: ExtendValueItem[];
}

export interface ExtendValueItem {
  fieldsId: string;
  fieldName: string;
  fieldValue: string;
}

export interface PostFormData {
  id?: string;
  postName: string;
  postCode: string;
  departId: string;
  postSort: number;
  extendValues?: ExtendValueItem[];
}

// 获取岗位列表
export const getPostList = (params: PostListParams) => {
  return request.post('/api/post/page', params);
};

// 获取岗位详情
export const getPostById = (params: { id: string }) => {
  return request.post('/api/post/getById', params);
};

// 新增岗位
export const addPost = (data: PostFormData) => {
  return request.post('/api/post/create', data);
};

// 更新岗位
export const updatePost = (data: PostFormData) => {
  return request.post('/api/post/update', data);
};

// 删除岗位
export const deletePost = (params: { id: string }) => {
  return request.post('/api/post/delete', params);
};

// 批量删除岗位（如果后端支持）
export const batchDeletePost = (params: { id: string }) => {
  return request.post('/api/post/batchDelete', params);
};

// 扩展属性相关接口
export interface ExtendItem {
  id: string;
  fieldName: string;
  fieldType: string;
  fieldOption?: string;
  isShow: boolean;
  createTime: string;
}

export interface ExtendFormData {
  id?: string;
  fieldName: string;
  fieldType: string;
  fieldOption?: string;
  isShow: number;
}

// 获取扩展属性列表
export const getExtendList = (params?: any) => {
  return request.post('/api/post/extend/list', params || {});
};

// 新增扩展属性
export const addExtend = (data: ExtendFormData) => {
  return request.post('/api/post/extend/create', data);
};

// 更新扩展属性
export const updateExtend = (data: ExtendFormData) => {
  return request.post('/api/post/extend/update', data);
};

// 删除扩展属性
export const deleteExtend = (params: { id: string }) => {
  return request.post('/api/post/extend/delete', params);
};

export const getPostListByDepartId = (departId: string) => {
  return request.post('/api/post/list', { departId });
};

// 获取所有岗位列表（fjl modify）
export const getPostListAll = () => {
  return request.post('/api/custom/post/listAll', {});
};

// 岗位导出
export const exportPost = (params: any, onProgress?: (progress: number) => void) => {
  return request.download('/api/post/excel/export/fields', params, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
};
