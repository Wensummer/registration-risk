import type { WatermarkOptions } from 'watermark-js-plus';

import { acceptHMRUpdate, defineStore } from 'pinia';

interface MaskConfig {
  bankCard?: boolean;
  email?: boolean;
  idCard?: boolean;
  phone?: boolean;
}

interface MenuActiveConfig {
  backgroundColor: string;
  menuLevel: number;
  textColor: string;
}

interface SystemState {
  /**
   * 配置
   */
  config: string;
  /**
   * 配置类型
   */
  configType: number;
  /**
   * 首页路由路径
   */
  homeRoute: string;
  /**
   * 初始密码
   */
  initPassword: string;
  /**
   * Logo文本颜色
   */
  logoTextColor: string;
  /**
   * Logo文本字体
   */
  logoTextFont: string;
  /**
   * Logo文本字体大小
   */
  logoTextSize: number | string;
  /**
   * 脱敏配置
   */
  maskConfig: MaskConfig;
  /**
   * 是否打开验证码，0：关闭，1：开启
   */
  openCaptcha: boolean;
  /**
   * 是否打开初始密码
   */
  openInitPassword: boolean;
  /**
   * 是否打开链接加密
   */
  openLinkEncrypt: boolean;
  /**
   * 是否打开token刷新
   */
  openTokenRefresh: boolean;
  /**
   * 全局水印
   */
  openWaterMark: boolean;
  /**
   * 父级logo
   */
  parentLogo: string;
  /**
   * 侧边菜单激活背景色
   */
  sideMenuActiveBgColor: string;
  /**
   * 侧边菜单各级菜单激活配置
   */
  sideMenuActiveConfigs: MenuActiveConfig[];
  /**
   * 侧边菜单激活文字颜色
   */
  sideMenuActiveTextColor: string;
  /**
   * 侧边菜单背景
   */
  sideMenuBackgroundColor: string;
  sideMenuBackgroundImage: string;
  /**
   * 侧边菜单文本颜色
   */
  sideMenuTextColor: string;
  /**
   * 侧边菜单文本字体
   */
  sideMenuTextFont: string;
  /**
   * 系统logo
   */
  systemLogo: string;
  /**
   * 系统名称
   */
  systemName: string;
  /**
   * 系统版本
   */
  systemVersion: string;
  /**
   * 系统顶部背景图
   */
  topAvatar: string;
  /**
   * 顶部延展背景图片
   */
  topBackgroundImage: string;
  /**
   * 顶部延展背景位置
   */
  topBackgroundPosition: string;
  /**
   * 顶部背景类型
   */
  topBackgroundType: string;
  /**
   * 顶部一级菜单激活文本颜色
   */
  topMenuActiveTextColor: string;
  /**
   * 顶部一级菜单文本颜色
   */
  topMenuTextColor: string;
  /**
   * 顶部一级菜单文本字体
   */
  topMenuTextFont: string;
  /**
   * 水印选项
   */
  waterMarkOptions: Partial<WatermarkOptions>;
}

/**
 * @zh_CN 系统信息相关
 */
export const useSystemStore = defineStore('core-system', {
  actions: {
    setConfigType(configType: number) {
      // 设置配置类型
      this.configType = configType;
    },
    setConfig(config: string) {
      // 设置配置
      this.config = config;
    },
    setInitPassword(initPassword: string) {
      // 设置初始密码
      this.initPassword = initPassword;
    },
    setOpenCaptcha(openCaptcha: boolean) {
      // 设置是否打开验证码
      this.openCaptcha = openCaptcha;
    },
    setOpenInitPassword(openInitPassword: boolean) {
      // 设置是否打开初始密码
      this.openInitPassword = openInitPassword;
    },
    setOpenLinkEncrypt(openLinkEncrypt: boolean) {
      // 设置是否打开链接加密
      this.openLinkEncrypt = openLinkEncrypt;
    },
    setOpenTokenRefresh(openTokenRefresh: boolean) {
      // 设置是否打开token刷新
      this.openTokenRefresh = openTokenRefresh;
    },
    setOpenWaterMark(openWaterMark: boolean) {
      // 设置是否打开全局水印
      this.openWaterMark = openWaterMark;
    },
    setSystemLogo(systemLogo: string) {
      // 设置系统logo
      this.systemLogo = systemLogo;
    },
    setSystemName(systemName: string) {
      // 设置系统名称
      this.systemName = systemName;
    },
    setSystemVersion(systemVersion: string) {
      // 设置系统版本
      this.systemVersion = systemVersion;
    },
    setWaterMarkOptions(waterMarkOptions: Partial<WatermarkOptions>) {
      // 设置水印选项
      this.waterMarkOptions = waterMarkOptions;
    },
    setTopAvatar(topAvatar: string) {
      // 设置系统顶部背景图
      this.topAvatar = topAvatar;
    },
    setTopBackgroundImage(topBackgroundImage: string) {
      this.topBackgroundImage = topBackgroundImage;
    },
    setTopBackgroundPosition(topBackgroundPosition: string) {
      this.topBackgroundPosition = topBackgroundPosition;
    },
    setTopBackgroundType(topBackgroundType: string) {
      this.topBackgroundType = topBackgroundType;
    },
    setTopMenuActiveTextColor(topMenuActiveTextColor: string) {
      this.topMenuActiveTextColor = topMenuActiveTextColor;
    },
    setLogoTextColor(logoTextColor: string) {
      // 设置Logo文本颜色
      this.logoTextColor = logoTextColor;
    },
    setLogoTextSize(logoTextSize: number | string) {
      // 设置Logo文本字体大小
      this.logoTextSize = logoTextSize;
    },
    setLogoTextFont(logoTextFont: string) {
      // 设置Logo文本字体
      this.logoTextFont = logoTextFont;
    },
    setTopMenuTextColor(topMenuTextColor: string) {
      // 设置顶部一级菜单文本颜色
      this.topMenuTextColor = topMenuTextColor;
    },
    setTopMenuTextFont(topMenuTextFont: string) {
      // 设置顶部一级菜单文本字体
      this.topMenuTextFont = topMenuTextFont;
    },
    setSideMenuTextColor(sideMenuTextColor: string) {
      // 设置侧边菜单文本颜色
      this.sideMenuTextColor = sideMenuTextColor;
    },
    setSideMenuTextFont(sideMenuTextFont: string) {
      // 设置侧边菜单文本字体
      this.sideMenuTextFont = sideMenuTextFont;
    },
    setSideMenuBackgroundColor(sideMenuBackgroundColor: string) {
      this.sideMenuBackgroundColor = sideMenuBackgroundColor;
    },
    setSideMenuBackgroundImage(sideMenuBackgroundImage: string) {
      this.sideMenuBackgroundImage = sideMenuBackgroundImage;
    },
    setSideMenuActiveTextColor(sideMenuActiveTextColor: string) {
      this.sideMenuActiveTextColor = sideMenuActiveTextColor;
    },
    setSideMenuActiveBgColor(sideMenuActiveBgColor: string) {
      this.sideMenuActiveBgColor = sideMenuActiveBgColor;
    },
    setSideMenuActiveConfigs(sideMenuActiveConfigs: MenuActiveConfig[]) {
      this.sideMenuActiveConfigs = sideMenuActiveConfigs;
    },
    setParentLogo(parentLogo: string) {
      // 设置父级logo
      this.parentLogo = parentLogo;
    },
    setMaskConfig(maskConfig: MaskConfig) {
      // 设置脱敏配置
      this.maskConfig = maskConfig;
    },
    setHomeRoute(path: string) {
      this.homeRoute = path;
    },
  },
  state: (): SystemState => ({
    config: '',
    configType: 1,
    initPassword: '',
    maskConfig: {
      bankCard: false,
      email: false,
      idCard: false,
      phone: false,
    },
    openCaptcha: false,
    openInitPassword: false,
    openLinkEncrypt: false,
    openTokenRefresh: true,
    openWaterMark: false,
    systemLogo: '',
    systemName: '',
    systemVersion: '',
    waterMarkOptions: {},
    topAvatar: '',
    topBackgroundImage: '',
    topBackgroundPosition: 'center',
    topBackgroundType: '1',
    topMenuActiveTextColor: '#1677ff',
    logoTextColor: '#ffffff',
    logoTextSize: 37,
    logoTextFont: 'Source Han Sans CN',
    topMenuTextColor: '#333333',
    topMenuTextFont: 'Microsoft YaHei',
    sideMenuTextColor: '#333333',
    sideMenuTextFont: 'Microsoft YaHei',
    sideMenuBackgroundColor: '#ffffff',
    sideMenuBackgroundImage: '',
    sideMenuActiveTextColor: '#409EFF',
    sideMenuActiveBgColor: '#ecf5ff',
    sideMenuActiveConfigs: [],
    parentLogo: '',
    homeRoute: '',
  }),
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useSystemStore, hot));
}
