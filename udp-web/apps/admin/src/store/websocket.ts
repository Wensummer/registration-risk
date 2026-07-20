import { defineStore } from 'pinia';
import { useAccessStore, useUserStore } from '@udp/stores';

import { handleWsNotification } from './ws-notification'; // fjl modify

interface WebSocketMessage {
  message: string;
  isDot: boolean;
  type?: string;
}

interface WebSocketState {
  socket: WebSocket | null;
  data: WebSocketMessage;
  isConnected: boolean;
  connectStatus: number;
  manualDisconnect: boolean;
  heartbeatInterval: number | null;
  reconnectTimeout: number | null;
  reconnectAttempts: number;
  readonly MAX_RECONNECT_ATTEMPTS: number;
  readonly HEARTBEAT_INTERVAL: number;
  readonly RECONNECT_INTERVAL: number;
  notificationCallback: (() => void) | null;
  isPageVisible: boolean;
  connectionStateKey: string;
}

export const useWebSocketStore = defineStore('websocket', {
  state: (): WebSocketState => ({
    socket: null,
    data: {
      message: '',
      isDot: false,
    },
    isConnected: false,
    connectStatus: 0,
    manualDisconnect: false,
    heartbeatInterval: null,
    reconnectTimeout: null,
    reconnectAttempts: 0,
    MAX_RECONNECT_ATTEMPTS: 5,
    HEARTBEAT_INTERVAL: 30000,
    RECONNECT_INTERVAL: 2000,
    notificationCallback: null,
    isPageVisible: true,
    connectionStateKey: 'websocket_connection_state',
  }),

  actions: {
    isWebSocketSupported(): boolean {
      return 'WebSocket' in window;
    },

    /**
     * 构建带有认证信息的WebSocket URL
     */
    buildWebSocketUrl(baseUrl: string): string {
      const userStore = useUserStore();
      const accountId = userStore.accountInfo?.id;

      // 使用简单的查询参数格式，与当前class实现保持一致
      const wsUrl = accountId
        ? `${baseUrl}/websocket?accountId=${accountId}`
        : `${baseUrl}/websocket`;

      return wsUrl;
    },

    /**
     * 设置通知刷新回调函数
     */
    setNotificationCallback(callback: (() => void) | null) {
      this.notificationCallback = callback;
      console.log('设置通知刷新回调:', callback ? '已设置' : '已清除');
    },

    /**
     * 保存连接状态到localStorage
     */
    saveConnectionState(isConnected: boolean) {
      try {
        const state = {
          isConnected,
          timestamp: Date.now(),
          url: this.socket?.url || '',
        };
        localStorage.setItem(this.connectionStateKey, JSON.stringify(state));
      } catch (error) {
        console.warn('保存WebSocket连接状态失败:', error);
      }
    },

    /**
     * 获取保存的连接状态
     */
    getConnectionState(): boolean {
      try {
        const stateStr = localStorage.getItem(this.connectionStateKey);
        if (!stateStr) return false;

        const state = JSON.parse(stateStr);
        const now = Date.now();

        // 如果状态保存时间超过5分钟，认为无效
        if (now - state.timestamp > 5 * 60 * 1000) {
          this.clearConnectionState();
          return false;
        }

        return state.isConnected;
      } catch (error) {
        console.warn('读取WebSocket连接状态失败:', error);
        return false;
      }
    },

    /**
     * 清除保存的连接状态
     */
    clearConnectionState() {
      try {
        localStorage.removeItem(this.connectionStateKey);
      } catch (error) {
        console.warn('清除WebSocket连接状态失败:', error);
      }
    },

    // fjl modify
    /**
     * 动态构建WebSocket URL
     * 生产环境：根据当前页面域名动态拼接 ws://域名 + 环境变量中的路径
     * 开发环境：直接使用环境变量中的完整地址
     */
    getWebSocketUrl(): string {
      const envWsUrl = import.meta.env.VITE_WEBSOCKET_URL;
      // 如果环境变量已经是完整的 ws:// 或 wss:// 地址，直接返回
      if (envWsUrl.startsWith('ws://') || envWsUrl.startsWith('wss://')) {
        return envWsUrl;
      }
      // 否则动态拼接：根据当前页面协议和域名
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${wsProtocol}//${window.location.host}${envWsUrl}`;
    },

    /**
     * 建立WebSocket连接
     */
    async connect(url: string): Promise<void> {
      if (!this.isWebSocketSupported()) {
        const error = new Error('WebSocket在当前浏览器不支持');
        console.error(error.message);
        throw error;
      }

      // 如果已经连接，直接返回
      if (this.socket?.readyState === WebSocket.OPEN) {
        console.log('WebSocket已连接，无需重复连接');
        return;
      }

      // 如果正在连接，等待连接完成
      if (this.socket?.readyState === WebSocket.CONNECTING) {
        console.log('WebSocket正在连接中，请等待...');
        return;
      }

      return new Promise((resolve, reject) => {
        try {
          // 清理旧连接
          this.cleanup();

          this.manualDisconnect = false;

          // 构建带认证信息的URL
          const wsUrl = this.buildWebSocketUrl(url);

          console.log('正在连接WebSocket...', wsUrl);
          this.socket = new WebSocket(wsUrl);

          this.socket.onopen = () => {
            console.log('WebSocket连接已建立');
            this.isConnected = true;
            this.connectStatus = 1;
            this.reconnectAttempts = 0;
            this.startHeartbeat();
            this.saveConnectionState(true);
            resolve();
          };

          this.socket.onmessage = (event: MessageEvent) => {
            this.handleMessage(event);
          };

          this.socket.onclose = (event) => {
            console.log(
              'WebSocket连接已断开, 状态码:',
              event.code,
              '原因:',
              event.reason,
            );
            this.isConnected = false;
            this.connectStatus = 0;
            this.stopHeartbeat();
            this.saveConnectionState(false);

            // 只有在非正常关闭时才进行重连
            if (
              event.code !== 1000 &&
              event.code !== 1001 &&
              !this.manualDisconnect
            ) {
              console.log('检测到异常关闭，准备重连');
              this.attemptReconnect(url);
            } else {
              console.log('正常关闭或手动断开，不进行重连');
            }
          };

          this.socket.onerror = (error) => {
            console.error('WebSocket连接错误:', error);
            this.isConnected = false;
            this.connectStatus = -1;
            this.saveConnectionState(false);
            reject(error);
          };
        } catch (error) {
          console.error('创建WebSocket连接失败:', error);
          this.saveConnectionState(false);
          reject(error);
        }
      });
    },

    /**
     * 断开WebSocket连接
     */
    disconnect(): void {
      this.manualDisconnect = true;
      this.cleanup();
      console.log('WebSocket主动断开连接');
    },

    /**
     * 清理WebSocket相关资源
     */
    cleanup(): void {
      this.stopHeartbeat();

      if (this.reconnectTimeout) {
        clearTimeout(this.reconnectTimeout);
        this.reconnectTimeout = null;
      }

      if (this.socket) {
        this.socket.close(1000, '正常关闭');
        this.socket = null;
      }

      this.isConnected = false;
      this.connectStatus = 0;
    },

    /**
     * 尝试重连
     */
    attemptReconnect(url: string): void {
      // 检查是否还有访问令牌，如果没有则不重连
      const accessStore = useAccessStore();
      if (!accessStore.accessToken) {
        console.log('用户已登出，停止WebSocket重连');
        return;
      }

      // 如果页面不可见，延迟重连
      if (!this.isPageVisible) {
        console.log('页面不可见，延迟重连');
        setTimeout(() => this.attemptReconnect(url), 5000);
        return;
      }

      if (this.reconnectAttempts < this.MAX_RECONNECT_ATTEMPTS) {
        // 使用指数退避算法增加重连间隔
        const wasConnected = this.getConnectionState();
        const delay =
          wasConnected && this.reconnectAttempts === 0
            ? 0
            : Math.min(
              this.RECONNECT_INTERVAL * Math.pow(2, this.reconnectAttempts),
              30000,
            );

        console.log(
          `WebSocket重连尝试 ${this.reconnectAttempts + 1}/${this.MAX_RECONNECT_ATTEMPTS}`,
        );
        console.log(
          `延迟 ${delay}ms 后重连${wasConnected ? '（页面刷新后立即重连）' : ''}`,
        );

        this.reconnectTimeout = window.setTimeout(async () => {
          this.reconnectAttempts++;

          try {
            await this.connect(url);
          } catch (error) {
            console.error('重连失败:', error);
          }
        }, delay);
      } else {
        console.error('WebSocket最大重连次数已达上限，已停止重连');
        this.connectStatus = -1;
      }
    },

    /**
     * 开始心跳检测
     */
    startHeartbeat(): void {
      if (this.heartbeatInterval) {
        return;
      }

      this.heartbeatInterval = window.setInterval(() => {
        if (this.socket?.readyState === WebSocket.OPEN) {
          try {
            // 发送字符串格式的心跳消息，与后端期望格式匹配
            this.socket.send('ping');
            console.log('发送心跳包');
          } catch (error) {
            console.error('发送心跳包失败:', error);
          }
        } else {
          console.warn('WebSocket未连接，停止心跳检测');
          this.stopHeartbeat();
        }
      }, this.HEARTBEAT_INTERVAL);
    },

    /**
     * 停止心跳检测
     */
    stopHeartbeat(): void {
      if (this.heartbeatInterval) {
        clearInterval(this.heartbeatInterval);
        this.heartbeatInterval = null;
      }
    },

    /**
     * 发送消息
     */
    sendMessage(msg: string | object): boolean {
      if (this.socket?.readyState === WebSocket.OPEN) {
        try {
          const message = typeof msg === 'string' ? msg : JSON.stringify(msg);
          this.socket.send(message);
          return true;
        } catch (error) {
          console.error('发送消息失败:', error);
          return false;
        }
      } else {
        console.warn('WebSocket未连接，无法发送消息');
        return false;
      }
    },

    /**
     * 处理接收到的消息
     */
    handleMessage(event: MessageEvent): void {
      try {
        // 处理心跳响应
        if (event.data === 'pong') {
          console.log('收到心跳响应');
          return;
        }

        const data = JSON.parse(event.data) as WebSocketMessage;
        console.log('收到WebSocket消息:', data);

        this.data = data;

        // 触发通知刷新回调
        if (this.notificationCallback) {
          console.log('触发通知刷新');
          this.notificationCallback();
        }

        // 显示通知消息 // fjl modify
        handleWsNotification(data);
      } catch (error) {
        console.log('收到WebSocket文本消息:', event.data);

        // 即使是文本消息也触发通知刷新
        if (this.notificationCallback) {
          console.log('触发通知刷新（文本消息）');
          this.notificationCallback();
        }
      }
    },

    /**
     * 设置页面可见性状态
     */
    setPageVisible(visible: boolean) {
      this.isPageVisible = visible;
      console.log('页面可见性变化:', visible ? '可见' : '隐藏');
    },

    /**
     * 初始化页面可见性监听
     */
    initPageVisibilityListener() {
      if (typeof document !== 'undefined') {
        const handleVisibilityChange = () => {
          this.setPageVisible(!document.hidden);

          if (
            this.isPageVisible &&
            !this.isConnected &&
            !this.manualDisconnect
          ) {
            // 页面重新可见且未连接时，尝试重连
            console.log('页面重新可见，尝试重连WebSocket');
            this.reconnectAttempts = 0;
            // fjl modify 动态构建 WebSocket URL
            const wsUrl = this.getWebSocketUrl();
            this.connect(wsUrl).catch((error) => {
              console.error('页面可见性重连失败:', error);
            });
          }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
      }
    },

    /**
     * 自动连接（页面加载后）
     */
    autoConnect() {
      setTimeout(() => {
        const accessStore = useAccessStore();
        const userStore = useUserStore();

        // 检查用户是否已登录且有accountId
        if (accessStore.accessToken && userStore.accountInfo?.id) {
          // 检查页面刷新前是否有连接
          const wasConnected = this.getConnectionState();
          if (wasConnected) {
            console.log('检测到页面刷新前有WebSocket连接，自动重连');
          } else {
            console.log('页面加载完成，自动建立WebSocket连接');
          }

          this.manualDisconnect = false;
          // fjl modify 动态构建 WebSocket URL
          const wsUrl = this.getWebSocketUrl();
          this.connect(wsUrl).catch((error) => {
            console.error('页面加载后自动连接失败:', error);
          });

          // 清除保存的状态
          this.clearConnectionState();
        } else {
          console.log('用户未登录，跳过WebSocket自动连接');
          this.clearConnectionState();
        }
      }, 1000); // 延迟1秒确保store初始化完成
    },

    /**
     * 重置状态
     */
    resetState(): void {
      this.disconnect();
      this.reconnectAttempts = 0;
      this.data = {
        message: '',
        isDot: false,
      };
    },
  },

  getters: {
    /**
     * 获取连接状态文本
     */
    connectionStatusText(): string {
      if (this.isConnected) return '已连接';
      if (this.connectStatus === -1) return '连接失败';
      if (this.socket?.readyState === WebSocket.CONNECTING) return '连接中';
      return '未连接';
    },

    /**
     * 是否可以发送消息
     */
    canSendMessage(): boolean {
      return this.isConnected && this.socket?.readyState === WebSocket.OPEN;
    },
  },
});
