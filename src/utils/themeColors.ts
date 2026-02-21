/**
 * 主题色彩工具函数
 */

export interface ThemeColors {
  primary: string
  secondary: string
  accent: string
  text: string
  textSecondary: string
  background: string
  backgroundSecondary: string
  border: string
  shadow: string
}

/**
 * 获取主题色彩配置
 * @param backgroundId 背景ID
 * @returns 主题色彩对象
 */
export const getThemeColors = (backgroundId: string): ThemeColors => {
  switch (backgroundId) {
    case 'white':
    case 'bg-white':
      return {
        primary: '#003366',
        secondary: '#FF7F50',
        accent: '#00FFFF',
        text: '#4B4B4B',
        textSecondary: 'rgba(75, 75, 75, 0.7)',
        background: 'rgba(255, 255, 255, 0.95)',
        backgroundSecondary: 'rgba(245, 245, 245, 0.95)',
        border: 'rgba(0, 51, 102, 0.2)',
        shadow: 'rgba(0, 51, 102, 0.1)',
      }

    case 'forest-green':
    case 'bg-forest-green':
      return {
        primary: '#66d9b5',  // 更浅的绿色，符合要求的调淡
        secondary: '#6d7577', // 更浅的深色，对应原来暗灰调淡
        accent: '#66d9b5',   // 调淡后的强调色
        text: '#4B4B4B',     // 使用深色文字提高可读性
        textSecondary: 'rgba(75, 75, 75, 0.7)', // 调整为深色文字
        background: 'rgba(102, 217, 181, 0.95)', // 调淡后的背景
        backgroundSecondary: 'rgba(109, 117, 119, 0.9)', // 调淡后的次背景
        border: 'rgba(102, 217, 181, 0.3)', // 对应调淡的边框
        shadow: 'rgba(102, 217, 181, 0.15)', // 调淡后的阴影
      }

    case 'natural-style':
    case 'bg-natural-style':
      return {
        primary: '#9DC183',
        secondary: '#8DB600',
        accent: '#A89F91',
        text: '#4B4B4B',
        textSecondary: 'rgba(75, 75, 75, 0.8)',
        background: 'rgba(157, 193, 131, 0.95)',
        backgroundSecondary: 'rgba(141, 182, 0, 0.9)',
        border: '#A89F91',
        shadow: 'rgba(157, 193, 131, 0.3)',
      }

    default:
      // 默认主题 - 使用新的配色方案
      return {
        primary: '#003366',
        secondary: '#FF7F50',
        accent: '#00FFFF',
        text: '#4B4B4B',
        textSecondary: 'rgba(75, 75, 75, 0.7)',
        background: '#f5f5f5',
        backgroundSecondary: '#ffffff',
        border: 'rgba(0, 51, 102, 0.2)',
        shadow: 'rgba(0, 51, 102, 0.1)',
      }
  }
}

/**
 * 获取主题的CSS变量
 * @param backgroundId 背景ID
 * @returns CSS变量对象
 */
export const getThemeCSSVariables = (backgroundId: string): Record<string, string> => {
  const colors = getThemeColors(backgroundId)

  return {
    '--theme-primary': colors.primary,
    '--theme-secondary': colors.secondary,
    '--theme-accent': colors.accent,
    '--theme-text': colors.text,
    '--theme-text-secondary': colors.textSecondary,
    '--theme-background': colors.background,
    '--theme-background-secondary': colors.backgroundSecondary,
    '--theme-border': colors.border,
    '--theme-shadow': colors.shadow,
  }
}

/**
 * 应用主题CSS变量到根元素
 * @param backgroundId 背景ID
 */
export const applyThemeCSSVariables = (backgroundId: string): void => {
  const variables = getThemeCSSVariables(backgroundId)
  const root = document.documentElement

  Object.entries(variables).forEach(([property, value]) => {
    root.style.setProperty(property, value)
  })
}

/**
 * 获取主题的渐变背景
 * @param backgroundId 背景ID
 * @returns CSS渐变字符串
 */
export const getThemeGradient = (backgroundId: string): string => {
  const colors = getThemeColors(backgroundId)
  return `linear-gradient(135deg, ${colors.background} 0%, ${colors.backgroundSecondary} 100%)`
}

/**
 * 获取主题的阴影样式
 * @param backgroundId 背景ID
 * @param intensity 强度 (1-5)
 * @returns CSS阴影字符串
 */
export const getThemeShadow = (backgroundId: string, intensity: number = 2): string => {
  const colors = getThemeColors(backgroundId)
  const shadows = [
    `0 1px 3px ${colors.shadow}`,
    `0 2px 8px ${colors.shadow}`,
    `0 4px 12px ${colors.shadow}`,
    `0 6px 20px ${colors.shadow}`,
    `0 8px 30px ${colors.shadow}`,
  ]

  return shadows[Math.max(0, Math.min(4, intensity - 1))]
}
