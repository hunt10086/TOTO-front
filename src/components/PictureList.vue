<template>
  <div class="picture-list">
    <!-- 图片列表 -->
    <a-list
      :grid="{ gutter: [20, 20], xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }"
      :data-source="dataList"
      :loading="loading"
    >
      <template #renderItem="{ item: picture }">
        <a-list-item style="padding: 0">
          <!-- 单张图片 -->
          <a-card hoverable @click="doClickPicture(picture)">
            <template #cover>
              <img
                class="picture-cover"
                :alt="picture.name"
                :src="picture.thumbnailUrl ?? picture.url"
                loading="lazy"
              />
            </template>
            <a-card-meta :title="picture.name">
              <template #description>
                <a-flex vertical>
                  <a-flex wrap>
                    <a-tag color="green">
                      {{ picture.category ?? '默认' }}
                    </a-tag>
                    <template v-if="picture.tags && picture.tags.length > 0">
                      <a-tag v-for="tag in picture.tags" :key="tag">
                        {{ tag }}
                      </a-tag>
                    </template>
                  </a-flex>
                </a-flex>
                <!-- 用户信息 -->
                <a-flex v-if="picture.user" align="center" gap="small" style="margin-top: 8px">
                  <a-avatar :size="24" :src="picture.user.userAvatar" :alt="picture.user.userName">
                    {{ picture.user.userName?.charAt(0) }}
                  </a-avatar>
                  <span style="color: #666; font-size: 12px">
                    {{ picture.user.userName }}
                  </span>
                </a-flex>
              </template>
            </a-card-meta>
            <template v-if="showOp" #actions>
              <ShareAltOutlined @click="(e) => doShare(picture, e)" />
              <SearchOutlined @click="(e) => doSearch(picture, e)" />
              <EditOutlined v-if="canEdit" @click="(e) => doEdit(picture, e)" />
              <DeleteOutlined v-if="canDelete" @click="(e) => confirmDelete(picture, e)" />
            </template>
          </a-card>
        </a-list-item>
      </template>
    </a-list>
    <ShareModal ref="shareModalRef" :link="shareLink" />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import ShareModal from '@/components/ShareModal.vue'
import { ref } from 'vue'
import { deletePicture } from '@/api/pictureController.ts'

interface Props {
  dataList?: API.PictureVo[]
  loading?: boolean
  showOp?: boolean
  canEdit?: boolean
  canDelete?: boolean
  onReload?: () => void
  fromSpaceDetail?: boolean
  fromHome?: boolean
  spaceId?: bigint | number | string
}

const props = withDefaults(defineProps<Props>(), {
  dataList: () => [],
  loading: false,
  showOp: false,
  canEdit: false,
  canDelete: false,
})

const router = useRouter()
// 跳转至图片详情页
const doClickPicture = (picture: API.PictureVo) => {
  const query: any = {}
  if (props.fromSpaceDetail) {
    query.fromSpaceDetail = '1'
  }
  if (props.fromHome) {
    query.fromHome = '1'
  }
  if (props.spaceId) {
    query.spaceId = props.spaceId.toString()
  }
  router.push({
    path: `/picture/${picture.id}`,
    query,
  })
}

// 搜索
const doSearch = (picture: API.PictureVo, e: Event) => {
  // 阻止冒泡
  e.stopPropagation()
  // 打开新的页面
  window.open(`/search_picture?pictureId=${picture.id}`)
}

// 编辑
const doEdit = (picture: API.PictureVo, e: Event) => {
  // 阻止冒泡
  e.stopPropagation()
  // 跳转时一定要携带 spaceId
  router.push({
    path: '/add_picture',
    query: {
      id: picture.id?.toString(),
      spaceId: picture.spaceId?.toString(),
    },
  })
}

// 确认删除
const confirmDelete = (picture: API.PictureVo, e: Event) => {
  // 阻止冒泡
  e.stopPropagation()
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除图片"${picture.name || '未命名'}"吗？此操作不可撤销。`,
    okText: '确认删除',
    okType: 'danger',
    cancelText: '取消',
    onOk() {
      return doDelete(picture, e)
    },
  })
}

// 删除数据
const doDelete = async (picture: API.PictureVo, e: Event) => {
  // 阻止冒泡
  e.stopPropagation()
  const id = picture.id
  if (!id) {
    return
  }
  const res = await deletePicture({ picId: id })
  if (res.data.code === 0) {
    message.success('删除成功')
    props.onReload?.()
  } else {
    message.error('删除失败')
  }
}

// ----- 分享操作 ----
const shareModalRef = ref()
// 分享链接
const shareLink = ref<string>()
// 分享
const doShare = (picture: API.PictureVo, e: Event) => {
  // 阻止冒泡
  e.stopPropagation()
  shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${
    picture.id ?? ''
  }`
  if (shareModalRef.value) {
    shareModalRef.value.openModal()
  }
}
</script>

<style scoped>
.picture-list {
  margin: 0;
}

.picture-list :deep(.ant-card) {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.picture-list :deep(.ant-card:hover) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.picture-list :deep(.ant-card-body) {
  padding: 16px;
}

.picture-list :deep(.ant-card-meta-title) {
  font-size: 13px;
  margin-bottom: 6px !important;
}

.picture-list :deep(.ant-card-meta-description) {
  font-size: 12px;
}

.picture-list :deep(.ant-card-actions) {
  padding: 0;
}

.picture-list :deep(.ant-card-actions > li) {
  margin: 8px 0;
}

.picture-cover {
  height: 200px;
  object-fit: cover;
  width: 100%;
}

@media (max-width: 768px) {
  .picture-cover {
    height: 180px;
  }

  .picture-list :deep(.ant-card-body) {
    padding: 12px;
  }
}
</style>
