import { requestClient as request } from '../request';

// 创建部门
export const createDepartment = (params: any) => {
  return request.post('/api/dept/create', params);
};

// 更新部门
export const updateDepartment = (params: any) => {
  return request.post('/api/dept/update', params);
};

// 删除部门
export const deleteDepartment = (params: any) => {
  return request.post('/api/dept/delete', params);
};

// 查询部门
export const listDepartment = (params: any) => {
  return request.post('/api/dept/list', params);
};

// 查询所有部门数据（包含所有后台，扁平化数据返回）
export const allDeptThin = () => {
  return request.post('/api/dept/list/all/thin');
};

// 查询部门带排序
export const listDepartmentForOrder = (params: any) => {
  return request.post('/api/dept/listForOrder', params);
};

// 部门上移
export const moveUpDepartment = (id: string) => {
  return request.post('/api/dept/moveUp', { id });
};

// 部门下移
export const moveDownDepartment = (id: string) => {
  return request.post('/api/dept/moveDown', { id });
};

// 检查部门
export const checkDepartment = (params: any) => {
  return request.post('/api/dept/check', params);
};

// 根据ID查询部门
export const getDepartmentById = (params: any) => {
  return request.post('/api/dept/getDetailById', params);
};

// 根据ID列表查询部门
export const getDepartmentListByIds = (params: any) => {
  return request.post('/api/dept/listByIds', params);
};

// 启用部门
export const enableDepartment = (params: any) => {
  return request.post('/api/dept/enable', params);
};

// 禁用部门
export const disableDepartment = (params: any) => {
  return request.post('/api/dept/disable', params);
};

// 部门导出
export const exportDepartment = (
  params: any,
  onProgress?: (progress: number) => void,
) => {
  return request.download('/api/dept/excel/export/fields', params, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      },
    }),
  });
};

// 部门导入
export const importDepartment = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    // fjl modify
    return request.post('/api/custom/dept/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  } catch (error) {
    console.error('文件上传失败:', error);
    throw error;
  }
};

// 部门导入模版下载
export const downloadDepartmentTemplate = () => {
  return request.post('/api/dept/download');
};

// 查询部门
export const listSimpleDepartment = (params: any) => {
  return request.post('/api/dept/simpleList', params);
};

// fjl modify
// 创建部门
export const createDepartmentCustom = (params: any) => {
  return request.post('/api/custom/dept/create', params);
};

// 更新部门
export const updateDepartmentCustom = (params: any) => {
  return request.post('/api/custom/dept/update', params);
};

// 根据ID查询部门
export const getDepartmentByIdCustom = (params: any) => {
  return request.post('/api/custom/dept/getDetailById', params);
};

export function getOrgExtendList(params?: any) {
  return request.post('/api/org/extend/list', params || {});
}

// 添加组织扩展属性
export function addOrgExtend(data: any) {
  return request.post('/api/org/extend/create', data);
}

// 更新组织扩展属性
export function updateOrgExtend(data: any) {
  return request.post('/api/org/extend/update', data);
}

// 删除组织扩展属性
export function deleteOrgExtend(params: { id: string }) {
  return request.post('/api/org/extend/delete', params);
}
