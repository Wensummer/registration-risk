export interface PreferenceConfig {
  /**
   * 配置类型（0：全局，1：个人）
   */
  configType?: 0 | 1;
  /**
   * 配置参数
   */
  configValue?: string;
}
