

<template>
  <div id="vipExchangePage">
    <div class="page-header">
      <h2>会员兑换码</h2>
      <p>使用兑换码开通或延长您的会员权益</p>
    </div>
    
    <VipCodeExchange @success="handleExchangeSuccess" />
  </div>
</template>

<script setup lang="ts">
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import VipCodeExchange from '@/components/VipCodeExchange.vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'

const router = useRouter()
const loginUserStore = useLoginUserStore()

/**
 * 兑换成功后的处理
 */
const handleExchangeSuccess = () => {
  // 刷新用户信息
  loginUserStore.fetchLoginUser()
  
  // 可以选择跳转到其他页面，比如用户信息页面
  setTimeout(() => {
    router.push('/user/profile')
  }, 1500)
}
</script>

<style scoped>
#vipExchangePage {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.page-header {
  text-align: center;
  margin-bottom: 32px;
}

.page-header h2 {
  font-size: 28px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 8px;
}

.page-header p {
  font-size: 16px;
  color: #666;
  margin: 0;
}
</style>
