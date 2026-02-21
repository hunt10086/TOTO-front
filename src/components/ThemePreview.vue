<template>
  <div class="theme-preview">
    <div class="preview-container" :style="{ background: previewBackgroundStyle }">
      <!-- 模拟导航栏 -->
      <div class="mock-header" :style="headerStyle">
        <div class="mock-logo">
          <div class="logo-icon"></div>
          <span class="logo-text">智能云图库</span>
        </div>
        <div class="mock-nav">
          <div class="nav-item">主页</div>
          <div class="nav-item">创建图片</div>
        </div>
        <div class="mock-user">
          <div class="user-avatar"></div>
          <span class="user-name">用户</span>
        </div>
      </div>

      <!-- 模拟布局 -->
      <div class="mock-layout">
        <!-- 模拟侧边栏 -->
        <div class="mock-sider" :style="siderStyle">
          <div class="sider-menu">
            <div class="menu-item active">
              <div class="menu-icon"></div>
              <span>公共图库</span>
            </div>
            <div class="menu-item">
              <div class="menu-icon"></div>
              <span>我的空间</span>
            </div>
            <div class="menu-item">
              <div class="menu-icon"></div>
              <span>创建团队</span>
            </div>
          </div>
        </div>

        <!-- 模拟内容区 -->
        <div class="mock-content" :style="contentStyle">
          <div class="content-card">
            <h3>{{ themeName }}</h3>
            <p>这是{{ themeName }}主题的预览效果</p>
            <div class="preview-buttons">
              <div class="btn primary" :style="buttonStyle">主要按钮</div>
              <div class="btn secondary">次要按钮</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 模拟页脚 -->
      <div class="mock-footer" :style="footerStyle">
        <span>© 2024 智能云图库</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getThemeColors, getThemeGradient, getThemeShadow } from '@/utils/themeColors'
import { getBackgroundById } from '@/utils/backgroundUtils'

interface Props {
  backgroundId: string
}

const props = defineProps<Props>()

// 获取主题信息
const background = computed(() => getBackgroundById(props.backgroundId))
const themeName = computed(() => background.value?.name || '未知主题')
const themeColors = computed(() => getThemeColors(props.backgroundId))

// 获取背景预览样式
const previewBackgroundStyle = computed(() => {
  const bg = background.value
  if (!bg) return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  return bg.preview
})

// 计算样式
const headerStyle = computed(() => ({
  background: getThemeGradient(props.backgroundId),
  color: themeColors.value.text,
  borderBottom: `2px solid ${themeColors.value.border}`,
  boxShadow: getThemeShadow(props.backgroundId, 2),
}))

const siderStyle = computed(() => ({
  background: `linear-gradient(180deg, ${themeColors.value.background} 0%, ${themeColors.value.backgroundSecondary} 100%)`,
  color: themeColors.value.text,
  borderRight: `2px solid ${themeColors.value.border}`,
  boxShadow: `2px 0 12px ${themeColors.value.shadow}`,
}))

const contentStyle = computed(() => ({
  background: 'rgba(255, 255, 255, 0.9)',
  backdropFilter: 'blur(5px)',
}))

const footerStyle = computed(() => ({
  background: `linear-gradient(135deg, ${themeColors.value.background} 0%, ${themeColors.value.backgroundSecondary} 100%)`,
  color: themeColors.value.text,
  borderTop: `2px solid ${themeColors.value.border}`,
}))

const buttonStyle = computed(() => ({
  background:
    themeColors.value.accent === '#ffffff' ? themeColors.value.primary : themeColors.value.accent,
  color: themeColors.value.accent === '#ffffff' ? '#ffffff' : '#ffffff',
  boxShadow: getThemeShadow(props.backgroundId, 1),
}))
</script>

<style scoped>
.theme-preview {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  border: 1px solid #e8e8e8;
  background: #f5f5f5;
}

/* 确保预览容器应用正确的背景 */
.preview-container {
  background-attachment: local !important;
}

.preview-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  transform: scale(0.6);
  transform-origin: top left;
  width: 166.67%; /* 1/0.6 */
  height: 166.67%; /* 1/0.6 */
}

.mock-header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  backdrop-filter: blur(10px);
}

.mock-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: currentColor;
  border-radius: 6px;
  opacity: 0.9;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
}

.mock-nav {
  display: flex;
  gap: 24px;
}

.nav-item {
  font-size: 14px;
  opacity: 0.9;
  cursor: pointer;
  transition: opacity 0.2s;
}

.nav-item:hover {
  opacity: 1;
}

.mock-user {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: currentColor;
  border-radius: 50%;
  opacity: 0.8;
}

.user-name {
  font-size: 14px;
  opacity: 0.9;
}

.mock-layout {
  flex: 1;
  display: flex;
}

.mock-sider {
  width: 200px;
  padding: 16px 0;
  backdrop-filter: blur(10px);
}

.sider-menu {
  padding: 0 16px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 6px;
  margin: 4px 0;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.menu-item.active {
  background: rgba(255, 255, 255, 0.2);
  font-weight: 500;
}

.menu-icon {
  width: 16px;
  height: 16px;
  background: currentColor;
  border-radius: 2px;
  opacity: 0.8;
}

.mock-content {
  flex: 1;
  padding: 24px;
  margin: 16px;
  border-radius: 8px;
}

.content-card {
  background: rgba(255, 255, 255, 0.8);
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.content-card h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #262626;
}

.content-card p {
  margin: 0 0 16px 0;
  color: #666;
  font-size: 14px;
}

.preview-buttons {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn.primary {
  color: white;
  font-weight: 500;
}

.btn.secondary {
  background: #f5f5f5;
  color: #666;
  border: 1px solid #d9d9d9;
}

.btn:hover {
  transform: translateY(-1px);
}

.mock-footer {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  backdrop-filter: blur(10px);
}
</style>
