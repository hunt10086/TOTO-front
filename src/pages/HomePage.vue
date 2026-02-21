<template>
  <div id="homePage">
    <!-- 搜索框 -->
    <div class="search-bar enhanced">
      <a-space direction="vertical" style="width: 100%">
        <a-input-search
          v-model:value="searchParams.searchText"
          placeholder="从海量图片中搜索"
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
        <a-space
          style="display: flex; justify-content: space-between; align-items: center; width: 100%"
        >
          <span style="color: #888">按名称/标签搜索，支持按日期范围筛选</span>
          <a-space>
            <a-button @click="doReset">重置</a-button>
            <a-button type="primary" @click="goToAddPicture"> 上传图片 </a-button>
          </a-space>
        </a-space>
      </a-space>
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
    <!-- 图片列表 -->
    <PictureList :dataList="dataList" :loading="loading" :fromHome="true" />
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
import { onMounted, reactive, ref, onBeforeUnmount } from 'vue'
import dayjs from 'dayjs'
import { listPictureTagCategory, searchPictureVo } from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import PictureList from '@/components/PictureList.vue'
import { useRouter } from 'vue-router'

// 定义数据
const dataList = ref([])
const total = ref(0)
const loading = ref(true)

// 从localStorage恢复分页设置
const getStoredPageSize = () => {
  const stored = localStorage.getItem('homePage_pageSize')
  return stored ? parseInt(stored) : 12
}

const getStoredCurrentPage = () => {
  const stored = localStorage.getItem('homePage_current')
  return stored ? parseInt(stored) : 1
}

// 搜索条件
const searchParams = reactive<API.PictureQueryRequest>({
  current: getStoredCurrentPage(),
  pageSize: getStoredPageSize(),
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
    searchParams.beginTime = values[0].toISOString()
    searchParams.endTime = values[1].toISOString()
  }
  doSearch()
}

// 持久化搜索状态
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
  localStorage.setItem('home_searchState', JSON.stringify(state))
}

// 恢复搜索状态
const restoreSearchState = () => {
  const raw = localStorage.getItem('home_searchState')
  if (!raw) return
  try {
    const state = JSON.parse(raw)
    searchParams.searchText = state.searchText || ''
    searchParams.current = state.current || getStoredCurrentPage()
    searchParams.pageSize = state.pageSize || getStoredPageSize()
    selectedCategory.value = state.category || 'all'
    if (Array.isArray(state.tags) && state.tags.length === selectedTagList.value.length) {
      selectedTagList.value = state.tags
    }
    if (state.beginTime && state.endTime) {
      const start = dayjs(state.beginTime)
      const end = dayjs(state.endTime)
      dateRange.value = [start, end] as any
      searchParams.beginTime = start.toISOString()
      searchParams.endTime = end.toISOString()
    }
  } catch (e) {
    // ignore
  }
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  // 转换搜索参数，包含分页参数
  const params = {
    ...searchParams,
    tags: [] as string[],
  }
  if (selectedCategory.value !== 'all') {
    params.category = selectedCategory.value
  }
  // [true, false, false] => ['java']
  selectedTagList.value.forEach((useTag, index) => {
    if (useTag) {
      params.tags.push(tagList.value[index])
    }
  })
  const res = await searchPictureVo(params)
  if (res.data.code === 0 && res.data.data) {
    dataList.value = res.data.data ?? []
    // 注意：这里需要根据后端实际返回的数据结构来设置total
    // 如果后端返回分页信息，应该从响应中获取total
    // 目前暂时使用一个估算值，实际需要后端提供总数
    const currentPageSize = res.data.data?.length ?? 0
    if (currentPageSize < (searchParams.pageSize ?? 0)) {
      // 如果当前页数据少于页面大小，说明是最后一页
      total.value =
        ((searchParams.current ?? 0) - 1) * (searchParams.pageSize ?? 0) + currentPageSize
    } else {
      // 否则估算还有更多数据
      total.value = (searchParams.current ?? 0) * (searchParams.pageSize ?? 0) + 1
    }
  } else {
    message.error('获取数据失败，' + res.data.message)
  }
  loading.value = false
}

const router = useRouter()
const goToAddPicture = () => {
  router.push('/add_picture')
}

// 页面加载时获取数据，请求一次
onMounted(() => {
  restoreSearchState()
  fetchData()
  // 离开页面前持久化一次，避免状态丢失
  onBeforeUnmount(() => {
    persistSearchState()
  })
})

// 分页参数
const onPageChange = (page: number, pageSize: number) => {
  searchParams.current = page
  searchParams.pageSize = pageSize

  // 保存分页设置到localStorage
  localStorage.setItem('homePage_current', page.toString())
  localStorage.setItem('homePage_pageSize', pageSize.toString())

  // 服务端分页：重新请求数据
  persistSearchState()
  fetchData()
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

// 搜索
const doSearch = () => {
  // 重置搜索条件
  searchParams.current = 1

  // 保存当前页到localStorage（搜索时重置为第一页）
  localStorage.setItem('homePage_current', '1')

  // 持久化当前搜索状态
  persistSearchState()
  fetchData()
}

// 标签和分类列表
const categoryList = ref<string[]>([])
const selectedCategory = ref<string>('all')
const tagList = ref<string[]>([])
const selectedTagList = ref<boolean[]>([])

/**
 * 获取标签和分类选项
 * @param values
 */
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    tagList.value = res.data.data.tagList ?? []
    categoryList.value = res.data.data.categoryList ?? []
  } else {
    message.error('获取标签分类列表失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})
</script>

<style scoped>
#homePage {
  margin-bottom: 12px;
}

#homePage .search-bar {
  max-width: 720px;
  margin: 0 auto 12px;
}

#homePage .search-bar.enhanced {
  background: #fff;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

:deep(.ant-picker) {
  width: 100%;
}

/* 筛选区域整体样式 */
.filter-section {
  margin-bottom: 16px;
  background: #fff;
  border-radius: 10px;
  padding: 16px 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #f0f0f0;
}

/* 分类标签美化 */
.category-tabs {
  margin-bottom: 16px;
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
  padding: 12px;
  border: 1px solid #f0f0f0;
}

.tag-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 6px;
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
    padding: 12px;
    margin-bottom: 12px;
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
</style>
