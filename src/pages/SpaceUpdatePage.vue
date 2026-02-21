<template>
  <div id="spaceUpdatePage">
    <h2 style="margin-bottom: 16px">修改空间</h2>
    <!-- 空间信息表单 -->
    <a-form name="spaceForm" layout="vertical" :model="spaceForm" @finish="handleSubmit">
      <a-form-item
        name="spaceName"
        label="空间名称"
        :rules="[{ required: true, message: '请输入空间名称' }]"
      >
        <a-input v-model:value="spaceForm.spaceName" placeholder="请输入空间名称" allow-clear />
      </a-form-item>
      <a-form-item
        name="spaceLevel"
        label="空间级别"
        :rules="[{ required: true, message: '请选择空间级别' }]"
      >
        <a-select
          v-model:value="spaceForm.spaceLevel"
          style="min-width: 180px"
          placeholder="请选择空间级别"
          :options="SPACE_LEVEL_OPTIONS"
          allow-clear
        />
      </a-form-item>
      <a-form-item
        name="maxSize"
        label="最大容量(字节)"
        :rules="[{ required: true, message: '请输入最大容量' }]"
      >
        <a-input-number
          v-model:value="spaceForm.maxSize"
          placeholder="请输入最大容量"
          :min="0"
          style="width: 100%"
          :formatter="(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
          :parser="(value) => value.replace(/\$\s?|(,*)/g, '')"
        />
        <div style="margin-top: 4px; color: #666; font-size: 12px">
          当前设置: {{ formatSize(spaceForm.maxSize || 0) }}
        </div>
      </a-form-item>
      <a-form-item
        name="maxCount"
        label="最大图片数量"
        :rules="[{ required: true, message: '请输入最大图片数量' }]"
      >
        <a-input-number
          v-model:value="spaceForm.maxCount"
          placeholder="请输入最大图片数量"
          :min="0"
          style="width: 100%"
        />
      </a-form-item>
      <a-form-item>
        <a-space>
          <a-button type="primary" html-type="submit" :loading="loading"> 更新空间 </a-button>
          <a-button @click="handleCancel"> 取消 </a-button>
        </a-space>
      </a-form-item>
    </a-form>

    <!-- 当前空间信息展示 -->
    <a-card title="当前空间信息" v-if="space">
      <a-descriptions :column="2" bordered>
        <a-descriptions-item label="空间ID">{{ space.id }}</a-descriptions-item>
        <a-descriptions-item label="空间名称">{{ space.spaceName }}</a-descriptions-item>
        <a-descriptions-item label="空间级别">{{
          SPACE_LEVEL_MAP[space.spaceLevel || 0]
        }}</a-descriptions-item>
        <a-descriptions-item label="当前使用">
          {{ formatSize(space.totalSize || 0) }} / {{ formatSize(space.maxSize || 0) }}
        </a-descriptions-item>
        <a-descriptions-item label="图片数量">
          {{ space.totalCount || 0 }} / {{ space.maxCount || 0 }}
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">
          {{ space.createTime ? dayjs(space.createTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </a-descriptions-item>
      </a-descriptions>
    </a-card>

    <!-- 空间级别介绍 -->
    <a-card title="空间级别介绍" style="margin-top: 16px">
      <a-typography-paragraph> * 可以根据需要调整空间的容量和图片数量限制 </a-typography-paragraph>
      <a-typography-paragraph v-for="spaceLevel in spaceLevelList" :key="spaceLevel.value">
        {{ spaceLevel.text }}：大小 {{ formatSize(spaceLevel.maxSize) }}，数量
        {{ spaceLevel.maxCount }}
      </a-typography-paragraph>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import { SPACE_LEVEL_OPTIONS, SPACE_LEVEL_MAP } from '@/constants/space.ts'
import { formatSize } from '@/utils'
import { listSpaceLevel, searchTeam, updateSpace } from '@/api/spaceController.ts'
import dayjs from 'dayjs'

const space = ref<API.SpaceVO>()
const spaceForm = reactive({
  spaceName: '',
  spaceLevel: 1,
  maxSize: 0,
  maxCount: 0,
})
const loading = ref(false)

const route = useRoute()
const router = useRouter()

const spaceLevelList = ref<API.SpaceLevel[]>([])

// 获取空间级别
const fetchSpaceLevelList = async () => {
  const res = await listSpaceLevel()
  if (res.data.code === 0 && res.data.data) {
    spaceLevelList.value = res.data.data
  } else {
    message.error('获取空间级别失败，' + res.data.message)
  }
}

// 获取空间详情
const fetchSpaceDetail = async () => {
  const spaceId = route.query?.id
  if (!spaceId) {
    message.error('缺少空间ID参数')
    router.push('/admin/space_manage')
    return
  }

  try {
    // 确保 spaceId 是正确的格式
    const id = typeof spaceId === 'string' ? BigInt(spaceId) : BigInt(String(spaceId))

    const res = await searchTeam({
      id: id,
    })

    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data
      space.value = data
      // 填充表单
      spaceForm.spaceName = data.spaceName ?? ''
      spaceForm.spaceLevel = data.spaceLevel ?? 1
      spaceForm.maxSize = data.maxSize ?? 0
      spaceForm.maxCount = data.maxCount ?? 0
    } else {
      message.error('获取空间信息失败，' + (res.data.message || '未知错误'))
    }
  } catch (error) {
    message.error('获取空间信息失败: ' + (error instanceof Error ? error.message : '未知错误'))
  }
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!space.value?.id) {
    message.error('缺少空间ID')
    return
  }

  loading.value = true
  try {
    const res = await updateSpace({
      id: space.value.id,
      ...spaceForm,
    })

    if (res.data.code === 0) {
      message.success('更新空间成功')
      // 跳转回空间管理页面
      router.push('/admin/spaceManage')
    } else {
      message.error('更新空间失败，' + res.data.message)
    }
  } catch {
    message.error('更新空间失败')
  } finally {
    loading.value = false
  }
}

/**
 * 取消操作
 */
const handleCancel = () => {
  router.push('/admin/space_manage')
}

onMounted(() => {
  fetchSpaceLevelList()
  fetchSpaceDetail()
})
</script>

<style scoped>
#spaceUpdatePage {
  max-width: 720px;
  margin: 0 auto;
}
</style>
