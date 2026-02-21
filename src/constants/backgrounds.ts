/**
 * 背景模板常量定义
 */

export interface BackgroundTemplate {
  id: string
  name: string
  description: string
  preview: string
  cssClass: string
  vipOnly: boolean
}

/**
 * 预定义的背景模板
 */
export const BACKGROUND_TEMPLATES: BackgroundTemplate[] = [
  {
    id: 'white',
    name: '纯白背景',
    description: '简洁白色主题，经典设计',
    preview: 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 50%, #ffffff 100%)',
    cssClass: 'bg-white',
    vipOnly: false,
  },
  {
    id: 'forest-green',
    name: '森林绿意',
    description: 'VIP专属自然主题',
    preview: 'linear-gradient(135deg, #00c896 0%, #00a085 50%, #2d3436 100%)',
    cssClass: 'bg-forest-green',
    vipOnly: true,
  },
  {
    id: 'natural-style',
    name: '自然风格',
    description: '清新自然风格主题',
    preview: 'linear-gradient(135deg, #9DC183 0%, #8DB600 50%, #A89F91 100%)',
    cssClass: 'bg-natural-style',
    vipOnly: true,
  },
]

/**
 * 背景模板类型枚举
 */
export enum BACKGROUND_TYPE {
  WHITE = 'white',
  FOREST_GREEN = 'forest-green',
  NATURAL_STYLE = 'natural-style',
}
