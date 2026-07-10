// fjl modify WebSocket 通知消息处理
import { ElNotification } from 'element-plus';
import WujieVue from 'wujie-vue3';

declare global {
  interface Window {
    __route?: { path: string };
    __router?: { push: (options: { path: string; query: Record<string, string | undefined> }) => void };
  }
}

interface NotificationData {
  message: string;
  isDot: boolean;
  title?: string;
  orderId?: string;
  type?: string;
}

/**
 * 处理普通通知消息
 */
function showSimpleNotification(data: NotificationData) {
  ElNotification({
    title: '接收到新消息',
    message: data.message,
    type: 'success',
    offset: 30,
    duration: 3000,
  });
}

/**
 * 事件中心 - 待办任务创建通知
 */
function showTaskCreatedNotification(data: NotificationData) {
  let notification: { close: () => void } | undefined;
  const jumpToWaitTodo = () => {
    notification?.close();
    if (window.__route?.path?.startsWith('/sjcz-v3')) {
      if (WujieVue?.bus) {
        setTimeout(() => {
          WujieVue.bus.$emit('route-change', {
            appCode: 'sjcz-v3',
            path: '/eventCenter/waitTodo',
            fromNotification: true,
          });
        }, 100);
      }
    } else {
      window.__router?.push({
        path: '/sjcz-v3/eventCenter/waitTodo',
        query: { _subJump: 'waitTodoNotice' },
      });
    }
  };

  notification = ElNotification({
    title: '',
    message: `<div style="margin-bottom:6px;font-weight:bold;font-size:16px;">${data?.title}</div><div style="margin-bottom:8px;">${data.message}</div>`,
    type: 'success',
    offset: 30,
    duration: 10000, // fjl modify
    dangerouslyUseHTMLString: true,
    onClick: jumpToWaitTodo,
  }) as unknown as { close: () => void };
}

/**
 * 事件中心 - 智能报告生成完成通知
 */
function showAiReportCompleteNotification(data: NotificationData) {
  let notification: { close: () => void } | undefined;
  const jumpToReport = () => {
    notification?.close();
    if (window.__route?.path?.startsWith('/sjcz-v3')) {
      if (WujieVue?.bus) {
        setTimeout(() => {
          WujieVue.bus.$emit('route-change', {
            appCode: 'sjcz-v3',
            path: '/eventCenter/intelligentReport',
            fromNotification: true,
          });
        }, 100);
      }
    } else {
      window.__router?.push({
        path: '/sjcz-v3/eventCenter/intelligentReport',
        query: { _subJump: 'intelligentReportNotice' },
      });
    }
  };

  notification = ElNotification({
    title: '',
    message: `<div style="margin-bottom:6px;font-weight:bold;font-size:16px;">${data?.title}</div><div style="margin-bottom:8px;">${data.message}</div>`,
    type: 'success',
    offset: 30,
    duration: 10000, // fjl modify
    dangerouslyUseHTMLString: true,
    onClick: jumpToReport,
  }) as unknown as { close: () => void };
}


/**
 * 类型 → 处理函数映射表，新增类型直接在这里加
 */
const notificationHandlers: Record<string, (data: NotificationData) => void> = {
  'SJCZ_TASK_CREATED': showTaskCreatedNotification,
  'SJCZ_AI_REPORT_COMPLETE': showAiReportCompleteNotification,
};

/**
 * 根据 WebSocket 消息类型分发通知
 */
export function handleWsNotification(data: NotificationData) {
  if (!data.isDot || !data.message) return;

  const handler = notificationHandlers[data?.type || ''];
  if (handler) {
    handler(data);
  } else if (!data?.type) {
    showSimpleNotification(data);
  }
}
