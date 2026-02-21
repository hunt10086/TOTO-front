<template>
  <div class="background-selector">
    <div class="selector-header">
      <h4 class="selector-title">
        <BgColorsOutlined />
        选择背景主题
      </h4>
      <p class="selector-subtitle">个性化您的界面体验</p>
    </div>
    
    <div class="background-grid">
      <div
        v-for="background in availableBackgrounds"
        :key="background.id"
        class="background-item"
        :class="{ 
          'selected': selectedBackground === background.id,
          'vip-only': background.vipOnly 
        }"
        @click="selectBackground(background.id)"
      >
        <div 
          class="background-preview"
          :style="{ background: background.preview }"
        >
          <div v-if="selectedBackground === background.id" class="selected-indicator">
            <CheckOutlined />
          </div>
          <div v-if="background.vipOnly" class="vip-badge">
            <CrownOutlined />
          </div>
        </div>
        <div class="background-info">
          <div class="background-name">{{ background.name }}</div>
          <div class="background-description">{{ background.description }}</div>
        </div>
      </div>
    </div>
    
    <div v-if="!isVip && hasVipBackgrounds" class="vip-promotion">
      <div class="promotion-content">
        <CrownOutlined class="promotion-icon" />
        <div class="promotion-text">
          <div class="promotion-title">升级VIP解锁更多背景</div>
          <div class="promotion-subtitle">享受专属主题和更多特权</div>
        </div>
        <a-button type="primary" size="small" @click="goToVipPage">
          立即升级
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { BgColorsOutlined, CheckOutlined, CrownOutlined } from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { useBackgroundStore } from '@/stores/useBackgroundStore'
import { 
  getAvailableBackgrounds, 
  canUseBackground,
  getBackgroundById
} from '@/utils/backgroundUtils'
import { isVipUser } from '@/utils/vipUtils'
import { BACKGROUND_TEMPLATES } from '@/constants/backgrounds'

const router = useRouter()
const loginUserStore = useLoginUserStore()
const backgroundStore = useBackgroundStore()

// 计算属性
const isVip = computed(() => isVipUser(loginUserStore.loginUser))
const availableBackgrounds = computed(() => getAvailableBackgrounds(loginUserStore.loginUser))
const hasVipBackgrounds = computed(() => BACKGROUND_TEMPLATES.some(bg => bg.vipOnly))
const selectedBackground = computed(() => backgroundStore.currentBackgroundId)

// 监听用户变化，初始化背景
watch(
  () => loginUserStore.loginUser?.id,
  (newUserId) => {
    if (newUserId) {
      backgroundStore.initializeUserBackground(newUserId)
    }
  },
  { immediate: true }
)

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
    message.info('当前已是该背景主题')
    return
  }
  
  // 使用store切换背景
  backgroundStore.changeBackground(backgroundId, user?.id)
  
  // 获取背景名称用于提示
  const background = getBackgroundById(backgroundId)
  const backgroundName = background?.name || '未知背景'
  
  message.success(`已切换到「${backgroundName}」主题`)
}

/**
 * 跳转到VIP页面
 */
const goToVipPage = () => {
  router.push('/user_exchange_vip')
}
</script>

<style scoped>
.background-selector {
  width: 320px;
  max-height: 500px;
  overflow-y: auto;
}

.selector-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  text-align: center;
}

.selector-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.selector-subtitle {
  margin: 0;
  font-size: 12px;
  color: #8c8c8c;
}

.background-grid {
  padding: 16px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.background-item {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  position: relative;
}

.background-item:hover {
  border-color: #1890ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.background-item.selected {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.background-item.vip-only:not(.selected) {
  opacity: 0.8;
}

.background-preview {
  height: 60px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.selected-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 24px;
  height: 24px;
  background: #1890ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.vip-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  background: linear-gradient(135deg, #ffd700, #ffed4e);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1a1a2e;
  font-size: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.background-info {
  padding: 8px;
  background: #fff;
}

.background-name {
  font-size: 12px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 2px;
}

.background-description {
  font-size: 10px;
  color: #8c8c8c;
  line-height: 1.2;
}

.vip-promotion {
  margin: 16px;
  padding: 12px;
  background: linear-gradient(135deg, #fff7e6, #fff2d3);
  border: 1px solid #ffd591;
  border-radius: 8px;
}

.promotion-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.promotion-icon {
  font-size: 20px;
  color: #ffd700;
}

.promotion-text {
  flex: 1;
}

.promotion-title {
  font-size: 12px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 2px;
}

.promotion-subtitle {
  font-size: 10px;
  color: #8c8c8c;
}

/* 滚动条样式 */
.background-selector::-webkit-scrollbar {
  width: 4px;
}

.background-selector::-webkit-scrollbar-track {
  background: #f0f0f0;
  border-radius: 2px;
}

.background-selector::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 2px;
}

.background-selector::-webkit-scrollbar-thumb:hover {
  background: #bfbfbf;
}
</style>