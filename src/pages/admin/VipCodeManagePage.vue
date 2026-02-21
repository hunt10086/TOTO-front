<template>
  <div class="vip-code-manage-page">
    <a-card title="VIP兑换码管理" :bordered="false">
      <div class="button-group">
        <a-space size="large">
          <a-button type="primary" :loading="generateLoading" @click="generateVipCode" size="large">
            <template #icon>
              <PlusOutlined />
            </template>
            生成VIP兑换码
          </a-button>

          <a-button type="default" :loading="getLoading" @click="getVipCode" size="large">
            <template #icon>
              <SearchOutlined />
            </template>
            获取现有兑换码
          </a-button>
        </a-space>
      </div>

      <!-- 兑换码显示区域 -->
      <div v-if="currentCode" class="code-display">
        <a-alert :message="`VIP兑换码: ${currentCode}`" type="success" show-icon :closable="false">
          <template #action>
            <a-button size="small" type="text" @click="copyCode">
              <template #icon>
                <CopyOutlined />
              </template>
              复制
            </a-button>
          </template>
        </a-alert>
      </div>

      <!-- 操作说明 -->
      <div class="instructions">
        <a-typography-title :level="4">操作说明</a-typography-title>
        <a-typography-paragraph>
          <ul>
            <li>
              <strong>生成VIP兑换码：</strong
              >创建一个新的VIP兑换码，用户可以使用此兑换码开通或延长VIP服务
            </li>
            <li><strong>获取现有兑换码：</strong>获取当前系统中可用的VIP兑换码</li>
            <li>兑换码生成后会自动复制到剪贴板，方便分享给用户</li>
          </ul>
        </a-typography-paragraph>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined, SearchOutlined, CopyOutlined } from '@ant-design/icons-vue'
import { generatingCode, getVipCode as getVipCodeApi } from '@/api/vipController'
import { copyToClipboard } from '@/utils/clipboard'

// 响应式数据
const generateLoading = ref(false)
const getLoading = ref(false)
const currentCode = ref<string>('')

/**
 * 生成VIP兑换码
 */
const generateVipCode = async () => {
  generateLoading.value = true
  try {
    const res = await generatingCode()
    if (res.data.code === 0) {
      message.success('VIP兑换码生成成功')
      // 生成成功后自动获取兑换码
      await getVipCode()
    } else {
      message.error('生成VIP兑换码失败：' + (res.data.message || '未知错误'))
    }
  } catch {
    message.error('生成VIP兑换码失败，请稍后重试')
  } finally {
    generateLoading.value = false
  }
}

/**
 * 获取VIP兑换码
 */
const getVipCode = async () => {
  getLoading.value = true
  try {
    const res = await getVipCodeApi()
    if (res.data.code === 0 && res.data.data) {
      currentCode.value = res.data.data
      // 自动复制到剪贴板
      await copyCode()
    } else {
      message.error('获取VIP兑换码失败：' + (res.data.message || '未知错误'))
      currentCode.value = ''
    }
  } catch {
    message.error('获取VIP兑换码失败，请稍后重试')
    currentCode.value = ''
  } finally {
    getLoading.value = false
  }
}

/**
 * 复制兑换码到剪贴板
 */
const copyCode = async () => {
  if (!currentCode.value) {
    message.warning('没有可复制的兑换码')
    return
  }

  try {
    const success = await copyToClipboard(currentCode.value)
    if (success) {
      message.success('兑换码已复制到剪贴板')
    } else {
      message.error('复制失败，请手动复制兑换码')
    }
  } catch {
    message.error('复制失败，请手动复制兑换码')
  }
}
</script>

<style scoped>
.vip-code-manage-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.button-group {
  margin-bottom: 24px;
  text-align: center;
}

.code-display {
  margin: 24px 0;
}

.instructions {
  margin-top: 32px;
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
}

.instructions ul {
  margin: 0;
  padding-left: 20px;
}

.instructions li {
  margin-bottom: 8px;
  line-height: 1.6;
}
</style>
