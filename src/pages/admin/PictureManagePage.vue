<template>
  <div id="pictureManagePage">
    <a-flex justify="space-between">
      <h2>图片管理</h2>
      <a-space>
        <a-button type="primary" href="/add_picture" target="_blank">+ 创建图片</a-button>
        <a-button type="primary" href="/add_picture/batch" target="_blank" ghost
          >+ 批量创建图片</a-button
        >
      </a-space>
    </a-flex>
    <div style="margin-bottom: 16px" />
    <!-- 搜索表单 -->
    <a-form layout="inline" :model="searchParams" @finish="doSearch">
      <a-form-item label="关键词">
        <a-input
          v-model:value="searchParams.searchText"
          placeholder="从名称和简介搜索"
          allow-clear
        />
      </a-form-item>
      <a-form-item label="类型">
        <a-input v-model:value="searchParams.category" placeholder="请输入类型" allow-clear />
      </a-form-item>
      <a-form-item label="标签">
        <a-select
          v-model:value="searchParams.tags"
          mode="tags"
          placeholder="请输入标签"
          style="min-width: 180px"
          allow-clear
        />
      </a-form-item>
      <a-form-item name="reviewStatus" label="审核状态">
        <a-select
          v-model:value="searchParams.reviewStatus"
          style="min-width: 180px"
          placeholder="请选择审核状态"
          :options="PIC_REVIEW_STATUS_OPTIONS"
          allow-clear
        />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" html-type="submit">搜索</a-button>
      </a-form-item>
    </a-form>
    <div style="margin-bottom: 16px" />
    <!-- 表格 -->
    <a-table
      :columns="columns"
      :data-source="dataList"
      :pagination="pagination"
      @change="doTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'url'">
          <a-image :src="record.url" :width="120" />
        </template>
        <template v-if="column.dataIndex === 'introduction'">
          {{ record.introduction || '暂无简介' }}
        </template>
        <template v-if="column.dataIndex === 'category'">
          {{ record.category || '默认' }}
        </template>
        <template v-if="column.dataIndex === 'tags'">
          <a-space wrap>
            <a-tag v-for="tag in JSON.parse(record.tags || '[]')" :key="tag">
              {{ tag }}
            </a-tag>
          </a-space>
        </template>
        <template v-if="column.dataIndex === 'picInfo'">
          <div>格式：{{ record.picFormat || '未知' }}</div>
          <div>宽度：{{ record.picWidth || '未知' }}</div>
          <div>高度：{{ record.picHeight || '未知' }}</div>
          <div>宽高比：{{ record.picScale || '未知' }}</div>
          <div>大小：{{ record.picSize ? (record.picSize / 1024).toFixed(2) + 'KB' : '未知' }}</div>
        </template>
        <template v-if="column.dataIndex === 'reviewMessage'">
          <div>审核状态：{{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] }}</div>
          <div>审核信息：{{ record.reviewMessage }}</div>
          <div>审核人：{{ record.reviewerId }}</div>
          <div v-if="record.reviewTime">
            审核时间：{{ dayjs(record.reviewTime).format('YYYY-MM-DD HH:mm:ss') }}
          </div>
        </template>
        <template v-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-if="column.dataIndex === 'editTime'">
          {{ dayjs(record.editTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space wrap>
            <a-button
              v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.PASS"
              type="link"
              @click="handleReview(record, PIC_REVIEW_STATUS_ENUM.PASS)"
            >
              通过
            </a-button>
            <a-button
              v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.REJECT"
              type="link"
              danger
              @click="handleReview(record, PIC_REVIEW_STATUS_ENUM.REJECT)"
            >
              拒绝
            </a-button>
            <a-button type="link" :href="`/add_picture?id=${record.id}`" target="_blank">
              编辑
            </a-button>
            <a-button danger @click="confirmDelete(record)">删除</a-button>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>
<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { deletePicture, reviewPicture, searchPicture } from '@/api/pictureController.ts'
import { message, Modal } from 'ant-design-vue'
import {
  PIC_REVIEW_STATUS_ENUM,
  PIC_REVIEW_STATUS_MAP,
  PIC_REVIEW_STATUS_OPTIONS,
} from '@/constants/picture.ts'
import dayjs from 'dayjs'

const columns = [
  {
    title: 'id',
    dataIndex: 'id',
    width: 80,
  },
  {
    title: '图片',
    dataIndex: 'url',
  },
  {
    title: '名称',
    dataIndex: 'name',
  },
  {
    title: '简介',
    dataIndex: 'introduction',
    ellipsis: true,
  },
  {
    title: '类型',
    dataIndex: 'category',
  },
  {
    title: '标签',
    dataIndex: 'tags',
  },
  {
    title: '图片信息',
    dataIndex: 'picInfo',
  },
  {
    title: '用户 id',
    dataIndex: 'userId',
    width: 80,
  },
  {
    title: '空间 id',
    dataIndex: 'spaceId',
    width: 80,
  },
  {
    title: '审核信息',
    dataIndex: 'reviewMessage',
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
  },
  {
    title: '编辑时间',
    dataIndex: 'editTime',
  },
  {
    title: '操作',
    key: 'action',
  },
]

// 定义数据
const dataList = ref<API.Picture[]>([])
const total = ref(0)

// 搜索条件
const searchParams = reactive({
  searchText: '',
  category: '',
  tags: [],
  reviewStatus: undefined as number | undefined,
})

// 分页参数
const paginationParams = reactive({
  current: 1,
  pageSize: 10,
})

// 获取数据
const fetchData = async () => {
  try {
    const res = await searchPicture({
      ...searchParams,
      current: paginationParams.current,
      pageSize: paginationParams.pageSize,
    })
    if (res.data.code === 0) {
      dataList.value = res.data.data ?? []

      // 处理总数
      if (res.data.total !== undefined && res.data.total !== null) {
        // 后端返回了总数，直接使用
        total.value = res.data.total
      } else {
        // 后端没有返回总数，根据当前页数据量估算
        const currentDataLength = dataList.value.length
        if (currentDataLength < paginationParams.pageSize) {
          // 当前页数据不足一页，说明是最后一页
          total.value =
            (paginationParams.current - 1) * paginationParams.pageSize + currentDataLength
        } else {
          // 当前页数据满一页，估算总数（至少还有下一页）
          total.value = paginationParams.current * paginationParams.pageSize
        }
      }
    } else {
      message.error('获取数据失败：' + (res.data.message || '未知错误'))
      dataList.value = []
      total.value = 0
    }
  } catch (error: any) {
    message.error('获取数据失败：' + (error?.message || '网络错误'))
    dataList.value = []
    total.value = 0
  }
}

// 页面加载时获取数据，请求一次
onMounted(() => {
  fetchData()
})

// 分页参数
const pagination = computed(() => {
  return {
    current: paginationParams.current,
    pageSize: paginationParams.pageSize,
    total: total.value,
    showSizeChanger: true,
    showQuickJumper: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    showTotal: (total: number, range: [number, number]) =>
      `第 ${range[0]}-${range[1]} 条/共 ${total} 条`,
    onChange: (page: number, pageSize: number) => {
      paginationParams.current = page
      paginationParams.pageSize = pageSize
      fetchData()
    },
    onShowSizeChange: (current: number, size: number) => {
      paginationParams.current = 1 // 改变每页条数时回到第一页
      paginationParams.pageSize = size
      fetchData()
    },
  }
})

// 表格变化之后，重新获取数据
const doTableChange = (page: any) => {
  paginationParams.current = page.current
  paginationParams.pageSize = page.pageSize
  fetchData()
}

// 搜索数据
const doSearch = () => {
  // 重置页码
  paginationParams.current = 1
  fetchData()
}

// 确认删除
const confirmDelete = (record: API.Picture) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除图片"${record.name || '未命名'}"吗？此操作不可撤销。`,
    okText: '确认删除',
    okType: 'danger',
    cancelText: '取消',
    onOk() {
      return doDelete(record.id)
    },
  })
}

// 删除数据
const doDelete = async (id: bigint) => {
  if (!id) {
    return
  }
  try {
    const res = await deletePicture({ picId: id })
    if (res.data.code === 0) {
      message.success('删除成功')
      // 刷新数据，如果当前页没有数据了，回到上一页
      const currentPageDataCount = dataList.value.length
      if (currentPageDataCount === 1 && paginationParams.current > 1) {
        paginationParams.current -= 1
      }
      fetchData()
    } else {
      message.error('删除失败：' + (res.data.message || '未知错误'))
    }
  } catch (error: any) {
    message.error('删除失败：' + (error?.message || '网络错误'))
  }
}

// 审核图片
const handleReview = async (record: API.Picture, reviewStatus: number) => {
  const reviewMessage =
    reviewStatus === PIC_REVIEW_STATUS_ENUM.PASS ? '管理员审批通过' : '管理员审批拒绝'

  try {
    // 调用审核接口，传递正确的参数
    const res = await reviewPicture({
      id: record.id,
      reviewStatus: reviewStatus,
      reviewMessage: reviewMessage,
    })
    if (res.data.code === 0) {
      message.success(`审核操作成功：${reviewMessage}`)
      // 重新获取列表数据
      fetchData()
    } else {
      message.error('审核操作失败：' + (res.data.message || '未知错误'))
    }
  } catch (error: any) {
    message.error('审核操作失败：' + (error?.message || '网络错误'))
  }
}
</script>
