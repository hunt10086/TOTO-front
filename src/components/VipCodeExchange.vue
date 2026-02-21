<template>
  <div class="vip-code-exchange">
    <a-card title="会员兑换码" :bordered="false">
      <div class="exchange-form">
        <a-form :model="form" :rules="rules" @finish="handleSubmit" layout="vertical">
          <a-form-item label="兑换码" name="code" :help="form.code ? '请输入有效的会员兑换码' : ''">
            <a-input
              v-model:value="form.code"
              placeholder="请输入会员兑换码"
              size="large"
              :maxlength="50"
              allow-clear
            />
          </a-form-item>

          <a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              size="large"
              :loading="loading"
              :disabled="!form.code?.trim()"
              block
            >
              {{ loading ? '兑换中...' : '立即兑换' }}
            </a-button>
          </a-form-item>
        </a-form>
      </div>

      <!-- 兑换说明 -->
      <a-divider />
      <div class="exchange-tips">
        <h4>兑换说明：</h4>
        <ul>
          <li>请输入有效的会员兑换码</li>
          <li>兑换码仅可使用一次，使用后立即失效</li>
          <li>兑换成功后会员时长将自动延长</li>
          <li>如有问题请联系客服</li>
        </ul>
      </div>

      <!-- 获取兑换码联系方式 -->
      <a-divider />
      <div class="contact-info">
        <h4>获取兑换码：</h4>
        <div class="contact-item">
          <MailOutlined class="contact-icon" />
          <span class="contact-text">
            如需获取兑换码，请联系：
            <a href="mailto:trueseestars@qq.com" class="contact-email"> trueseestars@qq.com </a>
          </span>
        </div>
        <div class="contact-note">
          <InfoCircleOutlined class="note-icon" />
          <span>发送邮件时请说明您的用户账号，我们会尽快为您提供兑换码</span>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { MailOutlined, InfoCircleOutlined } from '@ant-design/icons-vue'
import { useCode } from '@/api/vipController'

// 表单数据
const form = reactive({
  code: '',
})

// 表单验证规则
const rules = {
  code: [
    { required: true, message: '请输入兑换码', trigger: 'blur' },
    { min: 1, max: 50, message: '兑换码长度应在1-50个字符之间', trigger: 'blur' },
  ],
}

// 加载状态
const loading = ref(false)

// 定义事件
const emit = defineEmits<{
  success: []
}>()

/**
 * 处理表单提交
 */
const handleSubmit = async () => {
  if (!form.code?.trim()) {
    message.error('请输入兑换码')
    return
  }

  loading.value = true

  try {
    const res = await useCode({ code: form.code.trim() })

    if (res.data.code === 0) {
      message.success('兑换成功！会员权益已生效')
      // 清空表单
      form.code = ''
      // 触发成功事件，通知父组件
      emit('success')
    } else {
      message.error(res.data.message || '兑换失败，请检查兑换码是否正确')
    }
  } catch (error: unknown) {
    message.error(error?.response?.data?.message || '兑换失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

/**
 * 重置表单
 */
const resetForm = () => {
  form.code = ''
}

// 暴露方法给父组件
defineExpose({
  resetForm,
})
</script>

<style scoped>
.vip-code-exchange {
  max-width: 500px;
  margin: 0 auto;
}

.exchange-form {
  padding: 20px 0;
}

.exchange-tips {
  background-color: #f6f8fa;
  padding: 16px;
  border-radius: 6px;
  margin-top: 16px;
}

.exchange-tips h4 {
  margin-bottom: 12px;
  color: #1890ff;
  font-weight: 600;
}

.exchange-tips ul {
  margin: 0;
  padding-left: 20px;
}

.exchange-tips li {
  margin-bottom: 8px;
  color: #666;
  line-height: 1.5;
}

.exchange-tips li:last-child {
  margin-bottom: 0;
}

.contact-info {
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f9ff 100%);
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #91d5ff;
  margin-top: 16px;
}

.contact-info h4 {
  margin-bottom: 12px;
  color: #1890ff;
  font-weight: 600;
}

.contact-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.contact-icon {
  color: #1890ff;
  font-size: 16px;
  margin-right: 8px;
  flex-shrink: 0;
}

.contact-text {
  color: #262626;
  font-size: 14px;
  line-height: 1.5;
}

.contact-email {
  color: #1890ff;
  text-decoration: none;
  font-weight: 500;
  padding: 2px 6px;
  background: rgba(24, 144, 255, 0.1);
  border-radius: 4px;
  transition: all 0.3s ease;
}

.contact-email:hover {
  color: #40a9ff;
  background: rgba(24, 144, 255, 0.15);
  text-decoration: none;
}

.contact-note {
  display: flex;
  align-items: flex-start;
  padding: 8px 12px;
  background: rgba(24, 144, 255, 0.05);
  border-radius: 4px;
  border-left: 3px solid #91d5ff;
}

.note-icon {
  color: #1890ff;
  font-size: 14px;
  margin-right: 8px;
  margin-top: 2px;
  flex-shrink: 0;
}

.contact-note span {
  color: #666;
  font-size: 13px;
  line-height: 1.4;
}

:deep(.ant-card-head-title) {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
}

:deep(.ant-form-item-label > label) {
  font-weight: 500;
}
</style>
