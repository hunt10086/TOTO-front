import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  getUserSelectedBackground,
  saveUserSelectedBackground,
  applyBackground,
  getDefaultBackgroundId,
  type BackgroundTemplate,
  getBackgroundById,
} from '@/utils/backgroundUtils'

export const useBackgroundStore = defineStore('background', () => {
  // 当前选中的背景ID
  const currentBackgroundId = ref<string>(getDefaultBackgroundId())

  // 当前背景模板对象
  const currentBackground = computed<BackgroundTemplate | null>(() => {
    return getBackgroundById(currentBackgroundId.value)
  })

  /**
   * 初始化用户背景
   * @param userId 用户ID
   */
  const initializeUserBackground = (userId: bigint | number) => {
    const backgroundId = getUserSelectedBackground(userId)
    currentBackgroundId.value = backgroundId

    // 延迟应用背景，确保DOM已准备好
    setTimeout(() => {
      applyBackground(backgroundId)
    }, 100)
  }

  /**
   * 切换背景
   * @param backgroundId 背景ID
   * @param userId 用户ID（可选，用于保存到本地存储）
   */
  const changeBackground = (backgroundId: string, userId?: bigint | number) => {
    // 验证背景是否存在
    const background = getBackgroundById(backgroundId)
    if (!background) {
      return false
    }

    // 更新状态
    const oldBackgroundId = currentBackgroundId.value
    currentBackgroundId.value = backgroundId

    // 立即应用背景
    try {
      applyBackground(backgroundId)

      // 保存到本地存储
      if (userId) {
        saveUserSelectedBackground(userId, backgroundId)
      }

      return true
    } catch {
      // 回滚状态
      currentBackgroundId.value = oldBackgroundId
      return false
    }
  }

  /**
   * 重置为默认背景
   */
  const resetToDefault = () => {
    const defaultId = getDefaultBackgroundId()
    currentBackgroundId.value = defaultId
    applyBackground(defaultId)
  }

  return {
    currentBackgroundId,
    currentBackground,
    initializeUserBackground,
    changeBackground,
    resetToDefault,
  }
})
