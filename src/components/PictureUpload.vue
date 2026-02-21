<template>
  <div class="picture-upload">
    <a-upload
      list-type="picture-card"
      :show-upload-list="false"
      :custom-request="handleUpload"
      :before-upload="beforeUpload"
    >
      <img v-if="currentPicture?.url" :src="currentPicture?.url" alt="avatar" />
      <div v-else>
        <loading-outlined v-if="loading"></loading-outlined>
        <plus-outlined v-else></plus-outlined>
        <div class="ant-upload-text">点击或拖拽上传图片</div>
      </div>
    </a-upload>
  </div>
</template>
<script lang="ts" setup>
import { ref, watch } from 'vue'
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons-vue'
import type { UploadProps } from 'ant-design-vue'
import { message } from 'ant-design-vue'
import { uploadPicture } from '@/api/pictureController.ts'
import { bigIntToString } from '@/utils/index.ts'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'

interface Props {
  picture?: API.PictureVo
  spaceId?: bigint
  onSuccess?: (newPicture: API.PictureVo) => void
}

const props = defineProps<Props>()

// 获取登录用户信息
const loginUserStore = useLoginUserStore()

// 内部图片状态，用于显示上传成功的图片
const currentPicture = ref<API.PictureVo | undefined>(props.picture)

// 监听props.picture的变化
watch(
  () => props.picture,
  (newPicture) => {
    currentPicture.value = newPicture
  },
  { immediate: true },
)

/**
 * 上传图片
 * @param file
 */
const handleUpload = async ({ file }: any) => {
  loading.value = true
  try {
    // 构建FormData用于文件上传
    const formData = new FormData()
    // 确保传递的是原始文件对象，而不是包装对象
    const actualFile = file.originFileObj || file
    formData.append('file', actualFile)

    // 构建参数
    const params: any = {}
    if (props.picture?.id) {
      // 编辑模式：传入图片ID
      params.id = bigIntToString(props.picture.id)
    }
    // 传入spaceId（可以为空）
    if (props.spaceId) {
      params.spaceId = bigIntToString(props.spaceId)
    }

    const res = await uploadPicture(params, formData)
    if (res.data.code === 0 && res.data.data) {
      // 判断是否需要审核提示
      const isAdmin = loginUserStore.loginUser?.userRole === 'admin'

      if (props.spaceId || isAdmin) {
        // 有空间ID或者是管理员，直接成功
        message.success('图片上传成功')
      } else {
        // 无空间ID且不是管理员，需要审核
        message.success('图片上传成功，待管理员审核')
      }
      currentPicture.value = res.data.data
      // 将上传成功的图片信息传递给父组件
      props.onSuccess?.(res.data.data)
    } else {
      message.error('图片上传失败：' + (res.data.message || '未知错误'))
    }
  } catch (error: any) {
    message.error(
      '图片上传失败：' + (error?.message || error?.response?.data?.message || '网络错误'),
    )
  }
  loading.value = false
}

const loading = ref<boolean>(false)

/**
 * 上传前的校验
 * @param file
 */
const beforeUpload = (file: UploadProps['fileList'][number]) => {
  // 校验图片格式
  const isJpgOrPng =
    file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg'
  if (!isJpgOrPng) {
    message.error('不支持上传该格式的图片，支持 jpg、png、jpeg 格式')
  }
  // 校验图片大小
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    message.error('不能上传超过 10M 的图片')
  }
  return isJpgOrPng && isLt10M
}
</script>
<style scoped>
.picture-upload :deep(.ant-upload) {
  width: 100% !important;
  height: 100% !important;
  min-width: 152px;
  min-height: 152px;
}

.picture-upload img {
  max-width: 100%;
  max-height: 480px;
}

.ant-upload-select-picture-card i {
  font-size: 32px;
  color: #999;
}

.ant-upload-select-picture-card .ant-upload-text {
  margin-top: 8px;
  color: #666;
}
</style>
