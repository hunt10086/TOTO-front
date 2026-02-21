<template>
  <div id="basicLayout">
    <!-- 非权限页面显示完整布局 -->
    <a-layout v-if="!isAuthPage" style="min-height: 100vh">
      <a-layout-header class="header">
        <GlobalHeader />
      </a-layout-header>
      <a-layout class="body-layout">
        <GlobalSider class="sider" />
        <a-layout class="content-layout">
          <a-layout-content class="content">
            <router-view />
          </a-layout-content>
          <a-layout-footer class="footer">
            <div class="footer-content">
              <div class="footer-brand">
                <div class="brand-info">
                  <img src="@/assets/logo.png" width="24" alt="TOTO云图库 logo" class="brand-logo" />
                  <span class="brand-name">TOTO云图库</span>
                  <span class="brand-desc">智能图片管理平台</span>
                </div>
              </div>
              <div class="footer-links">
                <a href="https://github.com/hunt10086" target="_blank" class="github-link">
                  <GithubOutlined />
                  GitHub
                </a>
              </div>
              <div class="footer-beian">
                <p class="beian-info">
                  <img src="@/assets/yga_icon.png" width="20" alt="备案图标" class="beian-icon" />
                  <a
                    href="https://beian.miit.gov.cn"
                    rel="noreferrer"
                    target="_blank"
                    class="beian-link"
                  >
                    赣ICP备2025065894号
                  </a>
                </p>
              </div>
            </div>
          </a-layout-footer>
        </a-layout>
      </a-layout>
    </a-layout>

    <!-- 权限页面（登录/注册等）只显示内容，不显示布局框架 -->
    <div v-else class="auth-layout">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalSider from '@/components/GlobalSider.vue'
import { GithubOutlined } from '@ant-design/icons-vue'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()

// 判断是否为权限页面（登录、注册、忘记密码）
const isAuthPage = computed(() => {
  const path = route.path
  return (
    path.startsWith('/user/login') ||
    path.startsWith('/user/register') ||
    path.startsWith('/user/forget-password')
  )
})
</script>

<style scoped>
#basicLayout .header {
  padding-inline: 16px;
  background: transparent;
  color: unset;
  margin-bottom: 0;
  height: 64px;
  line-height: 64px;
  border-bottom: 1px solid #f0f0f0;
  z-index: 10;
}

/* 响应不同背景主题 */
body.bg-forest-green #basicLayout .header {
  border-bottom: 1px solid rgba(102, 217, 181, 0.3) !important;
}

body.bg-natural-style #basicLayout .header {
  border-bottom: 1px solid rgba(157, 193, 131, 0.3) !important;
}

body.bg-white #basicLayout .header {
  border-bottom: 1px solid rgba(0, 0, 0, 0.1) !important;
}

#basicLayout .body-layout {
  flex: 1;
}

#basicLayout .sider {
  background: #fff;
  border-right: 0.5px solid #eee;
  padding-top: 12px;
}

/* 响应不同背景主题 */
body.bg-forest-green #basicLayout .sider {
  background: rgba(255, 255, 255, 0.9) !important;
  border-right: 0.5px solid rgba(102, 217, 181, 0.3) !important;
}

body.bg-natural-style #basicLayout .sider {
  background: rgba(255, 255, 255, 0.9) !important;
  border-right: 0.5px solid rgba(157, 193, 131, 0.3) !important;
}

body.bg-white #basicLayout .sider {
  background: rgba(255, 255, 255, 0.95) !important;
  border-right: 0.5px solid rgba(0, 0, 0, 0.05) !important;
}

#basicLayout .content-layout {
  display: flex;
  flex-direction: column;
}

#basicLayout :deep(.ant-menu-root) {
  border-bottom: none !important;
  border-inline-end: none !important;
}

#basicLayout .content {
  padding: 16px 20px;
  background: linear-gradient(to right, #f5f7fa, #eef2f7);
  margin-bottom: 0;
  flex: 1;
}

/* 响应不同背景主题 */
body.bg-forest-green #basicLayout .content {
  background: linear-gradient(to right, #e6f7f0, #d9f0e9) !important;
}

body.bg-natural-style #basicLayout .content {
  background: linear-gradient(to right, #eaf5e5, #e0f0d9) !important;
}

body.bg-white #basicLayout .content {
  background: linear-gradient(to right, #ffffff, #fafafa) !important;
}

/* 确保分页的页码数量下拉选择器不会被遮挡，同时与上方图片保持间距 */
#basicLayout .content :deep(.ant-pagination) {
  margin-top: 24px;
  margin-bottom: 120px;
}

#basicLayout .footer {
  background: #efefef;
  padding: 16px 16px;
  text-align: center;
  box-shadow: 0 -1px 4px rgba(0, 0, 0, 0.04);
  border-top: 1px solid #e8e8e8;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

/* 响应不同背景主题 */
body.bg-forest-green #basicLayout .footer {
  background: linear-gradient(135deg, #e6f7f0 0%, #d0ede8 100%) !important;
  border-top: 1px solid rgba(102, 217, 181, 0.3) !important;
}

body.bg-natural-style #basicLayout .footer {
  background: linear-gradient(135deg, #eaf5e5 0%, #daeecd 100%) !important;
  border-top: 1px solid rgba(157, 193, 131, 0.3) !important;
}

body.bg-white #basicLayout .footer {
  background: linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%) !important;
  border-top: 1px solid rgba(0, 0, 0, 0.05) !important;
}

.footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.footer-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.brand-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 20px;
  border: 1px solid #ddd;
}

.brand-logo {
  vertical-align: middle;
}

.brand-name {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.brand-desc {
  color: #666;
  font-size: 12px;
  border-left: 1px solid #ccc;
  padding-left: 8px;
}

.footer-links {
  display: flex;
  justify-content: center;
  align-items: center;
}

.github-link {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666 !important;
  text-decoration: none;
  transition: color 0.3s ease;
}

.github-link:hover {
  color: var(--theme-primary) !important;
  text-decoration: none;
}

.footer-beian {
  display: flex;
  justify-content: center;
  align-items: center;
}

.beian-info {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.beian-icon {
  vertical-align: middle;
  margin-right: 4px;
}

.beian-link {
  color: #666 !important;
  text-decoration: none;
  transition: color 0.3s ease;
}

.beian-link:hover {
  color: var(--theme-primary) !important;
  text-decoration: none;
}

/* 权限页面容器样式 */
.auth-layout {
  min-height: 100vh;
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  #basicLayout .content {
    padding: 12px 12px;
  }

  #basicLayout .header {
    padding-inline: 12px;
  }

  .footer-content {
    gap: 8px;
  }

  .beian-info {
    font-size: 11px;
  }

  .beian-icon {
    width: 16px !important;
  }

  .brand-info {
    padding: 4px 8px;
  }

  .brand-name {
    font-size: 12px;
  }

  .brand-desc {
    font-size: 10px;
  }
}
</style>
