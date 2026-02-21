<template>
  <div id="userProfilePage" :class="{ 'vip-user': isVip }">
    <div class="page-header">
      <div class="header-content">
        <div class="header-icon">
          <SettingOutlined />
        </div>
        <div class="header-text">
          <h1 class="page-title">我的信息</h1>
          <p class="page-subtitle">管理您的个人资料和账户设置</p>
        </div>
      </div>
    </div>

    <div class="form-container">
      <a-form
        name="userProfileForm"
        layout="vertical"
        :model="userForm"
        @finish="handleSubmit"
        class="profile-form"
      >
        <div class="form-section">
          <h3 class="section-title">基本信息</h3>

          <a-form-item name="id" label="用户ID" class="form-item">
            <a-input-group compact class="user-id-group">
              <a-input
                :value="userForm.id"
                placeholder="用户ID"
                disabled
                class="disabled-input user-id-input"
              />
              <a-button
                type="primary"
                @click="copyUserId"
                class="copy-btn"
                :title="'复制用户ID: ' + userForm.id"
              >
                <template #icon>
                  <CopyOutlined />
                </template>
                复制
              </a-button>
            </a-input-group>
          </a-form-item>

          <a-form-item name="userAccount" label="用户账号" class="form-item">
            <a-input
              v-model:value="userForm.userAccount"
              placeholder="请输入用户账号"
              disabled
              class="disabled-input"
            />
          </a-form-item>

          <a-form-item name="userName" label="用户昵称" class="form-item">
            <a-input
              v-model:value="userForm.userName"
              placeholder="请输入用户昵称"
              allow-clear
              class="input-field"
            />
          </a-form-item>

          <a-form-item name="userRole" label="用户角色" class="form-item">
            <a-input
              :value="getUserRoleText(userForm.userRole)"
              placeholder="用户角色"
              disabled
              class="disabled-input role-badge"
            />
          </a-form-item>

          <!-- VIP状态信息 -->
          <a-form-item name="vipStatus" label="会员状态" class="form-item vip-status-item">
            <div class="vip-status-container">
              <div class="vip-status-main">
                <div class="vip-status-badge" :class="{ 'is-vip': isVip }">
                  <CrownOutlined v-if="isVip" class="vip-icon" />
                  <span class="vip-text">{{ getVipStatusText(loginUserStore.loginUser) }}</span>
                </div>
                <div v-if="isVip && vipInfo" class="vip-details">
                  <div class="vip-level" v-if="vipInfo.vipLevel">VIP{{ vipInfo.vipLevel }}</div>
                  <div class="vip-remaining">
                    {{ getVipRemainingText() }}
                  </div>
                  <div class="vip-expire-time" v-if="vipInfo.expireTime">
                    到期时间：{{ dayjs(vipInfo.expireTime).format('YYYY-MM-DD HH:mm') }}
                  </div>
                </div>
              </div>
            </div>
          </a-form-item>
        </div>

        <div class="form-section">
          <h3 class="section-title">个人资料</h3>

          <a-form-item name="userAvatar" label="用户头像" class="form-item avatar-item">
            <a-input
              v-model:value="userForm.userAvatar"
              placeholder="请输入头像URL"
              allow-clear
              class="input-field"
            />
            <div v-if="userForm.userAvatar" class="avatar-preview">
              <div class="avatar-wrapper">
                <a-avatar :size="80" :src="userForm.userAvatar" class="preview-avatar" />
                <div class="avatar-label">头像预览</div>
              </div>
            </div>
          </a-form-item>

          <a-form-item name="userProfile" label="个人简介" class="form-item">
            <a-textarea
              v-model:value="userForm.userProfile"
              placeholder="请输入个人简介，让大家更好地了解您..."
              :auto-size="{ minRows: 4, maxRows: 8 }"
              allow-clear
              class="textarea-field"
            />
          </a-form-item>
        </div>

        <div class="form-actions">
          <a-button type="primary" html-type="submit" :loading="submitting" class="primary-btn">
            <template #icon>
              <SaveOutlined />
            </template>
            保存修改
          </a-button>
          <a-button @click="resetForm" class="secondary-btn">
            <template #icon>
              <ReloadOutlined />
            </template>
            重置
          </a-button>
          <a-button @click="goBack" class="tertiary-btn">
            <template #icon>
              <ArrowLeftOutlined />
            </template>
            返回
          </a-button>
        </div>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { userUpdate } from '@/api/userController.ts'
import { getVipInfo } from '@/api/vipController.ts'
import { isVipUser, getVipStatusText, formatVipRemainingTime } from '@/utils/vipUtils.ts'
import {
  SettingOutlined,
  SaveOutlined,
  ReloadOutlined,
  ArrowLeftOutlined,
  CopyOutlined,
  CrownOutlined,
} from '@ant-design/icons-vue'
import { copyToClipboard } from '@/utils/clipboard'
import dayjs from 'dayjs'

const router = useRouter()
const loginUserStore = useLoginUserStore()
const submitting = ref(false)

// VIP信息
const vipInfo = ref<API.VipInfoVO | null>(null)
const isVip = computed(() => isVipUser(loginUserStore.loginUser))

// 获取VIP剩余天数文本
const getVipRemainingText = () => {
  return formatVipRemainingTime(vipInfo.value)
}

// 用户表单数据
const userForm = reactive<API.UserVo>({
  id: undefined,
  userAccount: '',
  userName: '',
  userAvatar: '',
  userProfile: '',
  userRole: '',
})

/**
 * 初始化表单数据
 */
const initForm = () => {
  const loginUser = loginUserStore.loginUser
  if (loginUser) {
    userForm.id = loginUser.id
    userForm.userAccount = loginUser.userAccount || ''
    userForm.userName = loginUser.userName || ''
    userForm.userAvatar = loginUser.userAvatar || ''
    userForm.userProfile = loginUser.userProfile || ''
    userForm.userRole = loginUser.userRole || ''
  }
}

/**
 * 重置表单
 */
const resetForm = () => {
  initForm()
  message.info('已重置为原始信息')
}

/**
 * 提交表单
 */
const handleSubmit = async (values: API.UserVo) => {
  if (!userForm.id) {
    message.error('用户信息不完整，请重新登录')
    return
  }

  submitting.value = true

  try {
    const submitData: API.UserVo = {
      id: userForm.id,
      userName: values.userName,
      userAvatar: values.userAvatar,
      userProfile: values.userProfile,
    }

    const res = await userUpdate(submitData)

    if (res.data.code === 0) {
      message.success('个人信息更新成功')

      // 更新本地用户信息
      if (res.data.data) {
        loginUserStore.setLoginUser(res.data.data)
      }

      // 跳转回首页或上一页
      router.back()
    } else {
      message.error('更新失败：' + (res.data.message || '未知错误'))
    }
  } catch (error: unknown) {
    const err = error as { message?: string }
    message.error('更新失败：' + (err?.message || '网络错误'))
  } finally {
    submitting.value = false
  }
}

/**
 * 返回上一页
 */
const goBack = () => {
  router.back()
}

/**
 * 复制用户ID到剪贴板
 */
const copyUserId = async () => {
  if (!userForm.id) {
    message.error('用户ID不存在')
    return
  }

  try {
    const success = await copyToClipboard(userForm.id.toString())
    if (success) {
      message.success('用户ID已复制到剪贴板')
    } else {
      message.error('复制失败，请手动复制')
    }
  } catch {
    message.error('复制失败，请手动复制')
  }
}

/**
 * 获取用户角色的中文显示文本
 */
const getUserRoleText = (userRole?: string) => {
  switch (userRole) {
    case 'admin':
      return '管理员'
    case 'user':
      return '普通用户'
    default:
      return userRole || '未知角色'
  }
}

/**
 * 获取VIP信息
 */
const fetchVipInfo = async () => {
  try {
    const res = await getVipInfo()
    if (res.data.code === 0 && res.data.data) {
      vipInfo.value = res.data.data
    }
  } catch {
    // 静默处理 VIP 信息获取失败
  }
}

/**
 * 页面加载时初始化
 */
onMounted(async () => {
  // 确保获取到最新的用户信息
  await loginUserStore.fetchLoginUser()
  initForm()

  // 如果是VIP用户，获取VIP详细信息
  if (isVip.value) {
    await fetchVipInfo()
  }
})
</script>

<style scoped>
#userProfilePage {
  min-height: calc(100vh - 64px); /* 减去导航栏高度 */
  padding: 0;
  padding-bottom: 80px; /* 为页脚留出空间 */
  position: relative;
  overflow: hidden;
  background: inherit; /* 继承全局背景 */
}

/* 页面头部样式 */
.page-header {
  background: linear-gradient(135deg, #1b3c53 0%, #234c6a 100%);
  padding: 40px 0 60px 0;
  color: white;
  position: relative;
  overflow: hidden;
  z-index: 2;
}

/* VIP用户的头部样式 */
#userProfilePage.vip-user .page-header {
  background: linear-gradient(
    135deg,
    rgba(27, 60, 83, 0.95) 0%,
    rgba(35, 76, 106, 0.95) 50%,
    rgba(69, 104, 130, 0.95) 100%
  );
  backdrop-filter: blur(10px);
  border-bottom: 2px solid rgba(227, 227, 227, 0.3);
}

.page-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="75" cy="75" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="50" cy="10" r="0.5" fill="rgba(255,255,255,0.1)"/><circle cx="10" cy="60" r="0.5" fill="rgba(255,255,255,0.1)"/><circle cx="90" cy="40" r="0.5" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
  opacity: 0.3;
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  position: relative;
  z-index: 1;
}

.header-icon {
  font-size: 48px;
  margin-right: 24px;
  opacity: 0.9;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.header-text {
  flex: 1;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 8px 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 16px;
  margin: 0;
  opacity: 0.9;
  font-weight: 300;
}

/* 表单容器样式 */
.form-container {
  max-width: 800px;
  margin: -40px auto 0;
  padding: 0 24px 60px; /* 增加底部间距 */
  position: relative;
  z-index: 2;
}

/* VIP用户的表单容器 */
#userProfilePage.vip-user .form-container {
  z-index: 3;
}

.profile-form {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  backdrop-filter: blur(10px);
  position: relative;
}

/* 适配不同全局背景的表单样式 */
body.bg-forest-green #userProfilePage .profile-form {
  background: rgba(255, 255, 255, 0.85); /* 更浅的半透明白色背景，确保文字可读 */
  backdrop-filter: blur(15px);
  box-shadow: 0 20px 40px rgba(0, 200, 150, 0.15);
}

body.bg-natural-style #userProfilePage .profile-form {
  background: rgba(255, 255, 255, 0.75); /* 浅色半透明背景 */
  backdrop-filter: blur(10px);
}

/* 为白色背景提供合适的对比度 */
body.bg-white #userProfilePage .profile-form {
  background: rgba(245, 245, 245, 0.95); /* 浅灰色背景以区分于白色全局背景 */
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
}

/* VIP用户的表单背景 - 使用新配色 */
#userProfilePage.vip-user .profile-form {
  background: linear-gradient(
    135deg,
    rgba(27, 60, 83, 0.95) 0%,
    rgba(35, 76, 106, 0.95) 50%,
    rgba(69, 104, 130, 0.95) 100%
  );
  border: 2px solid rgba(227, 227, 227, 0.4);
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.3),
    0 0 30px rgba(227, 227, 227, 0.15);
  backdrop-filter: blur(15px);
}

/* VIP表单的星光效果 - 使用新配色 */
#userProfilePage.vip-user .profile-form::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: radial-gradient(1px 1px at 30px 40px, rgba(227, 227, 227, 0.7), transparent),
    radial-gradient(1px 1px at 80px 20px, rgba(255, 255, 255, 0.5), transparent),
    radial-gradient(1px 1px at 150px 60px, rgba(227, 227, 227, 0.5), transparent),
    radial-gradient(1px 1px at 200px 30px, rgba(255, 255, 255, 0.3), transparent),
    radial-gradient(1px 1px at 250px 80px, rgba(227, 227, 227, 0.4), transparent),
    radial-gradient(1px 1px at 320px 50px, rgba(255, 255, 255, 0.4), transparent),
    radial-gradient(1px 1px at 380px 70px, rgba(227, 227, 227, 0.6), transparent),
    radial-gradient(1px 1px at 450px 25px, rgba(255, 255, 255, 0.5), transparent);
  background-repeat: repeat;
  background-size: 500px 100px;
  animation: form-sparkle 25s linear infinite;
  pointer-events: none;
  z-index: 1;
  opacity: 0.6;
}

#userProfilePage.vip-user .profile-form::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: radial-gradient(2px 2px at 60px 80px, rgba(69, 104, 130, 0.4), transparent),
    radial-gradient(1px 1px at 120px 40px, rgba(227, 227, 227, 0.3), transparent),
    radial-gradient(1px 1px at 180px 90px, rgba(35, 76, 106, 0.4), transparent),
    radial-gradient(2px 2px at 280px 60px, rgba(227, 227, 227, 0.3), transparent),
    radial-gradient(1px 1px at 350px 20px, rgba(69, 104, 130, 0.5), transparent);
  background-repeat: repeat;
  background-size: 400px 120px;
  animation: form-sparkle 20s linear infinite reverse;
  pointer-events: none;
  z-index: 1;
  opacity: 0.4;
}

@keyframes form-sparkle {
  0% {
    transform: translateX(0px) translateY(0px);
  }
  25% {
    transform: translateX(-5px) translateY(5px);
  }
  50% {
    transform: translateX(-10px) translateY(0px);
  }
  75% {
    transform: translateX(-5px) translateY(-5px);
  }
  100% {
    transform: translateX(0px) translateY(0px);
  }
}

/* 表单分区样式 */
.form-section {
  padding: 32px;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
  z-index: 2;
}

/* 适配不同全局背景的表单分区样式 */
body.bg-forest-green #userProfilePage .form-section {
  border-bottom: 1px solid rgba(0, 200, 150, 0.3);
  background: rgba(255, 255, 255, 0.1); /* 轻微白色背景增加层次感 */
}

body.bg-natural-style #userProfilePage .form-section {
  border-bottom: 1px solid rgba(157, 193, 131, 0.3);
  background: rgba(255, 255, 255, 0.1);
}

/* 为白色背景提供合适的对比度 */
body.bg-white #userProfilePage .form-section {
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.6);
}

/* 白色背景的标题样式 */
body.bg-white #userProfilePage .section-title {
  color: #262626;
  border-bottom: 2px solid #667eea;
}

body.bg-white #userProfilePage .section-title::after {
  background: linear-gradient(90deg, #667eea, #764ba2);
}

/* 白色背景的表单标签样式 */
body.bg-white #userProfilePage .form-item :deep(.ant-form-item-label > label) {
  color: #262626;
}

/* 白色背景的输入框样式 */
body.bg-white #userProfilePage .input-field,
body.bg-white #userProfilePage .textarea-field {
  background: rgba(255, 255, 255, 0.95);
  border-color: rgba(0, 0, 0, 0.15);
  color: #262626;
}

body.bg-white #userProfilePage .input-field:focus,
body.bg-white #userProfilePage .textarea-field:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15);
}

/* 白色背景的禁用输入框样式 */
body.bg-white #userProfilePage .disabled-input {
  background: rgba(0, 0, 0, 0.04) !important;
  border-color: rgba(0, 0, 0, 0.1) !important;
  color: rgba(0, 0, 0, 0.45) !important;
}

/* 白色背景的头像预览样式 */
body.bg-white #userProfilePage .avatar-preview {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(0, 0, 0, 0.15);
}

body.bg-white #userProfilePage .preview-avatar {
  border: 4px solid #ffffff;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

body.bg-white #userProfilePage .avatar-label {
  color: #595959;
}

/* 白色背景的VIP状态容器样式 */
body.bg-white #userProfilePage .vip-status-container {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(0, 0, 0, 0.1);
}

body.bg-white #userProfilePage .vip-status-badge {
  background: rgba(0, 0, 0, 0.04);
  color: #595959;
}

/* 白色背景的复制按钮样式 */
body.bg-white #userProfilePage .copy-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 2px solid transparent;
  color: #ffffff;
}

body.bg-white #userProfilePage .copy-btn:hover {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
}

.form-section:last-child {
  border-bottom: none;
}

/* VIP用户的表单分区样式 */
#userProfilePage.vip-user .form-section {
  border-bottom: 1px solid rgba(255, 215, 0, 0.2);
  background: transparent; /* VIP用户也跟随全局背景 */
}

/* 为表单容器添加轻微的半透明背景以提高对比度 */
.profile-form {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  backdrop-filter: blur(10px);
  position: relative;
}

#userProfilePage.vip-user .form-section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 24px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #667eea;
  display: inline-block;
  position: relative;
}

/* 适配不同全局背景的标题样式 */
body.bg-forest-green #userProfilePage .section-title {
  color: #1a5c4c; /* 深绿色文字，确保在浅背景上可读 */
  border-bottom: 2px solid #00a085;
}

body.bg-natural-style #userProfilePage .section-title {
  color: #4a5c3a; /* 深橄榄色文字 */
  border-bottom: 2px solid #8db600;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 50%;
  height: 2px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

/* 适配不同全局背景的标题装饰样式 */
body.bg-forest-green #userProfilePage .section-title::after {
  background: linear-gradient(90deg, #00c896, #00a085);
}

body.bg-natural-style #userProfilePage .section-title::after {
  background: linear-gradient(90deg, #9dc183, #8db600);
}

/* VIP用户的标题样式 */
#userProfilePage.vip-user .section-title {
  color: #ffffff;
  border-bottom: 2px solid #ffd700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

#userProfilePage.vip-user .section-title::after {
  background: linear-gradient(90deg, #ffd700, #ffed4e);
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

/* 表单项样式 */
.form-item {
  margin-bottom: 24px;
}

.form-item :deep(.ant-form-item-label) {
  padding-bottom: 8px;
}

.form-item :deep(.ant-form-item-label > label) {
  font-weight: 600;
  color: #262626;
  font-size: 14px;
}

/* 适配不同全局背景的表单标签样式 */
body.bg-forest-green #userProfilePage .form-item :deep(.ant-form-item-label > label) {
  color: #2d5c4a; /* 深绿色标签文字 */
}

body.bg-natural-style #userProfilePage .form-item :deep(.ant-form-item-label > label) {
  color: #4a5c3a; /* 深橄榄色标签文字 */
}

.form-item :deep(.ant-form-item-label > label::after) {
  display: none;
}

/* 输入框样式 */
.input-field,
.textarea-field {
  border-radius: 8px;
  border: 2px solid #e8e8e8;
  transition: all 0.3s ease;
  font-size: 14px;
  position: relative;
  z-index: 3;
  background: #fff;
}

/* 适配不同全局背景的输入框样式 */
body.bg-forest-green #userProfilePage .input-field,
body.bg-forest-green #userProfilePage .textarea-field {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(0, 200, 150, 0.4);
  color: #2d3436; /* 深色文字确保可读 */
}

body.bg-natural-style #userProfilePage .input-field,
body.bg-natural-style #userProfilePage .textarea-field {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(157, 193, 131, 0.5);
  color: #4a5c3a;
}

.input-field:hover,
.textarea-field:hover {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
}

.input-field:focus,
.textarea-field:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15);
}

/* 适配不同全局背景的输入框焦点样式 */
body.bg-forest-green #userProfilePage .input-field:focus,
body.bg-forest-green #userProfilePage .textarea-field:focus {
  border-color: #00c896;
  box-shadow: 0 0 0 4px rgba(0, 200, 150, 0.25);
}

body.bg-natural-style #userProfilePage .input-field:focus,
body.bg-natural-style #userProfilePage .textarea-field:focus {
  border-color: #9dc183;
  box-shadow: 0 0 0 4px rgba(157, 193, 131, 0.25);
}

/* VIP用户的输入框样式 */
#userProfilePage.vip-user .input-field,
#userProfilePage.vip-user .textarea-field {
  background: rgba(255, 255, 255, 0.95);
  border: 2px solid rgba(255, 215, 0, 0.3);
  backdrop-filter: blur(5px);
}

#userProfilePage.vip-user .input-field:hover,
#userProfilePage.vip-user .textarea-field:hover {
  border-color: #ffd700;
  box-shadow: 0 0 0 2px rgba(255, 215, 0, 0.2);
  background: rgba(255, 255, 255, 0.98);
}

#userProfilePage.vip-user .input-field:focus,
#userProfilePage.vip-user .textarea-field:focus {
  border-color: #ffd700;
  box-shadow: 0 0 0 4px rgba(255, 215, 0, 0.25);
  background: rgba(255, 255, 255, 1);
}

.disabled-input {
  background: #f8f9fa !important;
  border: 2px solid #e9ecef !important;
  color: #6c757d !important;
  border-radius: 8px;
  position: relative;
  z-index: 3;
}

/* 适配不同全局背景的禁用输入框样式 */
body.bg-forest-green #userProfilePage .disabled-input {
  background: rgba(0, 200, 150, 0.08) !important;
  border-color: rgba(0, 200, 150, 0.3) !important;
  color: rgba(45, 84, 74, 0.8) !important;
}

body.bg-natural-style #userProfilePage .disabled-input {
  background: rgba(157, 193, 131, 0.1) !important;
  border-color: rgba(157, 193, 131, 0.3) !important;
  color: rgba(74, 92, 58, 0.8) !important;
}

/* VIP用户的禁用输入框样式 */
#userProfilePage.vip-user .disabled-input {
  background: rgba(255, 255, 255, 0.8) !important;
  border: 2px solid rgba(255, 215, 0, 0.2) !important;
  color: rgba(255, 255, 255, 0.8) !important;
  backdrop-filter: blur(5px);
}

.role-badge {
  font-weight: 600;
  text-align: center;
}

/* 头像预览样式 */
.avatar-item {
  position: relative;
}

.avatar-preview {
  margin-top: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  text-align: center;
  border: 2px dashed #dee2e6;
  position: relative;
  z-index: 3;
}

/* 适配不同全局背景的头像预览样式 */
body.bg-forest-green #userProfilePage .avatar-preview {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(0, 200, 150, 0.4);
}

body.bg-natural-style #userProfilePage .avatar-preview {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(157, 193, 131, 0.5);
}

/* VIP用户的头像预览样式 */
#userProfilePage.vip-user .avatar-preview {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 215, 0, 0.05) 100%);
  border: 2px dashed rgba(255, 215, 0, 0.4);
  backdrop-filter: blur(5px);
}

.avatar-wrapper {
  display: inline-block;
}

.preview-avatar {
  border: 4px solid #fff;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

/* 适配不同全局背景的头像边框样式 */
body.bg-forest-green #userProfilePage .preview-avatar {
  border: 4px solid rgba(0, 200, 150, 0.6);
  box-shadow: 0 8px 16px rgba(0, 200, 150, 0.2);
}

body.bg-natural-style #userProfilePage .preview-avatar {
  border: 4px solid rgba(157, 193, 131, 0.6);
  box-shadow: 0 8px 16px rgba(157, 193, 131, 0.2);
}

.avatar-label {
  margin-top: 12px;
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

/* 适配不同全局背景的头像标签样式 */
body.bg-forest-green #userProfilePage .avatar-label {
  color: #2d5c4a;
}

body.bg-natural-style #userProfilePage .avatar-label {
  color: #4a5c3a;
}

/* VIP用户的头像标签样式 */
#userProfilePage.vip-user .avatar-label {
  color: rgba(255, 255, 255, 0.8);
  text-shadow: 0 0 5px rgba(255, 215, 0, 0.3);
}

/* 按钮区域样式 */
.form-actions {
  padding: 32px;
  background: rgba(255, 255, 255, 0.08); /* 轻微透明度以跟随全局背景但仍保持对比度 */
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
  position: relative;
  z-index: 2;
}

/* 适配不同全局背景的按钮区域样式 */
body.bg-forest-green #userProfilePage .form-actions {
  background: rgba(255, 255, 255, 0.5);
  border-top: 1px solid rgba(0, 200, 150, 0.2);
}

body.bg-natural-style #userProfilePage .form-actions {
  background: rgba(255, 255, 255, 0.5);
  border-top: 1px solid rgba(157, 193, 131, 0.3);
}

/* 为白色背景提供合适的对比度 */
body.bg-white #userProfilePage .form-actions {
  background: rgba(255, 255, 255, 0.5);
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

/* 白色背景的主要按钮样式 */
body.bg-white #userProfilePage .primary-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
  color: #ffffff;
}

body.bg-white #userProfilePage .primary-btn:hover {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* 白色背景的次要按钮样式 */
body.bg-white #userProfilePage .secondary-btn {
  background: rgba(0, 0, 0, 0.04);
  border-color: rgba(0, 0, 0, 0.15);
  color: #262626;
}

body.bg-white #userProfilePage .secondary-btn:hover {
  background: rgba(0, 0, 0, 0.08);
  border-color: rgba(0, 0, 0, 0.25);
}

/* 白色背景的第三级按钮样式 */
body.bg-white #userProfilePage .tertiary-btn {
  background: #6c757d;
  border: none;
  color: #ffffff;
}

body.bg-white #userProfilePage .tertiary-btn:hover {
  background: #5a6268;
  box-shadow: 0 4px 12px rgba(108, 117, 125, 0.3);
}

/* VIP用户的按钮区域样式 */
#userProfilePage.vip-user .form-actions {
  background: rgba(255, 215, 0, 0.08); /* 轻微透明的VIP背景 */
  border-top: 1px solid rgba(255, 215, 0, 0.3);
}

.primary-btn {
  background: linear-gradient(135deg, #1b3c53 0%, #234c6a 100%);
  border: none;
  border-radius: 8px;
  height: 44px;
  padding: 0 24px;
  font-weight: 600;
  font-size: 14px;
  box-shadow: 0 4px 12px rgba(27, 60, 83, 0.3);
  transition: all 0.3s ease;
}

/* 适配不同全局背景的主要按钮样式 */
body.bg-forest-green #userProfilePage .primary-btn {
  background: linear-gradient(135deg, #00c896 0%, #00a085 100%);
  border-color: transparent;
  color: #ffffff;
}

body.bg-natural-style #userProfilePage .primary-btn {
  background: linear-gradient(135deg, #9dc183 0%, #8db600 100%);
  border-color: transparent;
  color: #ffffff;
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(27, 60, 83, 0.4);
  background: linear-gradient(135deg, #234c6a 0%, #456882 100%);
}

/* 适配不同全局背景的主要按钮悬停样式 */
body.bg-forest-green #userProfilePage .primary-btn:hover,
body.bg-natural-style #userProfilePage .primary-btn:hover {
  background: linear-gradient(135deg, #e0e0e0 0%, #ffffff 100%);
  color: #000;
  box-shadow: 0 6px 20px rgba(255, 255, 255, 0.4);
}

/* VIP用户的主要按钮样式 */
#userProfilePage.vip-user .primary-btn {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #1a1a2e;
  border: 2px solid #ffd700;
  box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
  font-weight: 700;
  position: relative;
  overflow: hidden;
}

#userProfilePage.vip-user .primary-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
  transition: left 0.5s;
}

#userProfilePage.vip-user .primary-btn:hover::before {
  left: 100%;
}

#userProfilePage.vip-user .primary-btn:hover {
  background: linear-gradient(135deg, #ffed4e 0%, #ffd700 100%);
  box-shadow: 0 6px 25px rgba(255, 215, 0, 0.6);
  transform: translateY(-3px);
  border-color: #ffed4e;
}

.secondary-btn {
  background: #fff;
  border: 2px solid #1b3c53;
  color: #1b3c53;
  border-radius: 8px;
  height: 44px;
  padding: 0 24px;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s ease;
}

/* 适配不同全局背景的次要按钮样式 */
body.bg-forest-green #userProfilePage .secondary-btn {
  background: rgba(0, 200, 150, 0.1);
  border-color: rgba(0, 200, 150, 0.4);
  color: #1a5c4c;
}

body.bg-natural-style #userProfilePage .secondary-btn {
  background: rgba(157, 193, 131, 0.1);
  border-color: rgba(157, 193, 131, 0.5);
  color: #4a5c3a;
}

.secondary-btn:hover {
  background: #1b3c53;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(27, 60, 83, 0.3);
}

/* 适配不同全局背景的次要按钮悬停样式 */
body.bg-forest-green #userProfilePage .secondary-btn:hover,
body.bg-natural-style #userProfilePage .secondary-btn:hover {
  background: rgba(255, 255, 255, 0.4);
  color: #fff;
  border-color: #fff;
  box-shadow: 0 4px 12px rgba(255, 255, 255, 0.3);
}

/* VIP用户的次要按钮样式 */
#userProfilePage.vip-user .secondary-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 215, 0, 0.6);
  color: #ffd700;
  backdrop-filter: blur(10px);
  font-weight: 600;
}

#userProfilePage.vip-user .secondary-btn:hover {
  background: rgba(255, 215, 0, 0.2);
  border-color: #ffd700;
  color: #ffd700;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3);
}

.tertiary-btn {
  background: #6c757d;
  border: none;
  color: #fff;
  border-radius: 8px;
  height: 44px;
  padding: 0 24px;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s ease;
}

/* 适配不同全局背景的第三级按钮样式 */
body.bg-forest-green #userProfilePage .tertiary-btn {
  background: rgba(0, 200, 150, 0.1);
  border: 1px solid rgba(0, 200, 150, 0.4);
  color: #1a5c4c;
}

body.bg-natural-style #userProfilePage .tertiary-btn {
  background: rgba(157, 193, 131, 0.1);
  border: 1px solid rgba(157, 193, 131, 0.5);
  color: #4a5c3a;
}

.tertiary-btn:hover {
  background: #5a6268;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(108, 117, 125, 0.3);
}

/* 适配不同全局背景的第三级按钮悬停样式 */
body.bg-forest-green #userProfilePage .tertiary-btn:hover {
  background: rgba(0, 200, 150, 0.1);
  border-color: rgba(0, 200, 150, 0.5);
}

body.bg-natural-style #userProfilePage .tertiary-btn:hover {
  background: rgba(157, 193, 131, 0.1);
  border-color: rgba(157, 193, 131, 0.6);
}

/* VIP用户的第三级按钮样式 */
#userProfilePage.vip-user .tertiary-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  font-weight: 600;
}

#userProfilePage.vip-user .tertiary-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(255, 255, 255, 0.2);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    padding: 24px 0 40px 0;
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

  .form-container {
    margin-top: -20px;
    padding: 0 16px 80px; /* 移动端增加更多底部间距 */
  }

  .form-section {
    padding: 24px 20px;
  }

  .form-actions {
    padding: 24px 20px;
    flex-direction: column;
  }

  .form-actions button {
    width: 100%;
  }

  /* 移动端VIP状态优化 */
  .vip-status-container {
    padding: 16px;
  }

  .vip-status-badge {
    font-size: 14px;
    padding: 10px 14px;
  }

  .vip-details {
    padding-left: 20px;
  }

  /* 移动端星光背景优化 */
  #userProfilePage.vip-user .profile-form::before {
    background-size: 300px 60px;
  }

  #userProfilePage.vip-user .profile-form::after {
    background-size: 250px 80px;
  }
}

/* 加载动画 */
.primary-btn.ant-btn-loading {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* 适配不同全局背景的加载状态按钮 */
body.bg-forest-green #userProfilePage .primary-btn.ant-btn-loading,
body.bg-natural-style #userProfilePage .primary-btn.ant-btn-loading {
  background: linear-gradient(135deg, #ffffff 0%, #e0e0e0 100%);
  color: #000;
}

/* VIP用户的加载状态按钮 */
#userProfilePage.vip-user .primary-btn.ant-btn-loading {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #1a1a2e;
}

#userProfilePage.vip-user .primary-btn.ant-btn-loading :deep(.ant-btn-loading-icon) {
  color: #1a1a2e;
}

/* VIP按钮的额外动画效果 */
#userProfilePage.vip-user .primary-btn {
  animation: vip-button-glow 3s ease-in-out infinite alternate;
}

@keyframes vip-button-glow {
  0% {
    box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
  }
  100% {
    box-shadow:
      0 4px 20px rgba(255, 215, 0, 0.6),
      0 0 30px rgba(255, 215, 0, 0.3);
  }
}

#userProfilePage.vip-user .primary-btn:hover {
  animation: none;
}

/* VIP按钮点击效果 */
#userProfilePage.vip-user .primary-btn:active {
  transform: translateY(-1px);
  box-shadow: 0 2px 10px rgba(255, 215, 0, 0.5);
}

#userProfilePage.vip-user .secondary-btn:active,
#userProfilePage.vip-user .tertiary-btn:active {
  transform: translateY(-1px);
}

/* 用户ID复制按钮样式 */
.user-id-group {
  display: flex;
  align-items: stretch;
}

.user-id-input {
  flex: 1;
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
}

.copy-btn {
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0 !important;
  background: linear-gradient(135deg, #1b3c53 0%, #234c6a 100%);
  border: 2px solid #1b3c53;
  border-left: none;
  height: auto;
  padding: 0 16px;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 适配不同全局背景的复制按钮样式 */
body.bg-forest-green #userProfilePage .copy-btn {
  background: linear-gradient(135deg, #00c896 0%, #00a085 100%);
  border: 2px solid rgba(0, 200, 150, 0.5);
  color: #ffffff;
}

body.bg-natural-style #userProfilePage .copy-btn {
  background: linear-gradient(135deg, #9dc183 0%, #8db600 100%);
  border: 2px solid rgba(157, 193, 131, 0.5);
  color: #ffffff;
}

.copy-btn:hover {
  background: linear-gradient(135deg, #234c6a 0%, #456882 100%);
  border-color: #234c6a;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(27, 60, 83, 0.3);
}

/* 适配不同全局背景的复制按钮悬停样式 */
body.bg-forest-green #userProfilePage .copy-btn:hover {
  background: linear-gradient(135deg, #00a085 0%, #00c896 100%);
  border-color: rgba(0, 200, 150, 0.7);
  box-shadow: 0 2px 8px rgba(0, 200, 150, 0.4);
}

body.bg-natural-style #userProfilePage .copy-btn:hover {
  background: linear-gradient(135deg, #8db600 0%, #9dc183 100%);
  border-color: rgba(157, 193, 131, 0.7);
  box-shadow: 0 2px 8px rgba(157, 193, 131, 0.4);
}

.copy-btn:active {
  transform: translateY(0);
}

/* VIP用户的复制按钮样式 */
#userProfilePage.vip-user .copy-btn {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  border-color: #ffd700;
  color: #1a1a2e;
  font-weight: 700;
}

#userProfilePage.vip-user .copy-btn:hover {
  background: linear-gradient(135deg, #ffed4e 0%, #ffd700 100%);
  border-color: #ffed4e;
  box-shadow: 0 2px 10px rgba(255, 215, 0, 0.4);
}

.user-id-group :deep(.ant-input-group-compact) {
  display: flex;
}

/* VIP状态样式 */
.vip-status-item {
  margin-bottom: 32px;
}

.vip-status-container {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 20px;
  border: 2px solid #dee2e6;
}

/* 适配不同全局背景的VIP状态容器样式 */
body.bg-forest-green #userProfilePage .vip-status-container {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(0, 200, 150, 0.4);
}

body.bg-natural-style #userProfilePage .vip-status-container {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(157, 193, 131, 0.5);
}

#userProfilePage.vip-user .vip-status-container {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 215, 0, 0.05) 100%);
  border: 2px solid rgba(255, 215, 0, 0.3);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.2);
}

.vip-status-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.vip-status-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  background: #6c757d;
  color: white;
  font-weight: 600;
  font-size: 16px;
  transition: all 0.3s ease;
}

/* 适配不同全局背景的VIP状态徽章样式 */
body.bg-forest-green #userProfilePage .vip-status-badge {
  background: rgba(0, 200, 150, 0.15);
  color: #1a5c4c;
}

body.bg-natural-style #userProfilePage .vip-status-badge {
  background: rgba(157, 193, 131, 0.15);
  color: #4a5c3a;
}

.vip-status-badge.is-vip {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #1a1a2e;
  box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
  animation: vip-glow 2s ease-in-out infinite alternate;
}

@keyframes vip-glow {
  0% {
    box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
  }
  100% {
    box-shadow: 0 6px 25px rgba(255, 215, 0, 0.6);
  }
}

.vip-icon {
  font-size: 18px;
  animation: crown-rotate 3s ease-in-out infinite;
}

@keyframes crown-rotate {
  0%,
  100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-5deg);
  }
  75% {
    transform: rotate(5deg);
  }
}

.vip-text {
  font-size: 16px;
  font-weight: 700;
}

.vip-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-left: 26px;
}

.vip-level {
  font-size: 14px;
  font-weight: 600;
  color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
  padding: 4px 12px;
  border-radius: 20px;
  display: inline-block;
  width: fit-content;
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.vip-remaining {
  font-size: 14px;
  font-weight: 600;
  color: #28a745;
}

.vip-expire-time {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

#userProfilePage.vip-user .vip-expire-time {
  color: rgba(255, 255, 255, 0.8);
}

/* 表单验证样式优化 */
.form-item :deep(.ant-form-item-has-error .ant-input) {
  border-color: #ff4d4f;
  box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.1);
}

/* 适配不同全局背景的错误提示样式 */
body.bg-forest-green #userProfilePage .form-item :deep(.ant-form-item-has-error .ant-input) {
  border-color: #ff4d4f;
  background: rgba(255, 77, 79, 0.08);
}

body.bg-natural-style #userProfilePage .form-item :deep(.ant-form-item-has-error .ant-input) {
  border-color: #ff4d4f;
  background: rgba(255, 77, 79, 0.08);
}

.form-item :deep(.ant-form-item-explain-error) {
  font-size: 12px;
  margin-top: 4px;
}
</style>
