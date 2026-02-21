<template>
  <div id="globalHeader">
    <a-row :wrap="false" align="middle" class="header-row">
      <!-- Logo 和品牌区域 -->
      <a-col flex="0 0 auto" class="logo-col">
        <router-link to="/" class="logo-link">
          <div class="logo-container">
            <img class="logo" src="../assets/logo.png" alt="TOTO云图库 logo" />
          </div>
        </router-link>
      </a-col>

      <!-- 导航菜单区域 -->
      <a-col flex="1 1 0" class="nav-col">
        <div class="nav-container">
          <a-menu
            v-model:selectedKeys="current"
            mode="horizontal"
            :items="items"
            @click="doMenuClick"
            class="main-nav"
          />
        </div>
      </a-col>

      <!-- 用户信息区域 -->
      <a-col flex="0 0 auto" class="user-col">
        <div class="user-login-status">
          <div v-if="loginUserStore.loginUser.id" class="user-info-container">
            <a-dropdown :trigger="['click']" placement="bottomRight">
              <a-button class="user-profile-btn" type="text">
                <template #icon>
                  <a-avatar :src="loginUserStore.loginUser.userAvatar" :size="32" class="user-avatar" />
                </template>
                <span class="user-name-display">{{ loginUserStore.loginUser.userName ?? '无名' }}</span>
                <VipBadge :user="loginUserStore.loginUser" size="small" />
                <DownOutlined />
              </a-button>

              <template #overlay>
                <a-menu class="user-dropdown-menu">
                  <div class="dropdown-header">
                    <a-avatar :src="loginUserStore.loginUser.userAvatar" :size="48" />
                    <div class="user-details">
                      <div class="user-display-name">{{ loginUserStore.loginUser.userName ?? '无名' }}</div>
                      <div class="user-email">{{ loginUserStore.loginUser.email || '未绑定邮箱' }}</div>
                    </div>
                  </div>

                  <a-menu-divider />

                  <a-menu-item>
                    <router-link to="/user/profile">
                      <UserOutlined />
                      <span>个人资料</span>
                    </router-link>
                  </a-menu-item>

                  <a-menu-item>
                    <router-link to="/settings">
                      <SettingOutlined />
                      <span>全局设置</span>
                    </router-link>
                  </a-menu-item>

                  <a-menu-item>
                    <router-link to="/user_exchange_vip">
                      <GiftOutlined />
                      <span>VIP兑换</span>
                    </router-link>
                  </a-menu-item>

                  <a-menu-item v-if="loginUserStore.loginUser.userRole === 'admin'">
                    <router-link to="/admin/vipCodeManage">
                      <KeyOutlined />
                      <span>VIP兑换码管理</span>
                    </router-link>
                  </a-menu-item>

                  <a-menu-item v-if="isVipUser(loginUserStore.loginUser)" @click="showVipWelcome">
                    <StarFilled />
                    <span>✨ VIP特效</span>
                  </a-menu-item>

                  <a-sub-menu key="background" title="快速切换背景">
                    <template #icon>
                      <BgColorsOutlined />
                    </template>
                    <div class="background-selector-wrapper dropdown-background-selector">
                      <QuickBackgroundSelector />
                    </div>
                  </a-sub-menu>

                  <a-menu-divider />

                  <a-menu-item @click="doLogout" danger>
                    <PoweroffOutlined />
                    <span>退出登录</span>
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>

          <div v-else class="guest-actions">
            <a-button type="default" @click="toLogin" class="login-btn">
              <UserOutlined />
              登录
            </a-button>
          </div>
        </div>
      </a-col>
    </a-row>

    <!-- VIP欢迎特效 -->
    <VipWelcomeEffect
      :visible="showVipWelcomeEffect"
      :userName="loginUserStore.loginUser.userName"
      @close="handleCloseVipWelcome"
    />
  </div>
</template>
<script lang="ts" setup>
import { computed, h, ref, watch } from 'vue'
import {
  HomeOutlined,
  LogoutOutlined,
  UserOutlined,
  SettingOutlined,
  GiftOutlined,
  BgColorsOutlined,
  RobotOutlined,
  PictureOutlined,
  TeamOutlined,
  CrownOutlined,
  DownOutlined,
  StarFilled,
  PoweroffOutlined,
  KeyOutlined,
} from '@ant-design/icons-vue'
import type { MenuProps } from 'ant-design-vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { logout } from '@/api/userController.ts'

import VipWelcomeEffect from '@/components/VipWelcomeEffect.vue'
import VipBadge from '@/components/VipBadge.vue'
import QuickBackgroundSelector from '@/components/QuickBackgroundSelector.vue'
import { isVipUser } from '@/utils/vipUtils'
import { useBackgroundStore } from '@/stores/useBackgroundStore'

const loginUserStore = useLoginUserStore()
const backgroundStore = useBackgroundStore()

// VIP欢迎特效显示状态
const showVipWelcomeEffect = ref(false)

// 未经过滤的菜单项（全部扁平展示，不使用子菜单避免遮挡内容）
const originItems = [
  {
    key: '/',
    icon: () => h(HomeOutlined),
    label: '主页',
    title: '主页',
  },
  {
    key: '/add_picture',
    icon: () => h(PictureOutlined),
    label: '创建图片',
    title: '创建图片',
  },
  {
    key: '/my_space',
    icon: () => h(UserOutlined),
    label: '我的空间',
    title: '我的空间',
  },
  {
    key: '/add_space',
    icon: () => h(TeamOutlined),
    label: '创建空间',
    title: '创建空间',
  },
  {
    key: '/ai-assistant',
    icon: () => h(RobotOutlined),
    label: 'AI助手',
    title: 'AI助手',
  },
  {
    key: '/admin/userManage',
    icon: () => h(UserOutlined),
    label: '用户管理',
    title: '用户管理',
  },
  {
    key: '/admin/pictureManage',
    icon: () => h(PictureOutlined),
    label: '图片管理',
    title: '图片管理',
  },
  {
    key: '/admin/spaceManage',
    icon: () => h(TeamOutlined),
    label: '空间管理',
    title: '空间管理',
  },
  {
    key: '/admin/vipUserManage',
    icon: () => h(CrownOutlined),
    label: 'VIP用户管理',
    title: 'VIP用户管理',
  },
]

// 根据权限过滤菜单项
const filterMenus = (menus = [] as MenuProps['items']) => {
  return menus?.filter((menu) => {
    // 管理员才能看到 /admin 开头的菜单
    if (menu?.key && String(menu.key).startsWith('/admin')) {
      const loginUser = loginUserStore.loginUser
      if (!loginUser || loginUser.userRole !== 'admin') {
        return false
      }
    }
    return true
  })
}

// 展示在菜单的路由数组
const items = computed(() => filterMenus(originItems))

const router = useRouter()
// 当前要高亮的菜单项
const current = ref<string[]>([])
// 监听路由变化，更新高亮菜单项
router.afterEach((to) => {
  current.value = [to.path]
})

// 路由跳转事件
const doMenuClick = ({ key }: { key: string }) => {
  router.push({
    path: key,
  })
}

// 用户注销
const doLogout = async () => {
  const res = await logout()
  if (res.data.code === 0) {
    loginUserStore.setLoginUser({
      userName: '未登录',
    })
    message.success('退出登录成功')
    await router.push('/user/login')
  } else {
    message.error('退出登录失败，' + res.data.message)
  }
}

const toLogin = async () => {
  await router.push('/user/login')
}

/**
 * 显示VIP欢迎特效
 */
const showVipWelcome = () => {
  showVipWelcomeEffect.value = true
}

/**
 * 关闭VIP欢迎特效
 */
const handleCloseVipWelcome = () => {
  showVipWelcomeEffect.value = false
}

// 监听用户登录状态变化，初始化背景
watch(
  () => loginUserStore.loginUser?.id,
  (newUserId) => {
    if (newUserId) {
      backgroundStore.initializeUserBackground(newUserId)
    }
  },
  { immediate: true },
)
</script>

<style scoped>
#globalHeader {
  height: 64px;
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #eef2f7 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  position: relative;
  z-index: 100;
  color: #333;
}

/* 响应不同背景主题 */
body.bg-forest-green #globalHeader {
  background: linear-gradient(135deg, #66d9b5 0%, #4db99d 100%) !important;
  box-shadow: 0 2px 8px rgba(102, 217, 181, 0.2) !important;
  color: #4b4b4b;
}

body.bg-natural-style #globalHeader {
  background: linear-gradient(135deg, #9dc183 0%, #8db600 100%) !important;
  box-shadow: 0 2px 8px rgba(157, 193, 131, 0.2) !important;
  color: #4b4b4b;
}

body.bg-white #globalHeader {
  background: linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06) !important;
  color: #4b4b4b;
}

/* 适应不同背景的菜单项样式 */
body.bg-forest-green #globalHeader .main-nav :deep(.ant-menu-item:hover),
body.bg-forest-green #globalHeader .main-nav :deep(.ant-menu-submenu:hover) {
  background-color: rgba(255, 255, 255, 0.3);
}

body.bg-forest-green #globalHeader .main-nav :deep(.ant-menu-item-selected) {
  background-color: rgba(255, 255, 255, 0.5);
}

body.bg-natural-style #globalHeader .main-nav :deep(.ant-menu-item:hover),
body.bg-natural-style #globalHeader .main-nav :deep(.ant-menu-submenu:hover) {
  background-color: rgba(255, 255, 255, 0.3);
}

body.bg-natural-style #globalHeader .main-nav :deep(.ant-menu-item-selected) {
  background-color: rgba(255, 255, 255, 0.5);
}

body.bg-white #globalHeader .main-nav :deep(.ant-menu-item:hover),
body.bg-white #globalHeader .main-nav :deep(.ant-menu-submenu:hover) {
  background-color: rgba(255, 255, 255, 0.3);
}

body.bg-white #globalHeader .main-nav :deep(.ant-menu-item-selected) {
  background-color: rgba(255, 255, 255, 0.5);
}

.header-row {
  width: 100%;
  height: 100%;
}

#globalHeader .logo-link {
  display: block;
  text-decoration: none;
  height: 100%;
}

.logo-container {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  height: 100%;
  flex: 0 0 auto; /* Don't grow or shrink */
}

.logo {
  height: 40px;
  width: 40px;
  object-fit: contain;
}

.nav-col {
  min-width: 0; /* Allow flex item to shrink below content size */
  flex: 1 1 auto; /* Allow this to take remaining space */
}

.nav-container {
  padding: 0 16px;
  height: 100%;
  display: flex;
  align-items: center;
  min-width: 0; /* Important for truncation */
}

.main-nav {
  flex: 1;
  height: 100%;
  border-bottom: none;
  background: transparent;
  min-width: 0; /* Important for truncation */
}

.main-nav :deep(.ant-menu-item),
.main-nav :deep(.ant-menu-submenu) {
  padding: 0 16px;
  height: 64px;
  line-height: 64px;
  margin: 0 4px;
  border-radius: 6px;
  transition: all 0.3s;
  max-width: 120px; /* Limit menu item width to prevent overflow */
}

.main-nav :deep(.ant-menu-item:hover),
.main-nav :deep(.ant-menu-submenu:hover) {
  background-color: rgba(255, 255, 255, 0.3);
}

.main-nav :deep(.ant-menu-item-selected) {
  background-color: rgba(255, 255, 255, 0.5);
  font-weight: 500;
}

.user-col {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 16px;
  flex: 0 0 auto; /* Don't grow or shrink */
}

.user-login-status {
  height: 100%;
  display: flex;
  align-items: center;
}

.user-info-container {
  display: flex;
  align-items: center;
}

.user-profile-btn {
  padding: 6px 12px !important;
  border-radius: 20px;
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
  height: auto;
  border: 1px solid transparent;
}

.user-profile-btn:hover {
  background-color: rgba(0, 0, 0, 0.06);
  border-color: rgba(0, 0, 0, 0.1);
}

.user-avatar {
  margin-right: 8px;
}

.user-name-display {
  margin-right: 6px;
  font-weight: 500;
  color: #333;
}

.dropdown-header {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.dropdown-header .user-details {
  margin-left: 12px;
  display: flex;
  flex-direction: column;
}

.user-display-name {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.user-email {
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}

.user-dropdown-menu {
  min-width: 240px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.dropdown-background-selector {
  padding: 8px;
}

.guest-actions {
  padding: 0 16px;
}

.login-btn {
  border-radius: 20px;
  font-weight: 500;
}

/* 确保下拉菜单中的背景选择器样式正确 */
.background-selector-wrapper {
  padding: 0;
}

:deep(.ant-dropdown-menu-submenu-popup) {
  padding: 0;
}

:deep(.ant-dropdown-menu-submenu-popup .ant-dropdown-menu) {
  padding: 0;
  box-shadow: none;
  border: none;
}

:deep(.ant-dropdown-menu-submenu-popup .background-selector) {
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .brand-text {
    display: none;
  }

  .nav-container {
    padding: 0 8px;
  }

  .main-nav :deep(.ant-menu-item),
  .main-nav :deep(.ant-menu-submenu) {
    padding: 0 8px;
    margin: 0 2px;
    max-width: 80px;
  }

  .user-col {
    padding-right: 8px;
  }
}

@media (max-width: 480px) {
  .main-nav :deep(.ant-menu-item) span,
  .main-nav :deep(.ant-menu-submenu-title) span {
    display: none;
  }

  .main-nav :deep(.ant-menu-item)::after,
  .main-nav :deep(.ant-menu-submenu)::after {
    display: none;
  }
}
</style>
