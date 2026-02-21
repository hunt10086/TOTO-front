<template>
  <div id="addSpacePage">
    <h2 style="margin-bottom: 16px">
      {{ route.query?.id ? '修改' : '创建' }} {{ SPACE_TYPE_MAP[spaceType] }}
    </h2>
    <!-- 空间信息表单 -->
    <a-form name="spaceForm" layout="vertical" :model="spaceForm" @finish="handleSubmit">
      <a-form-item name="spaceName" label="空间名称">
        <a-input v-model:value="spaceForm.spaceName" placeholder="请输入空间" allow-clear />
      </a-form-item>
      <a-form-item name="spaceLevel" label="空间级别">
        <a-select
          v-model:value="spaceForm.spaceLevel"
          style="min-width: 180px"
          placeholder="请选择空间级别"
          :options="SPACE_LEVEL_OPTIONS"
          allow-clear
        />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" html-type="submit" :loading="loading" style="width: 100%">
          提交
        </a-button>
      </a-form-item>
    </a-form>
    <!-- VIP特权提示 -->
    <a-card v-if="isVip" title="VIP特权" style="margin-bottom: 16px;" class="vip-privilege-card">
      <div class="vip-privilege-content">
        <div class="vip-header">
          <CrownOutlined class="vip-crown-icon" />
          <span class="vip-title">恭喜您，VIP用户享有特殊权限！</span>
        </div>
        <div class="vip-benefits">
          <div class="vip-benefit-item">
            <CheckOutlined class="vip-check-icon" />
            <span>可以创建任意等级的空间</span>
          </div>
          <div class="vip-benefit-item">
            <CheckOutlined class="vip-check-icon" />
            <span>不受普通用户空间数量限制</span>
          </div>
          <div class="vip-benefit-item">
            <CheckOutlined class="vip-check-icon" />
            <span>享受更大的存储空间和图片数量</span>
          </div>
        </div>
      </div>
    </a-card>

    <!-- 空间级别介绍 -->
    <a-card title="空间级别介绍">
      <a-typography-paragraph v-if="!isVip" style="color: #1890ff; font-weight: 500;">
        * 每个人只能创建一个私有，一个公共空间
      </a-typography-paragraph>
      <a-typography-paragraph v-if="!isVip" style="color: #ff7875; font-weight: 500;">
        * 目前仅支持开通普通版空间
      </a-typography-paragraph>
      <a-typography-paragraph v-if="isVip" style="color: #52c41a; font-weight: 500;">
        * VIP用户可以创建任意等级空间，不受数量限制
      </a-typography-paragraph>
      <a-typography-paragraph v-for="spaceLevel in spaceLevelList" :key="spaceLevel.value">
        {{ spaceLevel.text }}：大小 {{ formatSize(spaceLevel.maxSize) }}，数量
        {{ spaceLevel.maxCount }}
      </a-typography-paragraph>
    </a-card>

    <!-- 联系我们 -->
    <a-card title="需要更多空间？" style="margin-top: 16px;">
      <div class="contact-section">
        <div class="contact-info">
          <div class="contact-item">
            <MailOutlined class="contact-icon" />
            <span class="contact-text">
              目前仅支持开通普通版，如需升级空间或获得更多配额，请联系：
              <a href="mailto:trueseestars@qq.com" class="contact-email">
                trueseestars@qq.com
              </a>
            </span>
          </div>
          <div class="contact-note">
            <InfoCircleOutlined class="note-icon" />
            <span>发送邮件时请说明您的用户账号和空间需求，我们会尽快为您处理</span>
          </div>
        </div>
        
        <div class="upgrade-benefits">
          <h4>升级空间可享受：</h4>
          <ul>
            <li><CheckOutlined class="benefit-icon" /> 更大的存储空间</li>
            <li><CheckOutlined class="benefit-icon" /> 更多的图片数量限制</li>
            <li><CheckOutlined class="benefit-icon" /> 优先技术支持</li>
            <li><CheckOutlined class="benefit-icon" /> 专属功能特权</li>
          </ul>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import { MailOutlined, InfoCircleOutlined, CheckOutlined, CrownOutlined } from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { isVipUser } from '@/utils/vipUtils'
import {SPACE_LEVEL_OPTIONS, SPACE_TYPE_ENUM, SPACE_TYPE_MAP} from '@/constants/space.ts'
import { formatSize } from '@/utils'
import { createSpace, getPrivateSpace, listSpaceLevel, updateSpace } from '@/api/spaceController.ts'

const space = ref<API.SpaceVO>()
const spaceForm = reactive({
  spaceName: '',
  spaceLevel: 1,
})
const loading = ref(false)

const route = useRoute()
// 空间类别，默认为私有空间
const spaceType = computed(() => {
  if (route.query?.type) {
    return Number(route.query.type)
  } else {
    return SPACE_TYPE_ENUM.PRIVATE
  }
})

const spaceLevelList = ref<API.SpaceLevel[]>([])
const loginUserStore = useLoginUserStore()

// 检查是否为VIP用户
const isVip = computed(() => isVipUser(loginUserStore.loginUser))

// 获取空间级别
const fetchSpaceLevelList = async () => {
  const res = await listSpaceLevel()
  if (res.data.code === 0 && res.data.data) {
    spaceLevelList.value = res.data.data
  } else {
    message.error('获取空间级别失败，' + res.data.message)
  }
}

onMounted(() => {
  fetchSpaceLevelList()
})

const router = useRouter()

/**
 * 提交表单
 * @param values
 */
const handleSubmit = async (values: unknown) => {
  const spaceId = space.value?.id
  loading.value = true
  let res
  if (spaceId) {
    // 更新
    res = await updateSpace({
      id: spaceId,
      ...spaceForm,
    })
  } else {
    // 创建
    res = await createSpace({
      ...spaceForm,
      spaceType: spaceType.value,
    })
  }
  // 操作成功
  if (res.data.code === 0 && res.data.data) {
    message.success('操作成功')
    // 跳转到空间详情页
    router.push({
      path: `/space/${res.data.data}`,
    })
  } else {
    message.error('操作失败，' + res.data.message)
  }
  loading.value = false
}

// 获取老数据
const getOldSpace = async () => {
  // 获取到 id
  const id = route.query?.id
  if (id) {
    const res = await getPrivateSpace({
      id: BigInt(id as string),
    })
    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data
      space.value = data
      // 填充表单
      spaceForm.spaceName = data.spaceName ?? ''
      spaceForm.spaceLevel = data.spaceLevel ?? 0
    }
  }
}

onMounted(() => {
  getOldSpace()
})
</script>

<style scoped>
#addSpacePage {
  max-width: 720px;
  margin: 0 auto;
}

/* VIP特权卡片样式 */
.vip-privilege-card {
  background: linear-gradient(135deg, #fff7e6 0%, #fff2d3 100%);
  border: 2px solid #ffd591;
  box-shadow: 0 4px 12px rgba(255, 193, 7, 0.2);
}

.vip-privilege-card :deep(.ant-card-head) {
  background: linear-gradient(135deg, #ffd700 0%, #ffb347 100%);
  border-bottom: 1px solid #ffd591;
}

.vip-privilege-card :deep(.ant-card-head-title) {
  color: #1a1a2e;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.vip-privilege-card :deep(.ant-card-head-title)::before {
  content: '👑';
  font-size: 18px;
}

.vip-privilege-content {
  padding: 4px 0;
}

.vip-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px 16px;
  background: rgba(255, 215, 0, 0.1);
  border-radius: 8px;
  border-left: 4px solid #ffd700;
}

.vip-crown-icon {
  color: #ffd700;
  font-size: 20px;
  animation: pulse 2s infinite;
}

.vip-title {
  color: #1a1a2e;
  font-weight: 600;
  font-size: 16px;
}

.vip-benefits {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.vip-benefit-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(82, 196, 26, 0.05);
  border-radius: 6px;
  border-left: 3px solid #52c41a;
}

.vip-check-icon {
  color: #52c41a;
  font-size: 14px;
  flex-shrink: 0;
}

.vip-benefit-item span {
  color: #262626;
  font-size: 14px;
  font-weight: 500;
}

.contact-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.contact-info {
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f9ff 100%);
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #91d5ff;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
}

.contact-icon {
  color: #1890ff;
  font-size: 16px;
  margin-right: 8px;
  margin-top: 2px;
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

.upgrade-benefits {
  background: linear-gradient(135deg, #f6ffed 0%, #f0f9ff 100%);
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #b7eb8f;
}

.upgrade-benefits h4 {
  margin: 0 0 12px 0;
  color: #52c41a;
  font-weight: 600;
  font-size: 16px;
}

.upgrade-benefits ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.upgrade-benefits li {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  color: #262626;
  font-size: 14px;
}

.upgrade-benefits li:last-child {
  margin-bottom: 0;
}

.benefit-icon {
  color: #52c41a;
  font-size: 14px;
  margin-right: 8px;
  flex-shrink: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .contact-section {
    gap: 16px;
  }
  
  .contact-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .contact-icon {
    margin-bottom: 4px;
  }
  
  .contact-text {
    margin-left: 0;
  }
}

/* 动画效果 */
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}
</style>
