<template>
  <div class="quick-background-selector">
    <div class="selector-header">
      <div class="current-theme">
        <div 
          class="current-preview"
          :style="{ background: currentBackground?.preview }"
        ></div>
        <div class="current-info">
          <div class="current-name">{{ currentBackground?.name }}</div>
          <div class="current-desc">当前主题</div>
        </div>
      </div>
    </div>
    
    <div class="theme-list">
      <div
        v-for="background in availableBackgrounds"
        :key="background.id"
        class="theme-item"
        :class="{ 
          'selected': selectedBackground === background.id,
          'vip-only': background.vipOnly 
        }"
        @click="selectBackground(background.id)"
      >
        <div 
          class="theme-preview"
          :style="{ background: background.preview }"
        >
          <CheckOutlined v-if="selectedBackground === background.id" class="selected-icon" />
          <CrownOutlined v-if="background.vipOnly" class="vip-icon" />
        </div>
        <div class="theme-info">
          <div class="theme-name">{{ background.name }}</div>
        </div>
      </div>
    </div>
    
    <div class="selector-footer">
      <a-button type="link" size="small" @click="goToSettings">
        更多设置
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { CheckOutlined, CrownOutlined } from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { useBackgroundStore } from '@/stores/useBackgroundStore'
import { 
  getAvailableBackgrounds, 
  canUseBackground,
  getBackgroundById
} from '@/utils/backgroundUtils'
import { isVipUser } from '@/utils/vipUtils'

const router = useRouter()
const loginUserStore = useLoginUserStore()
const backgroundStore = useBackgroundStore()

// 计算属性
const isVip = computed(() => isVipUser(loginUserStore.loginUser))
const availableBackgrounds = computed(() => getAvailableBackgrounds(loginUserStore.loginUser))
const selectedBackground = computed(() => backgroundStore.currentBackgroundId)
const currentBackground = computed(() => backgroundStore.currentBackground)

/**
 * 选择背景
 */
const selectBackground = (backgroundId: string) => {
  const user = loginUserStore.loginUser
  
  // 检查用户是否可以使用该背景
  if (!canUseBackground(user, backgroundId)) {
    message.warning('该背景需要VIP权限，请先升级VIP')
    return
  }
  
  // 如果已经是当前背景，不需要切换
  if (selectedBackground.value === backgroundId) {
    return
  }
  
  // 使用store切换背景
  backgroundStore.changeBackground(backgroundId, user?.id)
  
  // 获取背景名称用于提示
  const background = getBackgroundById(backgroundId)
  const backgroundName = background?.name || '未知背景'
  
  message.success(`已切换到「${backgroundName}」`)
}

/**
 * 跳转到设置页面
 */
const goToSettings = () => {
  router.push('/settings')
}
</script>

<style scoped>
.quick-background-selector {
  width: 280px;
  max-height: 400px;
  overflow-y: auto;
}

.selector-header {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.current-theme {
  display: flex;
  align-items: center;
  gap: 12px;
}

.current-preview {
  width: 32px;
  height: 24px;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  flex-shrink: 0;
  background-attachment: local !important;
}

.current-info {
  flex: 1;
}

.current-name {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 2px;
}

.current-desc {
  font-size: 12px;
  color: #8c8c8c;
}

.theme-list {
  padding: 8px;
}

.theme-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.theme-item:hover {
  background: #f5f5f5;
}

.theme-item.selected {
  background: #e6f7ff;
  border: 1px solid #91d5ff;
}

.theme-item.vip-only:not(.selected) {
  opacity: 0.7;
}

.theme-preview {
  width: 32px;
  height: 24px;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  flex-shrink: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background-attachment: local !important;
}

.selected-icon {
  color: #1890ff;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vip-icon {
  position: absolute;
  top: -2px;
  right: -2px;
  color: #ffd700;
  font-size: 10px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  width: 14px;
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.theme-info {
  flex: 1;
}

.theme-name {
  font-size: 13px;
  color: #262626;
  font-weight: 500;
}

.selector-footer {
  padding: 8px 16px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

/* 滚动条样式 */
.quick-background-selector::-webkit-scrollbar {
  width: 4px;
}

.quick-background-selector::-webkit-scrollbar-track {
  background: #f0f0f0;
  border-radius: 2px;
}

.quick-background-selector::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 2px;
}

.quick-background-selector::-webkit-scrollbar-thumb:hover {
  background: #bfbfbf;
}
</style>