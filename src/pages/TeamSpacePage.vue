<template>
  <div id="spaceDetailPage">
    <!-- 空间信息 -->
    <div class="space-info" v-if="spaceInfo">
      <a-card>
        <a-descriptions title="空间信息" :column="3">
          <a-descriptions-item label="空间名称">{{ spaceInfo.spaceName }}</a-descriptions-item>
          <a-descriptions-item label="空间等级">{{
            getSpaceLevelName(spaceInfo.spaceLevel)
          }}</a-descriptions-item>
          <a-descriptions-item label="创建时间">{{
            formatDateTime(spaceInfo.createTime)
          }}</a-descriptions-item>
          <a-descriptions-item label="空间ID" v-if="showSpaceId">{{
            spaceInfo.id
          }}</a-descriptions-item>
        </a-descriptions>

        <!-- 容量使用进度 -->
        <div class="progress-section">
          <div class="progress-label">
            <span>容量使用</span>
            <span
              >{{ formatSize(spaceInfo.totalSize || 0) }} /
              {{ formatSize(spaceInfo.maxSize || 0) }}</span
            >
          </div>
          <a-progress
            :percent="getUsagePercent(spaceInfo.totalSize || 0, spaceInfo.maxSize || 0)"
            :stroke-color="
              getProgressColor(getUsagePercent(spaceInfo.totalSize || 0, spaceInfo.maxSize || 0))
            "
            :stroke-linecap="'square'"
            :show-info="false"
          />
        </div>

        <!-- 图片数量进度 -->
        <div class="progress-section">
          <div class="progress-label">
            <span>图片数量</span>
            <span>{{ spaceInfo.totalCount || 0 }} / {{ spaceInfo.maxCount || 0 }}</span>
          </div>
          <a-progress
            :percent="getUsagePercent(spaceInfo.totalCount || 0, spaceInfo.maxCount || 0)"
            :stroke-color="
              getProgressColor(getUsagePercent(spaceInfo.totalCount || 0, spaceInfo.maxCount || 0))
            "
            :stroke-linecap="'square'"
            :show-info="false"
          />
        </div>
      </a-card>
    </div>

    <!-- 搜索框和操作按钮 -->
    <div class="search-and-actions">
      <div class="search-bar">
        <a-input-search
          v-model:value="searchParams.searchText"
          placeholder="根据名称搜索空间内的图片"
          enter-button="搜索"
          size="large"
          @search="doSearch"
        />
        <a-range-picker
          v-model:value="dateRange"
          :placeholder="['开始时间', '结束时间']"
          show-time
          style="width: 100%; margin-top: 8px"
          @change="onDateRangeChange"
          allow-clear
        />
      </div>
      <br />
      <div class="action-buttons">
        <div class="button-group">
          <a-button size="large" @click="doReset" class="reset-btn">
            <template #icon><ReloadOutlined /></template>
            重置筛选
          </a-button>
          <div class="spacer"></div>
          <div class="primary-actions">
            <a-button
              v-if="hasEditPermission"
              type="primary"
              size="large"
              @click="goToAddPicture"
              class="upload-btn"
            >
              <template #icon><CloudUploadOutlined /></template>
              上传图片
            </a-button>
            <a-button v-if="isSpaceAdmin" size="large" @click="goToSpaceAnalyze" class="batch-btn">
              <template #icon><AreaChartOutlined /></template>
              空间分析
            </a-button>
            <a-button
              v-if="hasEditPermission"
              size="large"
              @click="openBatchModal"
              class="batch-btn"
            >
              <template #icon><EditOutlined /></template>
              批量修改
            </a-button>
            <a-button
              v-if="hasEditPermission"
              type="dashed"
              size="large"
              @click="goToSpaceUserManager"
              class="manager-btn"
            >
              <template #icon><UserOutlined /></template>
              成员管理
            </a-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 分类和标签筛选 -->
    <div class="filter-section">
      <div class="category-tabs">
        <a-tabs v-model:active-key="selectedCategory" @change="doSearch">
          <a-tab-pane key="all" tab="全部" />
          <a-tab-pane v-for="category in categoryList" :tab="category" :key="category" />
        </a-tabs>
      </div>
      <div class="tag-bar">
        <div class="tag-header">
          <span class="tag-label">标签筛选</span>
          <span class="tag-count"
            >{{ selectedTagList.filter(Boolean).length }}/{{ tagList.length }}</span
          >
        </div>
        <div class="tag-container">
          <a-space :size="[8, 8]" wrap>
            <a-checkable-tag
              v-for="(tag, index) in tagList"
              :key="tag"
              v-model:checked="selectedTagList[index]"
              @change="doSearch"
              class="custom-tag"
            >
              {{ tag }}
            </a-checkable-tag>
          </a-space>
        </div>
      </div>
    </div>
    <br />
    <!-- 图片列表 -->
    <div class="picture-list-container">
      <PictureList
        :dataList="dataList"
        :loading="loading"
        :showOp="true"
        :canEdit="hasEditPermission"
        :canDelete="hasEditPermission"
        :fromSpaceDetail="true"
        :spaceId="spaceInfo?.id"
      />
    </div>

    <!-- 批量修改弹窗 -->
    <a-modal
      v-model:open="batchModalOpen"
      title="批量修改空间图片的标签与分类"
      :confirm-loading="batchSubmitting"
      @ok="submitBatchEdit"
      @cancel="() => (batchModalOpen = false)"
    >
      <a-form layout="vertical">
        <a-form-item label="空间ID">
          <a-input :value="spaceInfo?.id" disabled />
        </a-form-item>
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
        <a-alert type="info" show-icon>
          <template #message>
            将对当前空间页面展示的所有图片进行批量修改（按当前筛选条件）。
          </template>
        </a-alert>
      </a-form>
    </a-modal>
    <!-- 分页 -->
    <a-pagination
      style="text-align: right"
      v-model:current="searchParams.current"
      v-model:pageSize="searchParams.pageSize"
      :total="total"
      :show-size-changer="true"
      :show-quick-jumper="true"
      :page-size-options="['6', '12', '24', '36']"
      @change="onPageChange"
      @show-size-change="onPageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, onBeforeUnmount, watch } from 'vue'
import dayjs from 'dayjs'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  ReloadOutlined,
  CloudUploadOutlined,
  EditOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { searchTeam, listSpaceLevel } from '@/api/spaceController'
import {
  searchPictureVo,
  listPictureTagCategory,
  editPictureByBatch,
} from '@/api/pictureController'
import { canEdit as checkCanEdit } from '@/api/spaceUserController'
import PictureList from '@/components/PictureList.vue'
import { Modal } from 'ant-design-vue'
import { AreaChartOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const loginUserStore = useLoginUserStore()

// 空间编辑权限
const hasEditPermission = ref(false)

// 是否为空间管理员（空间创建者或系统管理员）
const isSpaceAdmin = computed(() => {
  const loginUser = loginUserStore.loginUser
  if (!loginUser?.id || !spaceInfo.value) return false
  // 空间创建者
  if (String(spaceInfo.value.userId) === String(loginUser.id)) return true
  // 系统管理员
  return loginUser.userRole === 'admin'
})

// 是否显示空间ID（通过URL参数控制）
const showSpaceId = ref(false)

// 跳转到图片创建页面
const goToAddPicture = () => {
  if (spaceInfo.value && spaceInfo.value.id) {
    router.push({
      path: '/add_picture',
      query: { spaceId: spaceInfo.value.id.toString() },
    })
  }
}

const goToSpaceAnalyze = () => {
  if (spaceInfo.value && spaceInfo.value.id) {
    router.push({
      path: '/space_analyze',
      query: { spaceId: spaceInfo.value.id.toString() },
    })
  }
}

// 跳转到空间用户管理页面
const goToSpaceUserManager = () => {
  if (spaceInfo.value && spaceInfo.value.id) {
    router.push({
      path: `/spaceUserManage/${spaceInfo.value.id}`,
    })
  }
}

// 定义数据
const spaceInfo = ref<API.SpaceVO | null>(null)
const dataList = ref([])
const total = ref(0)
const loading = ref(true)

// 搜索条件
const searchParams = reactive<API.PictureQueryRequest>({
  current: 1,
  pageSize: 12,
  spaceId: undefined,
  beginTime: undefined,
  endTime: undefined,
})

// 日期范围
const dateRange = ref<[any, any] | null>(null)

// 日期范围变化
const onDateRangeChange = (values: [any, any] | null) => {
  if (!values || values.length !== 2) {
    searchParams.beginTime = undefined
    searchParams.endTime = undefined
  } else {
    searchParams.beginTime = values[0].toDate()
    searchParams.endTime = values[1].toDate()
  }
  doSearch()
}

// 标签和分类列表
const categoryList = ref<string[]>([])
const selectedCategory = ref<string>('all')
const tagList = ref<string[]>([])
const selectedTagList = ref<boolean[]>([])

// 批量修改弹窗
const batchModalOpen = ref(false)
const batchForm = ref<{ category?: string; tags?: string[] }>({})
const batchSubmitting = ref(false)
const openBatchModal = () => {
  batchForm.value.category = selectedCategory.value !== 'all' ? selectedCategory.value : undefined
  const tags: string[] = []
  selectedTagList.value.forEach((checked, idx) => {
    if (checked) tags.push(tagList.value[idx])
  })
  batchForm.value.tags = tags
  batchModalOpen.value = true
}
const submitBatchEdit = async () => {
  if (!spaceInfo.value?.id) {
    return message.error('空间信息缺失')
  }
  // 从当前页面数据列表中取所有图片id，转换为 bigint[]
  const pictureIdList = (dataList.value || [])
    .map((p: any) => {
      const id = p?.id
      if (typeof id === 'bigint') return id
      if (typeof id === 'number' || typeof id === 'string') {
        try {
          return BigInt(id)
        } catch {
          return undefined
        }
      }
      return undefined
    })
    .filter((id: any): id is bigint => typeof id === 'bigint') as bigint[]

  if (!pictureIdList.length) {
    return message.warning('当前页面暂无可修改的图片')
  }

  // 二次确认
  const ok = await new Promise<boolean>((resolve) => {
    Modal.confirm({
      title: '确认批量修改',
      content: `将对当前页面的 ${pictureIdList.length} 张图片进行批量修改，是否继续？`,
      okText: '确认',
      cancelText: '取消',
      onOk: () => resolve(true),
      onCancel: () => resolve(false),
    })
  })
  if (!ok) return

  // 至少填写一个字段：分类或标签
  if (!batchForm.value.category && (!batchForm.value.tags || batchForm.value.tags.length === 0)) {
    return message.warning('请至少填写分类或标签后再提交')
  }

  // 处理 spaceId 为 bigint
  const rawSpaceId: any = spaceInfo.value.id
  let spaceId: bigint | undefined
  if (typeof rawSpaceId === 'bigint') {
    spaceId = rawSpaceId
  } else if (
    rawSpaceId !== undefined &&
    rawSpaceId !== null &&
    (typeof rawSpaceId === 'number' || typeof rawSpaceId === 'string')
  ) {
    try {
      spaceId = BigInt(rawSpaceId)
    } catch {
      spaceId = undefined
    }
  }

  const body = {
    pictureIdList: pictureIdList.map((id) => id.toString()),
    spaceId: spaceId?.toString(),
    category: batchForm.value.category,
    tags: batchForm.value.tags,
  } as unknown as API.PictureEditByBatchRequest
  try {
    batchSubmitting.value = true
    const res = await editPictureByBatch(body)
    if (res.data.code === 0) {
      message.success('批量修改成功')
      batchModalOpen.value = false
      fetchData()
    } else {
      message.error('批量修改失败：' + (res.data.message || '未知错误'))
    }
  } catch (e: any) {
    message.error('批量修改异常：' + (e?.message || '网络错误'))
  } finally {
    batchSubmitting.value = false
  }
}

// 空间等级列表
const spaceLevelList = ref<API.SpaceLevel[]>([])

// 格式化文件大小
const formatSize = (size: number) => {
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB'
  if (size < 1024 * 1024 * 1024) return (size / (1024 * 1024)).toFixed(2) + ' MB'
  return (size / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
}

// 计算使用百分比
const getUsagePercent = (used: number, total: number) => {
  if (total === 0) return 0
  return Math.min(Math.round((used / total) * 100), 100)
}

// 获取进度条颜色（带渐变效果）
const getProgressColor = (percent: number) => {
  if (percent < 50) {
    return {
      '0%': '#52c41a',
      '100%': '#73d13d',
    }
  } else if (percent < 80) {
    return {
      '0%': '#faad14',
      '100%': '#ffc53d',
    }
  } else {
    return {
      '0%': '#ff4d4f',
      '100%': '#ff7875',
    }
  }
}

// 获取空间等级名称
const getSpaceLevelName = (level: number) => {
  const spaceLevel = spaceLevelList.value.find((item) => item.value === level)
  return spaceLevel?.text || level.toString()
}

// 格式化日期时间为 yyyy-MM-dd HH:mm 格式
const formatDateTime = (dateTimeStr?: string) => {
  if (!dateTimeStr) return ''

  try {
    const date = new Date(dateTimeStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')

    return `${year}-${month}-${day} ${hours}:${minutes}`
  } catch (error) {
    return dateTimeStr
  }
}

// 检查登录状态
const checkAuth = () => {
  if (!loginUserStore.loginUser || !loginUserStore.loginUser.id) {
    router.push('/user/login')
    return false
  }
  return true
}

// 检查空间编辑权限
const checkSpaceEditPermission = async () => {
  const loginUser = loginUserStore.loginUser
  if (!loginUser?.id || !spaceInfo.value?.id) {
    hasEditPermission.value = false
    return
  }
  try {
    const res = await checkCanEdit({
      userId: BigInt(loginUser.id),
      spaceId: BigInt(spaceInfo.value.id),
    })
    hasEditPermission.value = res.data.code === 0 && res.data.data === true
  } catch {
    hasEditPermission.value = false
  }
}

// 获取团队空间信息
const fetchSpaceInfo = async () => {
  if (!checkAuth()) return

  try {
    const spaceId = route.params.id
    const res = await searchTeam({ id: spaceId as string })

    if (res.data.code === 0 && res.data.data) {
      spaceInfo.value = res.data.data
      searchParams.spaceId = spaceInfo.value.id
      await checkSpaceEditPermission()
      await fetchData()
    } else {
      message.error('获取团队空间信息失败')
      router.push('/')
    }
  } catch (error) {
    message.error('获取团队空间信息失败')
    router.push('/')
  }
}

// 获取图片数据
const fetchData = async () => {
  if (!searchParams.spaceId) return

  loading.value = true
  try {
    const params = {
      ...searchParams,
      current: searchParams.current ?? 1,
      pageSize: searchParams.pageSize ?? 12,
      //userId: loginUserStore.loginUser.id,
      spaceId: searchParams.spaceId,
      tags: [] as string[],
    }

    if (selectedCategory.value !== 'all') {
      params.category = selectedCategory.value
    }

    selectedTagList.value.forEach((useTag, index) => {
      if (useTag) {
        params.tags.push(tagList.value[index])
      }
    })

    const res = await searchPictureVo(params)
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data ?? []
      const currentPageSize = res.data.data?.length ?? 0
      const current = searchParams.current ?? 1
      const pageSize = searchParams.pageSize ?? 12
      if (currentPageSize < pageSize) {
        total.value = (current - 1) * pageSize + currentPageSize
      } else {
        total.value = current * pageSize + 1
      }
    } else {
      message.error('获取图片数据失败，' + res.data.message)
    }
  } catch (error) {
    message.error('获取图片数据失败')
  } finally {
    loading.value = false
  }
}

// 获取标签和分类选项
const getTagCategoryOptions = async () => {
  try {
    const res = await listPictureTagCategory()
    if (res.data.code === 0 && res.data.data) {
      tagList.value = res.data.data.tagList ?? []
      categoryList.value = res.data.data.categoryList ?? []
      selectedTagList.value = new Array(tagList.value.length).fill(false)
    }
  } catch (error) {
    message.error('获取标签分类列表失败')
  }
}

// 获取空间等级列表
const getSpaceLevelList = async () => {
  try {
    const res = await listSpaceLevel()
    if (res.data.code === 0 && res.data.data) {
      spaceLevelList.value = res.data.data ?? []
    }
  } catch (error) {
    message.error('获取空间等级列表失败')
  }
}

// 分页参数
const onPageChange = (page: number, pageSize: number) => {
  // 如果page为0或undefined，保持当前页码
  if (!page || page < 1) {
    page = searchParams.current
  }
  searchParams.current = page
  searchParams.pageSize = pageSize
  persistSearchState()
  fetchData()
}

// 搜索
const doSearch = () => {
  searchParams.current = 1
  persistSearchState()
  fetchData()
}

// 保存状态到 sessionStorage
const persistSearchState = () => {
  const state = {
    searchText: searchParams.searchText ?? '',
    current: searchParams.current ?? 1,
    pageSize: searchParams.pageSize ?? 12,
    category: selectedCategory.value,
    tags: selectedTagList.value,
    beginTime: searchParams.beginTime ? dayjs(searchParams.beginTime).toISOString() : null,
    endTime: searchParams.endTime ? dayjs(searchParams.endTime).toISOString() : null,
  }
  sessionStorage.setItem('teamSpace_searchState_' + searchParams.spaceId, JSON.stringify(state))
}

// 从 sessionStorage 恢复状态
const restoreSearchState = () => {
  const raw = sessionStorage.getItem('teamSpace_searchState_' + searchParams.spaceId)
  if (!raw) return
  try {
    const state = JSON.parse(raw)
    searchParams.searchText = state.searchText || ''
    searchParams.current = state.current || 1
    searchParams.pageSize = state.pageSize || 12
    selectedCategory.value = state.category || 'all'
    if (Array.isArray(state.tags) && tagList.value.length > 0) {
      // 确保selectedTagList已经初始化并且长度匹配
      if (state.tags.length === tagList.value.length) {
        selectedTagList.value = state.tags
      } else if (state.tags.length < tagList.value.length) {
        // 如果保存的标签数量少于当前标签数量，填充剩余为false
        selectedTagList.value = [
          ...state.tags,
          ...new Array(tagList.value.length - state.tags.length).fill(false),
        ]
      } else {
        // 如果保存的标签数量多于当前标签数量，截取到当前长度
        selectedTagList.value = state.tags.slice(0, tagList.value.length)
      }
    }
    if (state.beginTime && state.endTime) {
      const start = dayjs(state.beginTime)
      const end = dayjs(state.endTime)
      dateRange.value = [start, end] as any
      searchParams.beginTime = start.toISOString()
      searchParams.endTime = end.toISOString()
    }
  } catch (e) {
    // ignore parse error
  }
}

// 重置筛选
const doReset = () => {
  searchParams.searchText = ''
  selectedCategory.value = 'all'
  selectedTagList.value = selectedTagList.value.map(() => false)
  dateRange.value = null
  searchParams.beginTime = undefined
  searchParams.endTime = undefined
  searchParams.current = 1
  persistSearchState()
  fetchData()
}

// 离开页面前持久化一次，避免未点击搜索导致状态丢失
onBeforeUnmount(() => {
  persistSearchState()
})

// 初始化页面数据
const initPageData = async () => {
  // 检查URL参数中是否有showSpaceId
  showSpaceId.value = route.query.showSpaceId === 'true'

  // 重置搜索条件
  searchParams.searchText = ''
  searchParams.current = 1
  searchParams.pageSize = 12
  searchParams.beginTime = undefined
  searchParams.endTime = undefined
  selectedCategory.value = 'all'
  dateRange.value = null

  // 重置空间信息和权限状态
  spaceInfo.value = null
  hasEditPermission.value = false
  dataList.value = []
  total.value = 0

  await getTagCategoryOptions()
  await getSpaceLevelList()

  // 恢复搜索条件（必须在getTagCategoryOptions之后调用）
  restoreSearchState()

  await fetchSpaceInfo()
}

// 监听路由参数变化
watch(
  () => route.params.id,
  async (newSpaceId, oldSpaceId) => {
    if (newSpaceId && newSpaceId !== oldSpaceId) {
      await initPageData()
    }
  },
)

// 页面加载时获取数据
onMounted(async () => {
  await initPageData()
})
</script>

<style scoped>
#spaceDetailPage {
  margin-bottom: 16px;
  padding: 0 16px;
}

#spaceDetailPage .space-info {
  margin-bottom: 32px;
}

#spaceDetailPage .search-and-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  gap: 16px;
}

#spaceDetailPage .search-bar {
  flex: 1;
  max-width: 480px;
  margin: 0;
}

#spaceDetailPage .action-buttons {
  flex-shrink: 0;
}

/* 按钮组布局优化 */
.button-group {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 100%;
}

.spacer {
  flex: 1;
  min-width: 20px;
}

.primary-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.action-buttons {
  margin-top: 16px;
  margin-bottom: 16px;
}

/* 响应式布局优化 */
@media (max-width: 768px) {
  .button-group {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .spacer {
    display: none;
  }

  .primary-actions {
    justify-content: stretch;
    gap: 8px;
  }

  .reset-btn,
  .upload-btn,
  .batch-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (min-width: 769px) and (max-width: 1024px) {
  .button-group {
    max-width: 100%;
  }

  .spacer {
    min-width: 10px;
  }
}

/* 按钮美化样式 */
.reset-btn {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border: 1px solid #e1e8ed;
  color: #5a6c7d;
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.reset-btn:hover {
  background: linear-gradient(135deg, #e8eaf0 0%, #b8c6d9 100%);
  border-color: #a8b8cc;
  color: #3d5366;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.reset-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.upload-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  position: relative;
  overflow: hidden;
}

.upload-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.upload-btn:hover::before {
  left: 100%;
}

.upload-btn:hover {
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.upload-btn:active {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.batch-btn {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  border: none;
  color: #fff;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(250, 112, 154, 0.4);
}

.batch-btn:hover {
  background: linear-gradient(135deg, #e86088 0%, #fccf30 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(250, 112, 154, 0.5);
}

.batch-btn:active {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(250, 112, 154, 0.4);
}

.manager-btn {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  color: #fff;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(240, 147, 251, 0.4);
}

.manager-btn:hover {
  background: linear-gradient(135deg, #e084e9 0%, #e44e5f 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(240, 147, 251, 0.5);
}

.manager-btn:active {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(240, 147, 251, 0.4);
}

/* 按钮图标样式 */
.reset-btn .anticon,
.upload-btn .anticon,
.batch-btn .anticon,
.manager-btn .anticon {
  font-size: 16px;
  margin-right: 6px;
}

/* 响应式优化 */
@media (max-width: 768px) {
  .reset-btn,
  .upload-btn,
  .batch-btn,
  .manager-btn {
    font-size: 14px;
    padding: 8px 16px;
  }

  .reset-btn .anticon,
  .upload-btn .anticon,
  .batch-btn .anticon,
  .manager-btn .anticon {
    font-size: 14px;
    margin-right: 4px;
  }
}

/* 筛选区域整体样式 */
.filter-section {
  margin-bottom: 32px;
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #f0f0f0;
}

/* 分类标签美化 */
.category-tabs {
  margin-bottom: 24px;
}

.category-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 0;
  background: #fafafa;
  border-radius: 8px;
  padding: 4px;
}

.category-tabs :deep(.ant-tabs-tab) {
  padding: 8px 16px;
  margin: 0;
  border: none;
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
  color: #666;
}

.category-tabs :deep(.ant-tabs-tab:hover) {
  background: #f0f0f0;
  color: #1890ff;
}

.category-tabs :deep(.ant-tabs-tab-active) {
  background: #b3e5fc;
  color: #fff;
  box-shadow: 0 2px 8px rgba(179, 229, 252, 0.3);
}

.category-tabs :deep(.ant-tabs-ink-bar) {
  display: none;
}

.category-tabs :deep(.ant-tabs-nav::before) {
  display: none;
}

/* 标签栏美化 */
.tag-bar {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f0f0;
}

.tag-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e8e8e8;
}

.tag-label {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.tag-count {
  background: #b3e5fc;
  color: #fff;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.tag-container {
  min-height: 40px;
}

/* 自定义标签样式 */
.custom-tag {
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 16px;
  padding: 4px 12px;
  margin: 4px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 13px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  user-select: none;
}

.custom-tag:hover {
  border-color: #b3e5fc;
  color: #b3e5fc;
  background: #b3e5fc;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(179, 229, 252, 0.2);
}

.custom-tag.ant-tag-checkable-checked {
  background: #b3e5fc;
  border-color: #b3e5fc;
  color: #fff;
  box-shadow: 0 2px 8px rgba(179, 229, 252, 0.3);
}

.custom-tag.ant-tag-checkable-checked:hover {
  background: #b3e5fc;
  border-color: #b3e5fc;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(179, 229, 252, 0.4);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .filter-section {
    padding: 16px;
    margin-bottom: 24px;
  }

  .category-tabs :deep(.ant-tabs-tab) {
    padding: 6px 12px;
    font-size: 13px;
  }

  .tag-bar {
    padding: 12px;
  }

  .custom-tag {
    padding: 3px 10px;
    font-size: 12px;
    margin: 2px;
  }
}

/* 动画效果 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.filter-section {
  animation: fadeInUp 0.6s ease-out;
}

/* 空状态提示 */
.tag-container:empty::after {
  content: '暂无标签可选';
  color: #999;
  font-size: 14px;
  font-style: italic;
}

#spaceDetailPage .progress-section {
  margin-top: 20px;
}

#spaceDetailPage .progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 500;
}

#spaceDetailPage .progress-section:last-child {
  margin-top: 24px;
}

#spaceDetailPage .picture-list-container {
  margin-top: 32px;
}
</style>
