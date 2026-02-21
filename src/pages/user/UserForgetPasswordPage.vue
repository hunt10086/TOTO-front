<template>
  <AuthBackground>
    <div id="userForgetPasswordPage">
      <div class="forget-password-card">
        <h2 class="title">智能云图库 - 找回密码</h2>
        <a-form :model="formState" name="basic" autocomplete="off" @finish="handleSubmit">
          <a-form-item name="userAccount" :rules="[{ required: true, message: '请输入账号' }]">
            <a-input v-model:value="formState.userAccount" placeholder="请输入账号" />
          </a-form-item>
          <a-form-item
            name="email"
            :rules="[
              { required: true, message: '请输入邮箱地址' },
              { type: 'email', message: '请输入正确的邮箱格式' },
            ]"
          >
            <a-input v-model:value="formState.email" placeholder="请输入邮箱地址" />
          </a-form-item>
          <a-form-item name="code" :rules="[{ required: true, message: '请输入验证码' }]">
            <div class="code-input-wrapper">
              <a-input v-model:value="formState.code" placeholder="请输入验证码" />
              <a-button
                type="default"
                :loading="sendingCode"
                :disabled="countdown > 0"
                @click="handleSendCode"
                class="send-code-btn"
              >
                {{ countdown > 0 ? `${countdown}s后重发` : '发送验证码' }}
              </a-button>
            </div>
          </a-form-item>
          <a-form-item
            name="userPassword"
            :rules="[
              { required: true, message: '请输入新密码' },
              { min: 8, message: '密码长度不能小于 8 位' },
            ]"
          >
            <a-input-password v-model:value="formState.userPassword" placeholder="请输入新密码" />
          </a-form-item>
          <a-form-item
            name="checkPassword"
            :rules="[
              { required: true, message: '请输入确认密码' },
              { min: 8, message: '确认密码长度不能小于 8 位' },
            ]"
          >
            <a-input-password
              v-model:value="formState.checkPassword"
              placeholder="请输入确认密码"
            />
          </a-form-item>
          <div class="tips">
            想起密码了？
            <RouterLink to="/user/login">去登录</RouterLink>
          </div>
          <a-form-item>
            <a-button type="primary" html-type="submit" style="width: 100%">重置密码</a-button>
          </a-form-item>
        </a-form>
      </div>
    </div>
  </AuthBackground>
</template>
<script lang="ts" setup>
import { reactive, onMounted, onUnmounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import router from '@/router'
import { forgetPassword, sendCodePa } from '@/api/userController.ts'
import AuthBackground from '@/components/AuthBackground.vue'

// 用于接受表单输入的值
const formState = reactive<API.UserRegisterRequest>({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
  email: '',
  code: '',
})

// 验证码相关状态
const sendingCode = ref(false)
const countdown = ref(0)
const countdownTimer = ref<NodeJS.Timeout | null>(null)

/**
 * 发送验证码
 */
const handleSendCode = async () => {
  if (!formState.email) {
    message.error('请先输入邮箱地址')
    return
  }

  if (!formState.userAccount) {
    message.error('请先输入账号')
    return
  }

  // 简单的邮箱格式验证
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(formState.email)) {
    message.error('请输入正确的邮箱格式')
    return
  }

  try {
    sendingCode.value = true
    const res = await sendCodePa({ email: formState.email })

    if (res.data.code === 0) {
      message.success('验证码发送成功，请查收邮件')
      // 开始倒计时
      startCountdown()
    } else {
      message.error('验证码发送失败：' + res.data.message)
    }
  } catch (error) {
    message.error('验证码发送失败，请稍后重试')
  } finally {
    sendingCode.value = false
  }
}

/**
 * 开始倒计时
 */
const startCountdown = () => {
  countdown.value = 60
  countdownTimer.value = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownTimer.value!)
      countdownTimer.value = null
    }
  }, 1000)
}

/**
 * 提交表单
 * @param values
 */
const handleSubmit = async (values: any) => {
  // 校验两次输入的密码是否一致
  if (values.userPassword !== values.checkPassword) {
    message.error('两次输入的密码不一致')
    return
  }

  // 校验必填字段
  if (!values.userAccount || !values.email || !values.code || !values.userPassword) {
    message.error('请填写完整信息')
    return
  }

  const res = await forgetPassword(values)
  // 密码重置成功，跳转到登录页面
  if (res.data.code === 0 && res.data.data) {
    message.success('密码重置成功，请使用新密码登录')
    router.push({
      path: '/user/login',
      replace: true,
    })
  } else {
    message.error('密码重置失败，' + res.data.message)
  }
}

// 页面生命周期管理
onMounted(() => {
  // 添加认证页面类名
  document.body.classList.add('auth-page')
})

onUnmounted(() => {
  // 移除认证页面类名
  document.body.classList.remove('auth-page')
  // 清理倒计时定时器
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
  }
})
</script>

<style scoped>
#userForgetPasswordPage {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.forget-password-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 32px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.1),
    0 0 0 1px rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.forget-password-card:hover {
  transform: translateY(-2px);
  box-shadow:
    0 12px 40px rgba(0, 0, 0, 0.15),
    0 0 0 1px rgba(255, 255, 255, 0.3);
}

.title {
  text-align: center;
  margin-bottom: 24px;
  color: #1b3c53;
  font-weight: 600;
  font-size: 24px;
}

.desc {
  text-align: center;
  color: #666;
  margin-bottom: 20px;
  font-size: 14px;
}

.tips {
  color: #666;
  text-align: right;
  font-size: 13px;
  margin-bottom: 20px;
}

.tips a {
  color: #234c6a;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.tips a:hover {
  color: #456882;
}

/* 表单样式增强 */
:deep(.ant-input) {
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

:deep(.ant-input:focus) {
  border-color: #234c6a;
  box-shadow: 0 0 0 2px rgba(35, 76, 106, 0.2);
  background: rgba(255, 255, 255, 0.95);
}

:deep(.ant-input-password) {
  border-radius: 8px;
}

:deep(.ant-btn-primary) {
  background: linear-gradient(135deg, #1b3c53 0%, #234c6a 100%);
  border: none;
  border-radius: 8px;
  height: 40px;
  font-weight: 500;
  transition: all 0.3s ease;
}

:deep(.ant-btn-primary:hover) {
  background: linear-gradient(135deg, #234c6a 0%, #456882 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(27, 60, 83, 0.3);
}

:deep(.ant-form-item) {
  margin-bottom: 20px;
}

:deep(.ant-form-item-label) {
  font-weight: 500;
  color: #1a1a2e;
}

/* 验证码输入框样式 */
.code-input-wrapper {
  display: flex;
  gap: 8px;
}

.code-input-wrapper .ant-input {
  flex: 1;
}

.send-code-btn {
  min-width: 100px;
  border-radius: 8px;
  border: 1px solid rgba(35, 76, 106, 0.3);
  color: #234c6a;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.send-code-btn:hover:not(:disabled) {
  border-color: #234c6a;
  color: #456882;
  background: rgba(255, 255, 255, 0.95);
}

.send-code-btn:disabled {
  color: #999;
  border-color: rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.5);
}

/* 响应式设计 */
@media (max-width: 480px) {
  .forget-password-card {
    padding: 24px 20px;
    margin: 16px;
    border-radius: 12px;
  }

  .title {
    font-size: 20px;
    margin-bottom: 20px;
  }

  #userForgetPasswordPage {
    max-width: 100%;
  }
}
</style>
