/**
 * 剪贴板工具函数
 * 兼容 HTTPS 和 HTTP 环境
 */

/**
 * 复制文本到剪贴板
 * @param text 要复制的文本
 * @returns Promise<boolean> 复制是否成功
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  if (!text) {
    return false
  }

  try {
    // 优先使用现代 Clipboard API (需要 HTTPS 或 localhost)
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    } else {
      // 降级方案：使用传统的 document.execCommand (兼容 HTTP)
      return fallbackCopyTextToClipboard(text)
    }
  } catch {
    // 如果现代API失败，尝试降级方案
    return fallbackCopyTextToClipboard(text)
  }
}

/**
 * 降级复制方案 - 兼容非HTTPS环境
 * @param text 要复制的文本
 * @returns boolean 复制是否成功
 */
const fallbackCopyTextToClipboard = (text: string): boolean => {
  try {
    const textArea = document.createElement('textarea')
    textArea.value = text

    // 设置样式避免影响页面布局和用户体验
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    textArea.style.top = '-999999px'
    textArea.style.opacity = '0'
    textArea.style.pointerEvents = 'none'
    textArea.style.zIndex = '-1'

    // 添加到DOM
    document.body.appendChild(textArea)

    // 选择文本
    textArea.focus()
    textArea.select()

    // 兼容iOS
    if (navigator.userAgent.match(/ipad|ipod|iphone/i)) {
      const range = document.createRange()
      range.selectNodeContents(textArea)
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
      }
      textArea.setSelectionRange(0, 999999)
    }

    // 执行复制命令
    const successful = document.execCommand('copy')

    // 清理DOM
    document.body.removeChild(textArea)

    return successful
  } catch {
    return false
  }
}

/**
 * 检查是否支持剪贴板API
 * @returns boolean 是否支持
 */
export const isClipboardSupported = (): boolean => {
  return (
    !!(navigator.clipboard && window.isSecureContext) || document.queryCommandSupported?.('copy')
  )
}

/**
 * 检查当前环境是否为安全上下文
 * @returns boolean 是否为安全上下文
 */
export const isSecureContext = (): boolean => {
  return (
    window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost'
  )
}
