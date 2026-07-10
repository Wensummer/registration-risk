/** 栏目管理*/
export type ColumMangerType = {
  columnName?: string; // 栏目名称
  id?: string; // 栏目id
  isRecycle?: string; // 是否回收
  parentId?: string; // 父栏目Id
};

export type ColumMangerResultType = {
  columnName?: string; // 栏目名称
  columnUrl?: string; // 栏目路径
  createTime?: string; // 创建时间
  createUser?: string; // 创建人
  delFlag?: string; // 删除标识
  hasChild?: string; // 是否有子节点
  id?: string; // 栏目id
  isDisplay?: string; // 是否前台显示 0 前台显示 1不显示
  isRecycle?: string; // 是否回收
  openType?: string; // 打开方式 0当前窗口 1新增窗口 默认当前窗口
  parentId?: string; // 父栏目Id
  tenantId?: string; // 租户id
  updateTime?: string; // 更新时间
  updateUser?: string; // 更新人
};

export type TreeDicOptions = {
  children?: TreeDicOptions[];
  id: string;
  label: string;
};
