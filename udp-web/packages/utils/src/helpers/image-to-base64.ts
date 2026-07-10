/**
 * 将图片文件转换为base64编码
 * @param file 图片文件
 * @returns Promise<string> 返回base64编码的字符串
 */
export function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('转换失败'));
      }
    });
    reader.onerror = () => {
      reject(new Error('文件读取失败'));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * 将图片URL转换为base64编码
 * @param url 图片URL
 * @returns Promise<string> 返回base64编码的字符串
 */
export function urlToBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.addEventListener('load', () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('获取canvas上下文失败'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const dataURL = canvas.toDataURL('image/png');
      resolve(dataURL);
    });
    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };
    img.src = url;
  });
}

/**
 * 压缩图片并转为base64
 * @param file 图片文件
 * @param maxWidth 最大宽度
 * @param maxHeight 最大高度
 * @param quality 图片质量 0-1之间
 * @returns Promise<string> 返回base64编码的字符串
 */
export function compressImageToBase64(
  file: File,
  maxWidth = 800,
  maxHeight = 600,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', (e) => {
      const img = new Image();
      img.addEventListener('load', () => {
        let width = img.width;
        let height = img.height;

        // 计算缩放比例
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('获取canvas上下文失败'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        // 转为base64
        const dataURL = canvas.toDataURL('image/jpeg', quality);
        resolve(dataURL);
      });
      img.onerror = () => {
        reject(new Error('图片加载失败'));
      };
      if (typeof e.target?.result === 'string') {
        img.src = e.target.result;
      } else {
        reject(new Error('文件读取结果类型错误'));
      }
    });
    reader.onerror = () => {
      reject(new Error('文件读取失败'));
    };
    reader.readAsDataURL(file);
  });
}
