<template>
  <div id="globalSettings">
    <div class="settings-header">
      <div class="header-content">
        <div class="header-icon">
          <SettingOutlined />
        </div>
        <div class="header-text">
          <h1 class="page-title">全局设置</h1>
          <p class="page-subtitle">个性化您的使用体验</p>
        </div>
      </div>
    </div>

    <div class="settings-container">
      <div class="settings-content">
        <!-- 背景主题设置 -->
        <div class="setting-section">
          <div class="section-header">
            <h3 class="section-title">
              <BgColorsOutlined />
              背景主题
            </h3>
            <p class="section-description">
              选择您喜欢的界面背景主题
              <span v-if="!isVip" class="vip-tip"> <LockOutlined /> 所有主题均需VIP权限 </span>
            </p>
          </div>

          <div class="background-settings">
            <div class="current-background-info">
              <div class="current-background-preview">
                <div class="preview-box" :style="{ background: currentBackground?.preview }">
                  <div class="preview-label">当前主题</div>
                </div>
              </div>
              <div class="current-background-details">
                <div class="background-name">{{ currentBackground?.name || '默认主题' }}</div>
                <div class="background-description">
                  {{ currentBackground?.description || '系统默认背景' }}
                </div>
                <div v-if="currentBackground?.vipOnly" class="vip-indicator">
                  <CrownOutlined />
                  VIP专属
                </div>
              </div>
            </div>

            <!-- VIP专属背景区域 -->
            <div class="background-category vip-category">
              <div class="category-title">
                <CrownOutlined class="crown-icon" />
                VIP专属主题
                <span v-if="!isVip" class="unlock-hint">升级VIP解锁</span>
              </div>
              <div class="background-grid" :class="{ 'locked-grid': !isVip }">
                <div
                  v-for="background in allBackgrounds"
                  :key="background.id"
                  class="background-card vip-card"
                  :class="{
                    selected: selectedBackground === background.id,
                    locked: !isVip,
                  }"
                  @click="selectBackground(background.id)"
                >
                  <div class="background-preview-container">
                    <div class="background-preview" :style="{ background: background.preview }">
                      <div
                        v-if="selectedBackground === background.id && isVip"
                        class="selected-indicator"
                      >
                        <CheckOutlined />
                      </div>
                      <div v-if="!isVip" class="lock-overlay">
                        <LockOutlined />
                      </div>
                      <div class="vip-badge">
                        <CrownOutlined />
                      </div>
                    </div>
                    <div class="theme-preview-wrapper">
                      <ThemePreview :background-id="background.id" />
                    </div>
                  </div>
                  <div class="background-info">
                    <div class="background-name">{{ background.name }}</div>
                    <div class="background-description">{{ background.description }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="theme-actions">
              <a-button @click="goToThemeShowcase" size="large"> 查看所有主题详情 </a-button>
            </div>

            <div v-if="!isVip" class="vip-promotion">
              <div class="promotion-content">
                <CrownOutlined class="promotion-icon" />
                <div class="promotion-text">
                  <div class="promotion-title">升级VIP解锁背景主题</div>
                  <div class="promotion-subtitle">
                    享受专属彩色主题、星空夜晚、金色奢华等多种精美背景
                  </div>
                </div>
                <a-button type="primary" @click="goToVipPage"> 立即升级VIP </a-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 其他设置可以在这里添加 -->
        <div class="setting-section">
          <div class="section-header">
            <h3 class="section-title">
              <UserOutlined />
              用户偏好
            </h3>
            <p class="section-description">管理您的个人偏好设置</p>
          </div>

          <div class="preference-settings">
            <div class="setting-item">
              <div class="setting-label">自动保存设置</div>
              <div class="setting-control">
                <a-switch v-model:checked="autoSave" @change="handleAutoSaveChange" />
              </div>
            </div>

            <div class="setting-item">
              <div class="setting-label">显示VIP特效</div>
              <div class="setting-control">
                <a-switch
                  v-model:checked="showVipEffects"
                  :disabled="!isVip"
                  @change="handleVipEffectsChange"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-actions">
        <a-button type="primary" @click="saveSettings" :loading="saving">
          <template #icon>
            <SaveOutlined />
          </template>
          保存设置
        </a-button>
        <a-button @click="resetSettings">
          <template #icon>
            <ReloadOutlined />
          </template>
          重置为默认
        </a-button>
        <a-button @click="goBack">
          <template #icon>
            <ArrowLeftOutlined />
          </template>
          返回
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  SettingOutlined,
  BgColorsOutlined,
  UserOutlined,
  CheckOutlined,
  CrownOutlined,
  SaveOutlined,
  ReloadOutlined,
  ArrowLeftOutlined,
  LockOutlined,
} from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { useBackgroundStore } from '@/stores/useBackgroundStore'
import { canUseBackground, getBackgroundById } from '@/utils/backgroundUtils'
import { isVipUser } from '@/utils/vipUtils'
import { BACKGROUND_TEMPLATES } from '@/constants/backgrounds'
import ThemePreview from '@/components/ThemePreview.vue'

const router = useRouter()
const loginUserStore = useLoginUserStore()
const backgroundStore = useBackgroundStore()

// 状态
const saving = ref(false)
const autoSave = ref(true)
const showVipEffects = ref(true)

// 计算属性
const isVip = computed(() => isVipUser(loginUserStore.loginUser))

// 所有背景（都是VIP专属）
const allBackgrounds = computed(() => BACKGROUND_TEMPLATES)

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

/**
 * 处理自动保存设置变化
 */
const handleAutoSaveChange = (_checked: boolean) => {
  // 这里可以添加自动保存逻辑
}

/**
 * 处理VIP特效设置变化
 */
const handleVipEffectsChange = (_checked: boolean) => {
  // 这里可以添加VIP特效控制逻辑
}

/**
 * 保存设置
 */
const saveSettings = async () => {
  saving.value = true
  try {
    // 这里可以添加保存设置到服务器的逻辑
    await new Promise((resolve) => setTimeout(resolve, 1000)) // 模拟保存
    message.success('设置已保存')
  } catch {
    message.error('保存设置失败')
  } finally {
    saving.value = false
  }
}

/**
 * 重置设置
 */
const resetSettings = () => {
  backgroundStore.resetToDefault()
  autoSave.value = true
  showVipEffects.value = true
  message.success('设置已重置为默认值')
}

/**
 * 返回上一页
 */
const goBack = () => {
  router.back()
}
</script>

<style scoped>
#globalSettings {
  min-height: calc(100vh - 64px);
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 0;
}

.settings-header {
  background: linear-gradient(135deg, #1b3c53 0%, #234c6a 100%);
  padding: 40px 0;
  color: white;
  position: relative;
  overflow: hidden;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
}

.header-icon {
  font-size: 48px;
  margin-right: 24px;
  opacity: 0.9;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 8px 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.page-subtitle {
  font-size: 16px;
  margin: 0;
  opacity: 0.9;
  font-weight: 300;
}

.settings-container {
  max-width: 1200px;
  margin: -20px auto 0;
  padding: 0 24px 60px;
}

.settings-content {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.setting-section {
  padding: 32px;
  border-bottom: 1px solid #f0f0f0;
}

.setting-section:last-child {
  border-bottom: none;
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-description {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.vip-tip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #faad14;
  background: rgba(250, 173, 20, 0.1);
  padding: 2px 8px;
  border-radius: 12px;
  border: 1px solid rgba(250, 173, 20, 0.3);
}

.current-background-info {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  border: 2px solid #dee2e6;
}

.current-background-preview {
  flex-shrink: 0;
}

.preview-box {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.preview-label {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(0, 0, 0, 0.5);
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.current-background-details {
  flex: 1;
}

.current-background-details .background-name {
  font-size: 18px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 4px;
}

.current-background-details .background-description {
  font-size: 14px;
  color: #8c8c8c;
  margin-bottom: 8px;
}

.vip-indicator {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
  padding: 4px 8px;
  border-radius: 12px;
  border: 1px solid rgba(255, 215, 0, 0.3);
  font-weight: 600;
}

/* 背景分类区域 */
.background-category {
  margin-bottom: 32px;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.crown-icon {
  color: #ffd700;
  font-size: 18px;
}

.unlock-hint {
  font-size: 12px;
  color: #faad14;
  background: rgba(250, 173, 20, 0.1);
  padding: 2px 8px;
  border-radius: 12px;
  font-weight: 400;
  margin-left: auto;
}

.vip-category .category-title {
  color: #b8860b;
}

.background-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.locked-grid {
  opacity: 0.7;
}

.theme-actions {
  text-align: center;
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  border: 1px solid #dee2e6;
}

.background-card {
  cursor: pointer;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.background-card:hover {
  border-color: #1890ff;
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.background-card.selected {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.background-card.locked {
  cursor: not-allowed;
}

.background-card.locked:hover {
  border-color: #faad14;
  transform: none;
}

.background-preview-container {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
}

.background-preview {
  height: 60px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background-attachment: local !important;
}

.lock-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
}

.theme-preview-wrapper {
  height: 120px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.selected-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 32px;
  height: 32px;
  background: #1890ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.vip-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #ffd700, #ffed4e);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1a1a2e;
  font-size: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.background-info {
  padding: 16px;
}

.background-info .background-name {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 4px;
}

.background-info .background-description {
  font-size: 12px;
  color: #8c8c8c;
  line-height: 1.4;
}

.vip-promotion {
  padding: 20px;
  background: linear-gradient(135deg, #fff7e6, #fff2d3);
  border: 2px solid #ffd591;
  border-radius: 12px;
}

.promotion-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.promotion-icon {
  font-size: 32px;
  color: #ffd700;
}

.promotion-text {
  flex: 1;
}

.promotion-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 4px;
}

.promotion-subtitle {
  font-size: 14px;
  color: #8c8c8c;
}

.preference-settings {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.setting-label {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
}

.settings-actions {
  padding: 24px 32px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
}

.settings-actions button {
  min-width: 120px;
  height: 40px;
  border-radius: 8px;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .settings-header {
    padding: 24px 0;
  }

  .header-content {
    flex-direction: column;
    text-align: center;
  }

  .header-icon {
    margin-right: 0;
    margin-bottom: 16px;
    font-size: 36px;
  }

  .page-title {
    font-size: 28px;
  }

  .settings-container {
    margin-top: -10px;
    padding: 0 16px 60px;
  }

  .setting-section {
    padding: 24px 20px;
  }

  .background-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }

  .current-background-info {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }

  .promotion-content {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .settings-actions {
    padding: 20px;
    flex-direction: column;
  }

  .settings-actions button {
    width: 100%;
  }

  .section-description {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .unlock-hint {
    margin-left: 0;
    margin-top: 4px;
  }
}
</style>
