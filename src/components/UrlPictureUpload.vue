<template>
  <div class="url-picture-upload">
    <a-input-group compact>
      <a-input
        v-model:value="fileUrl"
        style="width: calc(100% - 120px)"
        placeholder="请输入图片地址"
      />
      <a-button type="primary" style="width: 120px" :loading="loading" @click="handleUpload">
        提交
      </a-button>
    </a-input-group>
    <div class="img-wrapper">
      <img v-if="currentPicture?.url" :src="currentPicture?.url" alt="avatar" />
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { uploadPictureByUrl } from '@/api/pictureController.ts'
import { bigIntToString } from '@/utils/index.ts'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'

interface Props {
  picture?: API.PictureVo
  spaceId?: bigint
  onSuccess?: (newPicture: API.PictureVo) => void
}

const props = defineProps<Props>()
const fileUrl = ref<string>()
const loading = ref<boolean>(false)

// 获取登录用户信息
const loginUserStore = useLoginUserStore()

// 内部图片状态，用于显示上传成功的图片
const currentPicture = ref<API.PictureVo | undefined>(props.picture)

// 监听props.picture的变化
watch(() => props.picture, (newPicture) => {
  currentPicture.value = newPicture
}, { immediate: true })

/**
 * 上传图片
 * @param file
 */
const handleUpload = async () => {
  if (!fileUrl.value) {
    message.error('请输入图片URL')
    return
  }
  
  loading.value = true
  try {
    const params: any = {
      url: fileUrl.value
    }
    
    // 如果是编辑模式，传入图片ID
    if (props.picture?.id) {
      params.id = bigIntToString(props.picture.id)
    }
    
    // 传入spaceId（可以为空）
    if (props.spaceId) {
      params.spaceId = bigIntToString(props.spaceId)
    }
    
    const res = await uploadPictureByUrl(params)
    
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
      // 清空输入框
      fileUrl.value = ''
      // 将上传成功的图片信息传递给父组件
      props.onSuccess?.(res.data.data)
    } else {
      message.error('图片上传失败，' + res.data.message)
    }
  } catch (error: any) {
    message.error('图片上传失败，' + (error?.message || error?.response?.data?.message || '网络错误'))
  }
  loading.value = false
}
</script>
<style scoped>
.url-picture-upload {
  margin-bottom: 16px;
}

.url-picture-upload img {
  max-width: 100%;
  max-height: 480px;
}

.url-picture-upload .img-wrapper {
  text-align: center;
  margin-top: 16px;
}
</style>
