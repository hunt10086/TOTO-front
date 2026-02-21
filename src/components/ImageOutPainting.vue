<template>
  <a-modal
    class="image-out-painting"
    v-model:visible="visible"
    title="AI 扩图"
    :footer="false"
    @cancel="closeModal"
  >
    <a-row gutter="16">
      <a-col span="12">
        <h4>原始图片</h4>
        <img :src="picture?.url" :alt="picture?.name" style="max-width: 100%" />
      </a-col>
      <a-col span="12">
        <h4>扩图结果</h4>
        <img
          v-if="resultImageUrl"
          :src="resultImageUrl"
          :alt="picture?.name"
          style="max-width: 100%"
        />
      </a-col>
    </a-row>

    <!-- 进度条 -->
    <div v-if="showProgress" style="margin: 16px 0">
      <a-progress
        :percent="progressPercent"
        :status="progressStatus"
        :stroke-color="{ '0%': '#108ee9', '100%': '#87d068' }"
      />
      <div style="text-align: center; margin-top: 8px; color: #666">
        {{ progressText }}
      </div>
    </div>

    <div style="margin-bottom: 16px" />
    <div style="margin-bottom: 16px; text-align: center; color: #666; font-size: 14px">
      {{ dimensionHint }}
    </div>
    <a-flex justify="center" gap="16">
      <a-button
        type="primary"
        :loading="!!taskId"
        :disabled="!isDimensionValid"
        ghost
        @click="createTask"
      >
        生成图片
      </a-button>
      <a-button v-if="resultImageUrl" type="primary" :loading="uploadLoading" @click="handleUpload">
        应用结果
      </a-button>
    </a-flex>
  </a-modal>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import {
  createPictureOutPaintingTask,
  getPictureOutPaintingTask,
  uploadPictureByUrl,
} from '@/api/pictureController.ts'

interface Props {
  picture?: API.PictureVo
  spaceId?: bigint
  onSuccess?: (newPicture: API.PictureVo) => void
}

const props = defineProps<Props>()

const resultImageUrl = ref<string>('')

// 任务 id
const taskId = ref<string>()

// 进度条相关状态
const showProgress = ref(false)
const progressPercent = ref(0)
const progressStatus = ref<'normal' | 'active' | 'success' | 'exception'>('normal')
const progressText = ref('准备中...')

// 进度条定时器
let progressTimer: ReturnType<typeof setInterval> | null = null

/**
 * 创建任务
 */
const createTask = async () => {
  if (!props.picture?.id) {
    return
  }

  // 检查图片尺寸是否在允许范围内 [512, 4096]
  const minDimension = 512
  const maxDimension = 4096
  const width = props.picture.picWidth
  const height = props.picture.picHeight

  if (!width || !height) {
    message.error('无法获取图片尺寸信息，请重试')
    return
  }

  if (
    width < minDimension ||
    width > maxDimension ||
    height < minDimension ||
    height > maxDimension
  ) {
    message.error(
      `图片尺寸不符合要求：宽度和高度必须在 ${minDimension}px 到 ${maxDimension}px 之间\n当前尺寸：${width} × ${height}px`,
    )
    return
  }

  const res = await createPictureOutPaintingTask({
    pictureId: props.picture.id,
    // 根据需要设置扩图参数
    parameters: {
      xScale: 2,
      yScale: 2,
    },
  })
  if (res.data.code === 0 && res.data.data) {
    message.success('创建任务成功，请耐心等待，不要退出界面')
    taskId.value = res.data.data.output.taskId

    // 显示进度条并开始进度更新
    showProgress.value = true
    progressPercent.value = 0
    progressStatus.value = 'active'
    progressText.value = 'AI扩图处理中...'
    startProgress()

    // 开启轮询
    startPolling()
  } else {
    message.error('图片任务失败，' + res.data.message)
  }
}

// 轮询定时器
let pollingTimer: ReturnType<typeof setTimeout> | null = null
// 轮询开始时间
let pollingStartTime: number = 0
// 最大轮询时间（5分钟）
const MAX_POLLING_TIME = 5 * 60 * 1000
// 轮询间隔（5秒）
const POLLING_INTERVAL = 5000
// 重试次数
let retryCount = 0
const MAX_RETRY_COUNT = 3

// 开始轮询
const startPolling = () => {
  if (!taskId.value) {
    return
  }

  pollingStartTime = Date.now()
  retryCount = 0
  pollTask()
}

// 轮询任务状态
const pollTask = async () => {
  if (!taskId.value) {
    return
  }

  // 检查是否超时
  const elapsedTime = Date.now() - pollingStartTime
  if (elapsedTime > MAX_POLLING_TIME) {
    message.error('扩图任务超时，请稍后重试')
    resetProgress()
    clearPolling()
    return
  }

  try {
    const res = await getPictureOutPaintingTask({
      taskId: taskId.value,
    })

    if (res.data.code === 0 && res.data.data?.output) {
      const taskResult = res.data.data.output

      if (taskResult.taskStatus === 'SUCCEEDED') {
        message.success('扩图任务执行成功')
        resultImageUrl.value = taskResult.outputImageUrl
        completeProgress()
        clearPolling()
        return
      } else if (taskResult.taskStatus === 'FAILED') {
        message.error('扩图任务执行失败')
        resetProgress()
        clearPolling()
        return
      }

      // 任务还在进行中，重置重试计数
      retryCount = 0
    } else {
      retryCount++
    }

    // 继续轮询
    scheduleNextPoll()
  } catch {
    retryCount++

    if (retryCount >= MAX_RETRY_COUNT) {
      message.error('网络连接异常，轮询已停止，请稍后重试')
      resetProgress()
      clearPolling()
      return
    }

    // 继续轮询，但增加延迟
    scheduleNextPoll(POLLING_INTERVAL * retryCount)
  }
}

// 安排下次轮询
const scheduleNextPoll = (delay: number = POLLING_INTERVAL) => {
  pollingTimer = setTimeout(() => {
    pollTask()
  }, delay)
}

// 清理轮询
const clearPolling = () => {
  if (pollingTimer) {
    clearTimeout(pollingTimer)
    pollingTimer = null
  }
  taskId.value = null
  retryCount = 0
}

/**
 * 开始进度条更新
 */
const startProgress = () => {
  if (progressTimer) {
    clearInterval(progressTimer)
  }

  progressTimer = setInterval(() => {
    if (progressPercent.value < 90) {
      progressPercent.value += 10
    } else if (progressPercent.value === 90) {
      // 90%时跳到99%，等待轮询结果
      progressPercent.value = 99
      progressText.value = '即将完成...'
    }
  }, 1500) // 每1.5秒增加10%
}

/**
 * 完成进度条
 */
const completeProgress = () => {
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
  progressPercent.value = 100
  progressStatus.value = 'success'
  progressText.value = '扩图完成！'

  // 1秒后隐藏进度条
  setTimeout(() => {
    showProgress.value = false
  }, 1000)
}

/**
 * 重置进度条
 */
const resetProgress = () => {
  if (progressTimer) {
    clearInterval(progressTimer)
    progressTimer = null
  }
  showProgress.value = false
  progressPercent.value = 0
  progressStatus.value = 'normal'
  progressText.value = '准备中...'
}

// 是否正在上传
const uploadLoading = ref(false)

// 计算图片是否符合AI扩图尺寸要求
const isDimensionValid = computed(() => {
  if (!props.picture?.picWidth || !props.picture?.picHeight) {
    return false
  }

  const minDimension = 512
  const maxDimension = 4096
  const width = props.picture.picWidth
  const height = props.picture.picHeight

  return (
    width >= minDimension &&
    width <= maxDimension &&
    height >= minDimension &&
    height <= maxDimension
  )
})

// 获取尺寸提示文本
const dimensionHint = computed(() => {
  if (!props.picture?.picWidth || !props.picture?.picHeight) {
    return '无法获取图片尺寸'
  }

  const width = props.picture.picWidth
  const height = props.picture.picHeight

  if (isDimensionValid.value) {
    return `当前尺寸：${width} × ${height}px（符合要求）`
  } else {
    return `当前尺寸：${width} × ${height}px（要求：512-4096px）`
  }
})

/**
 * 上传图片
 * @param file
 */
const handleUpload = async () => {
  uploadLoading.value = true
  try {
    const params: API.PictureUploadRequest = {
      url: resultImageUrl.value,
      spaceId: props.spaceId,
    }
    if (props.picture) {
      params.id = props.picture.id
    }
    const res = await uploadPictureByUrl(params)
    if (res.data.code === 0 && res.data.data) {
      message.success('图片上传成功')
      // 将上传成功的图片信息传递给父组件
      props.onSuccess?.(res.data.data)
      // 关闭弹窗
      closeModal()
    } else {
      message.error('图片上传失败，' + res.data.message)
    }
  } catch (error) {
    message.error('图片上传失败，' + (error instanceof Error ? error.message : String(error)))
  }
  uploadLoading.value = false
}

// 是否可见
const visible = ref(false)

// 打开弹窗
const openModal = () => {
  visible.value = true
}

// 关闭弹窗
const closeModal = () => {
  visible.value = false
  // 清理所有定时器
  clearPolling()
  resetProgress()
}

// 暴露函数给父组件
defineExpose({
  openModal,
})
</script>

<style>
.image-out-painting {
  text-align: center;
}
</style>
