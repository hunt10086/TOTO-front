import dayjs from 'dayjs'

/**
 * VIP相关工具函数
 */

/**
 * 检查用户是否为VIP
 * @param user 用户对象
 * @returns 是否为VIP用户
 */
export const isVipUser = (user: API.UserVo | null | undefined): boolean => {
  return user?.isVip === 1
}

/**
 * 获取VIP状态文本
 * @param user 用户对象
 * @returns VIP状态文本
 */
export const getVipStatusText = (user: API.UserVo | null | undefined): string => {
  return isVipUser(user) ? 'VIP会员' : '普通用户'
}

/**
 * 获取VIP徽章样式类名
 * @param user 用户对象
 * @returns CSS类名
 */
export const getVipBadgeClass = (user: API.UserVo | null | undefined): string => {
  return isVipUser(user) ? 'vip-badge' : 'normal-badge'
}

/**
 * 格式化VIP剩余时间
 * @param vipInfo VIP信息对象
 * @returns 格式化的剩余时间文本
 */
export const formatVipRemainingTime = (vipInfo: API.VipInfoVO | null): string => {
  if (!vipInfo) return ''
  
  if (vipInfo.isExpired) {
    return 'VIP已过期'
  }
  
  if (vipInfo.remainingDays !== undefined) {
    if (vipInfo.remainingDays <= 0) {
      return 'VIP即将过期'
    } else if (vipInfo.remainingDays === 1) {
      return '剩余1天'
    } else {
      return `剩余${vipInfo.remainingDays}天`
    }
  }
  
  if (vipInfo.expireTime) {
    const expireDate = dayjs(vipInfo.expireTime)
    const now = dayjs()
    const diffDays = expireDate.diff(now, 'day')
    
    if (diffDays <= 0) {
      return 'VIP即将过期'
    } else if (diffDays === 1) {
      return '剩余1天'
    } else {
      return `剩余${diffDays}天`
    }
  }
  
  return ''
}

/**
 * 获取VIP等级颜色
 * @param level VIP等级
 * @returns 颜色值
 */
export const getVipLevelColor = (level: number): string => {
  const colors: Record<number, string> = {
    1: '#52c41a',  // 绿色
    2: '#1890ff',  // 蓝色
    3: '#722ed1',  // 紫色
    4: '#eb2f96',  // 粉色
    5: '#ffd700',  // 金色
  }
  return colors[level] || '#52c41a'
}