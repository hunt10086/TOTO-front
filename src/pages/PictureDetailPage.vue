<template>
  <div id="pictureDetailPage">
    <a-row :gutter="[16, 16]">
      <!-- 图片预览 -->
      <a-col :sm="24" :md="16" :xl="18">
        <a-card title="图片预览">
          <a-image :src="picture.url" style="max-height: 600px; object-fit: contain" />
        </a-card>
      </a-col>
      <!-- 图片信息区域 -->
      <a-col :sm="24" :md="8" :xl="6">
        <a-card title="图片信息">
          <a-descriptions :column="1">
            <a-descriptions-item label="作者">
              <a-space>
                <a-avatar :size="24" :src="picture.user?.userAvatar" />
                <div>{{ picture.user?.userName }}</div>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="名称">
              {{ picture.name ?? '未命名' }}
            </a-descriptions-item>
            <a-descriptions-item label="简介">
              {{ picture.introduction || '暂无简介' }}
            </a-descriptions-item>
            <a-descriptions-item label="分类">
              {{ picture.category ?? '默认' }}
            </a-descriptions-item>
            <a-descriptions-item label="标签">
              <template v-if="picture.tags && picture.tags.length > 0">
                <a-tag v-for="tag in picture.tags" :key="tag">
                  {{ tag }}
                </a-tag>
              </template>
              <span v-else style="color: #999">暂无标签</span>
            </a-descriptions-item>
            <a-descriptions-item label="格式">
              {{ picture.picFormat || '未知' }}
            </a-descriptions-item>
            <a-descriptions-item label="宽度">
              {{ picture.picWidth || '未知' }}
            </a-descriptions-item>
            <a-descriptions-item label="高度">
              {{ picture.picHeight || '未知' }}
            </a-descriptions-item>
            <a-descriptions-item label="宽高比">
              {{ picture.picScale || '未知' }}
            </a-descriptions-item>
            <a-descriptions-item label="大小">
              {{ formatSize(picture.picSize) }}
            </a-descriptions-item>
          </a-descriptions>
          <!-- 图片操作 -->
          <a-space direction="vertical" :size="12" style="width: 100%">
            <!-- 第一行：下载和分享按钮 -->
            <a-space :size="8" wrap>
              <a-button type="primary" @click="doDownload">
                免费下载
                <template #icon>
                  <DownloadOutlined />
                </template>
              </a-button>
              <a-button :icon="h(ShareAltOutlined)" type="primary" ghost @click="doShare">
                分享
              </a-button>
            </a-space>

            <!-- 第二行：编辑和删除按钮 -->
            <a-space v-if="canEdit || canDelete" :size="8" wrap>
              <a-button v-if="canEdit" :icon="h(EditOutlined)" type="default" @click="doEdit">
                编辑
              </a-button>
              <a-button
                v-if="canEdit"
                :icon="h(EditOutlined)"
                type="default"
                @click="openBatchModal"
              >
                修改标签
              </a-button>
              <a-button v-if="canDelete" :icon="h(DeleteOutlined)" danger @click="confirmDelete">
                删除
              </a-button>
            </a-space>
          </a-space>
        </a-card>

        <!-- 批量修改弹窗 -->
        <a-modal
          v-model:open="batchModalOpen"
          title="修改图片标签与分类"
          :confirm-loading="batchSubmitting"
          @ok="submitBatchEdit"
          @cancel="() => (batchModalOpen = false)"
        >
          <a-form layout="vertical">
            <a-form-item label="分类">
              <a-select v-model:value="batchForm.category" allow-clear placeholder="请选择分类">
                <a-select-option v-for="cat in categoryList" :key="cat" :value="cat">{{
                  cat
                }}</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="标签">
              <a-select
                v-model:value="batchForm.tags"
                mode="tags"
                allow-clear
                placeholder="请输入或选择标签"
              >
                <a-select-option v-for="tag in tagList" :key="tag" :value="tag">{{
                  tag
                }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-form>
        </a-modal>
      </a-col>
    </a-row>

    <!-- 评论区（仅在公共库图片显示） -->
    <a-row v-if="showComments" style="margin-top: 24px">
      <a-col :span="24">
        <a-card title="用户评论" :bordered="false">
          <!-- 发表评论 -->
          <div v-if="loginUserStore.loginUser" style="margin-bottom: 24px">
            <a-textarea
              v-model:value="newComment"
              placeholder="写下你的评论..."
              :rows="3"
              :maxlength="500"
              show-count
              style="margin-bottom: 12px"
            />
            <a-button type="primary" @click="handleAddComment" :loading="commentSubmitting">
              发表评论
            </a-button>
          </div>
          <div
            v-else
            style="
              margin-bottom: 24px;
              text-align: center;
              padding: 20px;
              background: #fafafa;
              border-radius: 6px;
            "
          >
            <a-button type="link" @click="router.push('/user/login')">登录后发表评论</a-button>
          </div>

          <!-- 评论列表 -->
          <a-list
            v-if="comments.length > 0"
            :data-source="comments"
            item-layout="vertical"
            size="large"
            :pagination="comments.length > 10 ? { pageSize: 10, size: 'small' } : false"
          >
            <template #renderItem="{ item }">
              <a-list-item>
                <a-list-item-meta>
                  <template #avatar>
                    <a-avatar :src="item.userAvatar" :alt="item.userName">
                      {{ item.userName?.charAt(0)?.toUpperCase() }}
                    </a-avatar>
                  </template>
                  <template #title>
                    <span>{{ item.userName }}</span>
                    <span
                      style="margin-left: 12px; color: #999; font-size: 12px; font-weight: normal"
                    >
                      {{ formatTime(item.createTime) }}
                    </span>
                  </template>
                  <template #description>
                    <div style="margin-top: 8px; line-height: 1.6">
                      {{ item.comment }}
                    </div>
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
          </a-list>

          <!-- 空状态 -->
          <a-empty v-else description="暂无评论，快来发表第一条评论吧！" />
        </a-card>
      </a-col>
    </a-row>

    <ShareModal ref="shareModalRef" :link="shareLink" />
  </div>
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import { useRouter, useRoute } from 'vue-router'
import { downloadImage, formatSize } from '@/utils'
import ShareModal from '@/components/ShareModal.vue'
import {
  deletePicture,
  getPictureVo,
  editPicture,
  listPictureTagCategory,
} from '@/api/pictureController.ts'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { canEdit as checkCanEdit } from '@/api/spaceUserController.ts'
import { addComment, getCommentsByPictureId } from '@/api/commentController.ts'

interface Props {
  id: string | number
}

const props = defineProps<Props>()
const picture = ref<any>({})
const route = useRoute()
const loginUserStore = useLoginUserStore()

// 批量修改弹窗
const batchModalOpen = ref(false)
const batchForm = ref<{ category?: string; tags?: string[] }>({})
const batchSubmitting = ref(false)
const tagList = ref<string[]>([])
const categoryList = ref<string[]>([])

// 空间编辑权限
const spaceCanEdit = ref<boolean | null>(null)

// 评论相关状态
const comments = ref<any[]>([])
const newComment = ref('')
const commentSubmitting = ref(false)

// 控制评论区显示 - 只在公共库图片显示（没有spaceId且不是从空间详情页进入）
const showComments = computed(() => {
  // 如果图片属于某个空间，不显示评论区
  if (picture.value.spaceId) {
    return false
  }

  // 如果是从空间详情页进入的，不显示评论区
  const fromSpaceDetail = route.query.fromSpaceDetail === '1'
  if (fromSpaceDetail) {
    return false
  }

  // 只有公共库图片才显示评论区
  return true
})

const openBatchModal = async () => {
  await loadTagCategory()
  // 预填当前图片信息
  batchForm.value.category = picture.value.category
  batchForm.value.tags = (picture.value.tags ?? []).slice()
  batchModalOpen.value = true
}

const loadTagCategory = async () => {
  try {
    const res = await listPictureTagCategory()
    if (res.data.code === 0 && res.data.data) {
      tagList.value = res.data.data.tagList ?? []
      categoryList.value = res.data.data.categoryList ?? []
    }
  } catch {
    message.error('获取标签分类列表失败')
  }
}

const submitBatchEdit = async () => {
  const picId = picture.value.id
  if (!picId) {
    message.error('图片信息缺失')
    return
  }

  // 至少填写一个字段：分类或标签
  if (!batchForm.value.category && (!batchForm.value.tags || batchForm.value.tags.length === 0)) {
    return message.warning('请至少填写分类或标签后再提交')
  }

  const body = {
    id: picId,
    category: batchForm.value.category,
    tags: batchForm.value.tags,
  } as API.PictureEditRequest

  try {
    batchSubmitting.value = true
    const res = await editPicture(body)
    if (res.data.code === 0) {
      message.success('修改成功')
      batchModalOpen.value = false
      // 刷新详情
      await fetchPictureDetail()
    } else {
      message.error('修改失败：' + (res.data.message || '未知错误'))
    }
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : '网络错误'
    message.error('修改异常：' + errorMessage)
  } finally {
    batchSubmitting.value = false
  }
}

// 权限检查：判断是否为图片创建者或管理员
const canEdit = computed(() => {
  const loginUser = loginUserStore.loginUser

  // 必须先登录
  if (!loginUser || !loginUser.id) {
    return false
  }

  // 如果是从空间详情页进入，使用空间权限检查
  const fromSpaceDetail = route.query.fromSpaceDetail === '1'
  if (fromSpaceDetail && spaceCanEdit.value !== null) {
    return spaceCanEdit.value
  }

  // 检查是否是图片创建者
  const isAuthor = picture.value.userId && loginUser.id === picture.value.userId

  // 检查是否是管理员
  const isAdmin = loginUser.userRole === 'admin'

  return isAuthor || isAdmin
})

const canDelete = computed(() => {
  const loginUser = loginUserStore.loginUser

  // 必须先登录
  if (!loginUser || !loginUser.id) {
    return false
  }

  // 如果是从空间详情页进入，使用空间权限检查
  const fromSpaceDetail = route.query.fromSpaceDetail === '1'
  if (fromSpaceDetail && spaceCanEdit.value !== null) {
    return spaceCanEdit.value
  }

  // 检查是否是图片创建者
  const isAuthor = picture.value.userId && loginUser.id === picture.value.userId

  // 检查是否是管理员
  const isAdmin = loginUser.userRole === 'admin'

  return isAuthor || isAdmin
})

// 检查空间编辑权限
const checkSpaceEditPermission = async () => {
  const fromSpaceDetail = route.query.fromSpaceDetail === '1'
  const spaceId = route.query.spaceId
  const loginUser = loginUserStore.loginUser

  if (!fromSpaceDetail || !spaceId || !loginUser?.id) {
    return
  }

  try {
    const res = await checkCanEdit({
      userId: BigInt(loginUser.id),
      spaceId: BigInt(spaceId as string),
    })

    if (res.data.code === 0) {
      spaceCanEdit.value = res.data.data === true
    } else {
      spaceCanEdit.value = false
    }
  } catch {
    spaceCanEdit.value = false
  }
}

// 获取评论列表
const fetchComments = async () => {
  // 只有在显示评论区时才获取评论
  if (!showComments.value || !picture.value.id) return

  try {
    const pictureId =
      typeof picture.value.id === 'string' ? BigInt(picture.value.id) : BigInt(picture.value.id)
    const res = await getCommentsByPictureId({ pictureId: Number(pictureId) } as any)

    if (res.data.code === 0 && res.data.data) {
      // 评论数据已经包含用户信息，直接使用
      comments.value = res.data.data
    }
  } catch {
    // 获取评论失败，静默处理
  }
}

// 发表评论
const handleAddComment = async () => {
  if (!newComment.value.trim()) {
    message.warning('请输入评论内容')
    return
  }

  if (!picture.value.id) {
    message.error('图片信息缺失')
    return
  }

  try {
    commentSubmitting.value = true
    const pictureId =
      typeof picture.value.id === 'string' ? BigInt(picture.value.id) : BigInt(picture.value.id)

    const res = await addComment({
      pictureId: Number(pictureId),
      comment: newComment.value.trim(),
    })

    if (res.data.code === 0) {
      message.success('评论发表成功')
      newComment.value = ''
      // 重新获取评论列表
      await fetchComments()
    } else {
      message.error('评论发表失败：' + (res.data.message || '未知错误'))
    }
  } catch {
    message.error('评论发表失败，请重试')
  } finally {
    commentSubmitting.value = false
  }
}

// 格式化时间
const formatTime = (timeStr: string) => {
  if (!timeStr) return ''

  try {
    const date = new Date(timeStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    // 小于1分钟
    if (diff < 60000) {
      return '刚刚'
    }

    // 小于1小时
    if (diff < 3600000) {
      return Math.floor(diff / 60000) + '分钟前'
    }

    // 小于24小时
    if (diff < 86400000) {
      return Math.floor(diff / 3600000) + '小时前'
    }

    // 小于7天
    if (diff < 604800000) {
      return Math.floor(diff / 86400000) + '天前'
    }

    // 超过7天显示具体日期
    return date.toLocaleDateString('zh-CN')
  } catch {
    return timeStr
  }
}

// 获取图片详情
const fetchPictureDetail = async () => {
  try {
    // 将ID转换为bigint类型
    const pictureId = typeof props.id === 'string' ? BigInt(props.id) : BigInt(props.id)
    const res = await getPictureVo({
      id: pictureId,
    })
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data

      // 获取评论列表
      await fetchComments()
    } else {
      message.error('获取图片详情失败：' + (res.data.message || '未知错误'))
    }
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : '未知错误'
    message.error('获取图片详情失败：' + errorMessage)
  }
}

onMounted(async () => {
  // 先获取登录用户信息
  await loginUserStore.fetchLoginUser()
  // 检查空间编辑权限
  await checkSpaceEditPermission()
  // 再获取图片详情
  await fetchPictureDetail()
})

const router = useRouter()

// 编辑
const doEdit = () => {
  if (!picture.value || !picture.value.id) {
    message.warning('图片信息尚未加载完成，请稍后再试')
    return
  }
  const query: any = {
    id: picture.value.id,
  }
  // 如果图片属于某个空间，传递spaceId参数
  if (picture.value.spaceId) {
    query.spaceId = picture.value.spaceId
  }
  // 如果是从空间详情页进入，传递空间类型信息
  const fromSpaceDetail = route.query.fromSpaceDetail === '1'
  if (fromSpaceDetail) {
    query.fromSpaceDetail = '1'
    // 传递空间ID用于获取空间信息
    if (route.query.spaceId) {
      query.sourceSpaceId = route.query.spaceId
    }
  }
  router.push({
    path: '/add_picture',
    query,
  })
}

// 确认删除
const confirmDelete = () => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除图片"${picture.value.name || '未命名'}"吗？此操作不可撤销。`,
    okText: '确认删除',
    okType: 'danger',
    cancelText: '取消',
    onOk() {
      return doDelete()
    },
  })
}

// 删除数据
const doDelete = async () => {
  const id = picture.value.id
  if (!id) {
    return
  }
  try {
    const res = await deletePicture({ picId: id })
    if (res.data.code === 0) {
      message.success('删除成功')
      // 删除成功后根据图片来源跳转
      if (picture.value.spaceId) {
        const fromSpaceDetail = route.query.fromSpaceDetail === '1'
        // 如果是从空间详情页进入，则返回空间详情并保留其搜索条件（已在空间页持久化）
        if (fromSpaceDetail) {
          router.back()
        } else {
          router.push(`/space/${picture.value.spaceId}`)
        }
      } else {
        router.push('/')
      }
    } else {
      message.error('删除失败：' + (res.data.message || '未知错误'))
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : '网络错误'
    message.error('删除失败：' + errorMessage)
  }
}

// 下载图片
const doDownload = () => {
  downloadImage(picture.value.originUrl)
}

// ----- 分享操作 ----
const shareModalRef = ref()
// 分享链接
const shareLink = ref<string>()
// 分享
const doShare = () => {
  // shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${picture.value.id ?? ''}`
  shareLink.value = picture.value.originUrl
  if (shareModalRef.value) {
    shareModalRef.value.openModal()
  }
}
</script>

<style scoped>
#pictureDetailPage {
  margin-bottom: 16px;
}
</style>
