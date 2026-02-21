<template>
  <AuthBackground>
    <div id="userLoginPage">
      <div class="login-card">
        <h2 class="title">智能云图库 - 用户登录</h2>
        <a-form :model="formState" name="basic" autocomplete="off" @finish="handleSubmit">
          <a-form-item name="userAccount" :rules="[{ required: true, message: '请输入账号' }]">
            <a-input
              v-model:value="formState.userAccount"
              placeholder="请输入账号"
              autocomplete="off"
            />
          </a-form-item>
          <a-form-item
            name="userPassword"
            :rules="[
              { required: true, message: '请输入密码' },
              { min: 8, message: '密码长度不能小于 8 位' },
            ]"
          >
            <a-input-password
              v-model:value="formState.userPassword"
              placeholder="请输入密码"
              autocomplete="off"
            />
          </a-form-item>
          <div class="tips">
            <div class="tip-line">
              没有账号？
              <RouterLink to="/user/register">去注册</RouterLink>
            </div>
            <div class="tip-line">
              <RouterLink to="/user/forget-password">忘记密码？</RouterLink>
            </div>
          </div>
          <a-form-item>
            <a-button type="primary" html-type="submit" style="width: 100%"> 登录 </a-button>
          </a-form-item>
        </a-form>
      </div>
    </div>

    <!-- VIP欢迎特效 - 使用 Teleport 避免影响表单 -->
    <Teleport to="body">
      <VipWelcomeEffect
        v-if="showVipWelcome"
        :visible="showVipWelcome"
        :userName="vipUserName"
        @close="handleCloseVipWelcome"
      />
    </Teleport>
  </AuthBackground>
</template>
<script lang="ts" setup>
import { reactive, ref, Teleport, onMounted, onUnmounted } from 'vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { message } from 'ant-design-vue'
import router from '@/router'
import { userLogin } from '@/api/userController.ts'
import VipWelcomeEffect from '@/components/VipWelcomeEffect.vue'
import AuthBackground from '@/components/AuthBackground.vue'
import { isVipUser } from '@/utils/vipUtils'

// 用于接受表单输入的值
const formState = reactive<API.UserLoginRequest>({
  userAccount: '',
  userPassword: '',
})

const loginUserStore = useLoginUserStore()

// VIP特效相关状态
const showVipWelcome = ref(false)
const vipUserName = ref('')

/**
 * 提交表单
 * @param values
 */
const handleSubmit = async (values: unknown) => {
  const res = await userLogin(values)
  // 登录成功，把登录态保存到全局状态中
  if (res.data.code === 0 && res.data.data) {
    await loginUserStore.fetchLoginUser()
    message.success('登录成功')

    // 检查是否为VIP用户，如果是则显示欢迎特效
    if (isVipUser(loginUserStore.loginUser)) {
      // 保存用户名到本地变量，避免响应式依赖
      vipUserName.value = loginUserStore.loginUser.userName || 'VIP用户'
      // 延迟显示特效，确保页面稳定
      setTimeout(() => {
        showVipWelcome.value = true
      }, 100)
    } else {
      // 非VIP用户直接跳转
      router.push({
        path: '/',
        replace: true,
      })
    }
  } else {
    message.error('登录失败，' + res.data.message)
  }
}

/**
 * 关闭VIP欢迎特效
 */
const handleCloseVipWelcome = () => {
  showVipWelcome.value = false
  // 特效关闭后跳转到首页
  setTimeout(() => {
    router.push({
      path: '/',
      replace: true,
    })
  }, 300) // 给动画一点时间
}

// 页面生命周期管理
onMounted(() => {
  // 添加认证页面类名
  document.body.classList.add('auth-page')
})

onUnmounted(() => {
  // 移除认证页面类名
  document.body.classList.remove('auth-page')
})
</script>

<style scoped>
#userLoginPage {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.login-card {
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

.login-card:hover {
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
  font-size: 13px;
  margin-bottom: 20px;
}

.tip-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.tip-line:last-child {
  margin-bottom: 0;
  justify-content: flex-end;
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

/* 响应式设计 */
@media (max-width: 480px) {
  .login-card {
    padding: 24px 20px;
    margin: 16px;
    border-radius: 12px;
  }

  .title {
    font-size: 20px;
    margin-bottom: 20px;
  }

  #userLoginPage {
    max-width: 100%;
  }
}
</style>
