import { BACKGROUND_TEMPLATES, type BackgroundTemplate } from '@/constants/backgrounds'
import { isVipUser } from '@/utils/vipUtils'
import { applyThemeCSSVariables } from '@/utils/themeColors'

// 导出类型供其他模块使用
export type { BackgroundTemplate }

/**
 * 背景相关工具函数
 */

/**
 * 获取用户可用的背景模板
 * @param user 用户对象
 * @returns 可用的背景模板列表
 */
export const getAvailableBackgrounds = (
  user: API.UserVo | null | undefined,
): BackgroundTemplate[] => {
  const isVip = isVipUser(user)

  return BACKGROUND_TEMPLATES.filter((template) => {
    // 如果是VIP用户，可以使用所有背景
    if (isVip) return true
    // 如果不是VIP用户，只能使用非VIP专属背景
    return !template.vipOnly
  })
}

/**
 * 根据ID获取背景模板
 * @param id 背景模板ID
 * @returns 背景模板对象或null
 */
export const getBackgroundById = (id: string): BackgroundTemplate | null => {
  return BACKGROUND_TEMPLATES.find((template) => template.id === id) || null
}

/**
 * 检查用户是否可以使用指定背景
 * @param user 用户对象
 * @param backgroundId 背景ID
 * @returns 是否可以使用
 */
export const canUseBackground = (
  user: API.UserVo | null | undefined,
  backgroundId: string,
): boolean => {
  const background = getBackgroundById(backgroundId)
  if (!background) return false

  // 如果背景不需要VIP，任何人都可以使用
  if (!background.vipOnly) return true

  // 如果背景需要VIP，检查用户是否为VIP
  return isVipUser(user)
}

/**
 * 获取默认背景ID
 * @returns 默认背景ID - 返回空字符串表示使用系统默认样式（无特殊背景）
 */
export const getDefaultBackgroundId = (): string => {
  return ''
}

/**
 * 从本地存储获取用户选择的背景
 * @param userId 用户ID
 * @returns 背景ID
 */
export const getUserSelectedBackground = (userId?: bigint | number): string => {
  if (!userId) return getDefaultBackgroundId()

  const key = `user_background_${userId}`
  const saved = localStorage.getItem(key)
  return saved || getDefaultBackgroundId()
}

/**
 * 保存用户选择的背景到本地存储
 * @param userId 用户ID
 * @param backgroundId 背景ID
 */
export const saveUserSelectedBackground = (userId: bigint | number, backgroundId: string): void => {
  const key = `user_background_${userId}`
  localStorage.setItem(key, backgroundId)
}

/**
 * 应用背景到页面
 * @param backgroundId 背景ID
 */
export const applyBackground = (backgroundId: string): void => {
  // 如果背景ID为空，移除所有背景类
  if (!backgroundId) {
    if (typeof document !== 'undefined' && document.body) {
      BACKGROUND_TEMPLATES.forEach((template) => {
        document.body.classList.remove(template.cssClass)
      })
      document.body.removeAttribute('data-background')
      document.body.removeAttribute('data-background-name')
    }
    return
  }

  const background = getBackgroundById(backgroundId)
  if (!background) {
    return
  }

  // 确保DOM已加载
  if (typeof document === 'undefined') {
    return
  }

  const body = document.body
  if (!body) {
    return
  }

  // 移除所有背景类
  BACKGROUND_TEMPLATES.forEach((template) => {
    if (body.classList.contains(template.cssClass)) {
      body.classList.remove(template.cssClass)
    }
  })

  // 添加新的背景类
  body.classList.add(background.cssClass)

  // 添加数据属性
  body.setAttribute('data-background', backgroundId)
  body.setAttribute('data-background-name', background.name)

  // 应用主题CSS变量
  applyThemeCSSVariables(backgroundId)

  // 强制重绘
  body.style.display = 'none'
  void body.offsetHeight // 触发重排
  body.style.display = ''
}
