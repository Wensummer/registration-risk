interface BasicOption {
  label: string;
  value: string;
}

type SelectOption = BasicOption;

type TabOption = BasicOption;

interface BasicUserInfo {
  /**
   * 地址
   */
  addr?: string;
  /**
   * 性别
   */
  gender: number;

  /**
   * 用户id
   */
  id: string;
  /**
   * 身份证号
   */
  idnum?: string;
  /**
   * 手机号
   */
  mobile?: string;
  /**
   * 用户名
   */
  name: string;
}

interface BasicAccountInfo {
  /**
   * 头像
   */
  avatar?: string;
  /**
   * 创建时间
   */
  createTime: string;
  /**
   * 创建用户
   */
  createUser: number;
  /**
   * 删除标志
   */
  delFlag: number;
  /**
   * 账号id
   */
  id: string;
  /**
   * 登录账号
   */
  loginCode: string;

  /**
   * 昵称
   */
  nickname: string;

  /**
   * 状态
   */
  status: number;

  /**
   * 类型
   */
  type: number;
}

type ClassType = Array<object | string> | object | string;

export type {
  BasicAccountInfo,
  BasicOption,
  BasicUserInfo,
  ClassType,
  SelectOption,
  TabOption,
};
