import type { App } from 'vue';

import type { MessageBoxProps } from './message-box.vue';

import { createApp, h, ref } from 'vue';

// 扩展选项接口
interface MessageBoxOptions extends Omit<MessageBoxProps, 'visible'> {
  beforeClose?: (action: 'cancel' | 'confirm') => boolean | Promise<boolean>;
  dangerouslyUseHTMLString?: boolean;
}

// 全局单例实例
let messageBoxInstance: null | {
  app: App;
  container: HTMLElement;
  currentReject?: (reason?: any) => void;
  currentResolve?: (value: 'cancel' | 'confirm') => void;
} = null;

// 获取主应用的Element Plus配置
function getMainAppInstance() {
  // 尝试获取当前页面的Vue应用实例
  const allApps = document.querySelectorAll('[data-v-app]');
  if (allApps.length > 0) {
    return (allApps[0] as any).__vue_app__;
  }
  return null;
}

// 显示消息框
function showMessageBox(
  options: MessageBoxOptions,
): Promise<'cancel' | 'confirm'> {
  return new Promise((resolve, reject) => {
    console.log('showMessageBox called with options:', options);

    // 如果有现有实例，先清理
    if (messageBoxInstance) {
      console.log('清理现有实例');
      messageBoxInstance.app.unmount();
      messageBoxInstance.container.remove();
      if (messageBoxInstance.currentResolve) {
        messageBoxInstance.currentResolve('cancel');
      }
      messageBoxInstance = null;
    }

    // 创建容器，模拟Element Plus的对话框结构
    const container = document.createElement('div');
    container.className = 'el-overlay';
    container.style.cssText = `
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      z-index: 2000;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      overflow: auto;
      display: flex;
      justify-content: center;
      align-items: center;
    `;

    // 创建对话框包装器
    const dialogWrapper = document.createElement('div');
    dialogWrapper.className = 'el-overlay-dialog';
    dialogWrapper.style.cssText = `
      position: relative;
      margin: 0 auto;
      background: white;
      border-radius: var(--radius);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      box-sizing: border-box;
      width: 600px;
      max-width: 90vw;
    `;

    container.append(dialogWrapper);
    document.body.append(container);
    console.log('容器已创建并添加到body');

    // 创建响应式状态
    const visible = ref(true);

    // 创建简化的MessageBox组件
    const app = createApp({
      setup() {
        const handleConfirm = async () => {
          console.log('handleConfirm called');
          if (options.beforeClose) {
            try {
              const canClose = await options.beforeClose('confirm');
              if (!canClose) return;
            } catch (error) {
              console.error('beforeClose error:', error);
              return;
            }
          }

          visible.value = false;
          if (messageBoxInstance?.currentResolve) {
            messageBoxInstance.currentResolve('confirm');
            scheduleCleanup();
          }
        };

        const handleCancel = async () => {
          console.log('handleCancel called');
          if (options.beforeClose) {
            try {
              const canClose = await options.beforeClose('cancel');
              if (!canClose) return;
            } catch (error) {
              console.error('beforeClose error:', error);
              return;
            }
          }

          visible.value = false;
          if (messageBoxInstance?.currentResolve) {
            messageBoxInstance.currentResolve('cancel');
            scheduleCleanup();
          }
        };

        // 延迟销毁组件实例
        const scheduleCleanup = () => {
          setTimeout(executeCleanup, 300);
        };

        // 获取图标配置
        const getIconConfig = (type: string) => {
          const configs = {
            success: { text: '✓', bgColor: '#dcfce7', textColor: '#059669' },
            warning: { text: '⚠', bgColor: '#fed7aa', textColor: '#ea580c' },
            error: { text: '✕', bgColor: '#fee2e2', textColor: '#dc2626' },
            info: { text: 'ℹ', bgColor: '#dbeafe', textColor: '#2563eb' },
            delete: { text: '🗑', bgColor: '#f3f4f6', textColor: '#4b5563' },
          };
          return configs[type as keyof typeof configs] || configs.info;
        };

        const iconConfig = getIconConfig(options.type || 'info');

        return () => {
          if (!visible.value) return null;

          return h(
            'div',
            {
              style: {
                padding: '0',
                margin: '0',
                width: '100%',
                backgroundColor: 'white',
                borderRadius: 'var(--radius)',
                overflow: 'hidden',
              },
            },
            [
              // 头部
              h(
                'div',
                {
                  class: 'bg-gray-100',
                  style: {
                    padding: '12px 20px',
                    borderBottom: '1px solid #f0f0f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  },
                },
                [
                  h(
                    'span',
                    {
                      style: {
                        fontSize: '18px',
                        fontWeight: '500',
                        color: '#1f2937',
                      },
                    },
                    options.title || '提示',
                  ),
                  h(
                    'button',
                    {
                      style: {
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'none',
                        border: 'none',
                        color: '#9ca3af',
                        cursor: 'pointer',
                        fontSize: '16px',
                      },
                      onClick: handleCancel,
                    },
                    '✕',
                  ),
                ],
              ),

              // 内容
              h(
                'div',
                {
                  style: {
                    padding: '24px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: '20px',
                  },
                },
                [
                  // 图标
                  h(
                    'div',
                    {
                      style: {
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: iconConfig.bgColor,
                        fontSize: '32px',
                        fontWeight: 'bold',
                        color: iconConfig.textColor,
                      },
                    },
                    iconConfig.text,
                  ),

                  // 消息
                  h('div', {}, [
                    h('div', {
                      style: {
                        fontSize: '16px',
                        color: '#333',
                        lineHeight: '1.5',
                        marginBottom: '8px',
                        fontWeight: '500',
                      },
                      innerHTML: options.message || '',
                    }),
                    options.subMessage
                      ? h(
                          'div',
                          {
                            style: {
                              fontSize: '14px',
                              color: '#666',
                              lineHeight: '1.4',
                            },
                          },
                          options.subMessage,
                        )
                      : null,
                  ]),
                ],
              ),

              // 底部按钮
              h(
                'div',
                {
                  style: {
                    padding: '14px 20px',
                    borderTop: '1px solid #f0f0f0',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '12px',
                  },
                },
                [
                  options.showCancelButton === false
                    ? null
                    : h(
                        'button',
                        {
                          style: {
                            padding: '8px 16px',
                            border: '1px solid #dcdfe6',
                            borderRadius: '4px',
                            backgroundColor: 'white',
                            color: '#606266',
                            cursor: 'pointer',
                            fontSize: '14px',
                          },
                          onClick: handleCancel,
                        },
                        options.cancelButtonText || '取消',
                      ),

                  options.showConfirmButton === false
                    ? null
                    : h(
                        'button',
                        {
                          style: {
                            padding: '8px 16px',
                            border: 'none',
                            borderRadius: '4px',
                            backgroundColor: getButtonColor(
                              options.confirmButtonType || 'primary',
                            ),
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '14px',
                          },
                          onClick: handleConfirm,
                        },
                        options.confirmButtonText || '确定',
                      ),
                ],
              ),
            ],
          );
        };
      },
    });

    // 获取按钮颜色
    function getButtonColor(type: string) {
      const colors = {
        primary: '#409eff',
        success: '#67c23a',
        warning: '#e6a23c',
        danger: '#f56c6c',
        info: '#909399',
      };
      return colors[type as keyof typeof colors] || colors.primary;
    }

    // 挂载应用到对话框包装器
    app.mount(dialogWrapper);
    console.log('应用已挂载');

    // 保存实例引用
    messageBoxInstance = {
      app,
      container,
      currentResolve: resolve,
      currentReject: reject,
    };

    // 点击遮罩关闭（可选）
    container.addEventListener('click', (e) => {
      if (e.target === container) {
        handleCancel();
      }
    });

    function handleCancel() {
      if (messageBoxInstance?.currentResolve) {
        messageBoxInstance.currentResolve('cancel');
        doDelayedCleanup();
      }
    }

    function doDelayedCleanup() {
      setTimeout(executeCleanup, 300);
    }

    function executeCleanup() {
      if (messageBoxInstance) {
        messageBoxInstance.app.unmount();
        messageBoxInstance.container.remove();
        messageBoxInstance.currentResolve = undefined;
        messageBoxInstance.currentReject = undefined;
        messageBoxInstance = null;
      }
    }
  });
}

// 主要API函数
export const MessageBox = {
  // 通用方法
  confirm: (options: MessageBoxOptions | string) => {
    const normalizedOptions =
      typeof options === 'string' ? { message: options } : options;

    return showMessageBox({
      type: 'info',
      ...normalizedOptions,
    });
  },

  // 删除确认
  delete: (options: MessageBoxOptions | string) => {
    const normalizedOptions =
      typeof options === 'string' ? { message: options } : options;

    return showMessageBox({
      type: 'delete',
      title: '删除确认',
      confirmButtonText: '确定',
      confirmButtonType: 'danger',
      ...normalizedOptions,
    });
  },

  // 警告确认
  warning: (options: MessageBoxOptions | string) => {
    const normalizedOptions =
      typeof options === 'string' ? { message: options } : options;

    return showMessageBox({
      type: 'warning',
      title: '警告',
      ...normalizedOptions,
    });
  },

  // 错误确认
  error: (options: MessageBoxOptions | string) => {
    const normalizedOptions =
      typeof options === 'string' ? { message: options } : options;

    return showMessageBox({
      type: 'error',
      title: '错误',
      confirmButtonType: 'danger',
      showCancelButton: false,
      confirmButtonText: '确定',
      ...normalizedOptions,
    });
  },

  // 成功确认
  success: (options: MessageBoxOptions | string) => {
    const normalizedOptions =
      typeof options === 'string' ? { message: options } : options;

    return showMessageBox({
      type: 'success',
      title: '成功',
      confirmButtonType: 'success',
      showCancelButton: false,
      confirmButtonText: '确定',
      ...normalizedOptions,
    });
  },

  // 信息确认
  info: (options: MessageBoxOptions | string) => {
    const normalizedOptions =
      typeof options === 'string' ? { message: options } : options;

    return showMessageBox({
      type: 'info',
      title: '提示',
      ...normalizedOptions,
    });
  },

  // 关闭当前MessageBox
  close: () => {
    if (messageBoxInstance?.currentResolve) {
      messageBoxInstance.currentResolve('cancel');
    }
  },

  // 销毁MessageBox实例（一般不需要调用）
  destroy: () => {
    if (messageBoxInstance) {
      messageBoxInstance.app.unmount();
      messageBoxInstance.container.remove();
      messageBoxInstance = null;
    }
  },
};

// 快捷方法（全局使用）
export const $messageBox = MessageBox;

// 导出类型
export type { MessageBoxOptions };
export type { MessageBoxProps };

export { default as MessageBoxComponent } from './message-box.vue';
