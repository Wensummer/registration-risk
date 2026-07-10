import { useUserStore } from '@udp/stores';
import { downloadFileFromBlob } from '@udp/utils';

import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { JSEncrypt } from 'jsencrypt';

/**
 * 通用Excel导出工具函数
 * @param exportApi 导出API函数
 * @param params 导出参数
 * @param options 配置选项
 * @returns Promise<void>
 */
export async function exportExcelFile(
  exportApi: (params: any) => Promise<Blob>,
  params: any,
  options?: {
    errorMessage?: string;
    onError?: () => void;
    onSuccess?: () => void;
    successMessage?: string;
  },
) {
  const {
    successMessage = '导出成功',
    errorMessage = '',
    onSuccess,
    onError,
  } = options || {};

  try {
    // 调用导出接口
    const response = await exportApi(params);

    // 使用downloadFileFromBlob处理blob数据下载
    downloadFileFromBlob({
      fileName: params.fileName || 'download.xlsx',
      source: response,
    });

    // 成功提示
    ElMessage.success(successMessage);
    onSuccess && onSuccess();
  } catch {
    errorMessage && ElMessage.error(errorMessage);
    onError && onError();
  }
}

export function getWaterMarkOptions(data: any) {
  const {
    waterMarkStatus,
    waterMarkText,
    waterMarkTextColor,
    waterMarkTextSize,
  } = data;

  const userStore = useUserStore();

  let contentStr = `${userStore.userInfo?.name}`;
  const userNameStr = `${userStore.accountInfo?.loginCode}`;
  const tenantNameStr = `${userStore.accountInfo?.tenantName}`;
  const ipStr = `${userStore.accountInfo?.ip}`;

  // 水印是否开启
  const watermarkStatus = waterMarkStatus;
  // 获取当前时间
  const today = dayjs().format('YYYY-MM-DD');
  // 获取主机ip
  switch (waterMarkText) {
    case '1': {
      contentStr = userNameStr;
      break;
    }
    case '3': {
      contentStr = ipStr;
      break;
    }
    case '4': {
      contentStr = `${today}`;
      break;
    }
    case '5': {
      contentStr = tenantNameStr;
      break;
    }
    // No default
  }
  // 水印密度
  let height = 150;
  switch (waterMarkTextSize) {
    case '1': {
      height = 250;
      break;
    }
    case '3': {
      height = 100;
      break;
    }
    // No default
  }

  // 水印颜色
  let waterMarkTextColorStr = 'gray';
  switch (waterMarkTextColor) {
    case '1': {
      waterMarkTextColorStr = '#C0C0C0';

      break;
    }
    case '3': {
      waterMarkTextColorStr = 'black';
      break;
    }
    // No default
  }

  return {
    open: watermarkStatus === '1',
    options: {
      content: contentStr,
      fontColor: waterMarkTextColorStr,
      height,
    },
  };
}

/** 密码加密 */
export function encryptPassword(
  str: string,
  rsaPubKey: string = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC0Jr1NzVUQMburkZT6Rkt0eaPmH8TN6E258l2tZMJgVCP/sL4oKjroKYmNPBkSSiLKFr9wwJqfesMeef6ChGRUXjG6DX0oxQRe0f5/UnyEm/NicJwz9xwkU34gbuo1VB/EA2QZ5dl1rj9iSsiqKLK6/QFlVuzslRdAXYZC79vprwIDAQAB',
): string {
  const encryptor = new JSEncrypt(); // 新建JSEncrypt对象
  encryptor.setPublicKey(rsaPubKey); // 设置公钥
  return encryptor.encrypt(str) as string; // 加密
}
