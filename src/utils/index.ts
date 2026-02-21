import { saveAs } from 'file-saver'

/**
 * 格式化文件大小
 * @param size
 */
export const formatSize = (size?: number) => {
  if (!size) return '未知'
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB'
  return (size / (1024 * 1024)).toFixed(2) + ' MB'
}

/**
 * 下载图片
 * @param url 图片下载地址
 * @param fileName 要保存为的文件名
 */
export function downloadImage(url?: string, fileName?: string) {
  if (!url) {
    return
  }
  saveAs(url, fileName)
}

/**
 * 将颜色值转换为标准 #RRGGBB 格式
 * @param input
 */
export function toHexColor(input: string) {
  // 去掉 0x 前缀
  const colorValue = input.startsWith('0x') ? input.slice(2) : input

  // 将剩余部分解析为十六进制数，再转成 6 位十六进制字符串
  const hexColor = parseInt(colorValue, 16).toString(16).padStart(6, '0')

  // 返回标准 #RRGGBB 格式
  return `#${hexColor}`
}

/**
 * 将字符串转换为bigint，处理空值情况
 * @param value 字符串值
 * @returns bigint或undefined
 */
export function toBigInt(value: string | number | undefined | null): bigint | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  try {
    return BigInt(value)
  } catch {
    return undefined
  }
}

/**
 * 将bigint转换为字符串，用于HTTP请求参数
 * @param value bigint值
 * @returns 字符串或undefined
 */
export function bigIntToString(value: bigint | undefined | null): string | undefined {
  if (value === undefined || value === null) {
    return undefined
  }
  return value.toString()
}
