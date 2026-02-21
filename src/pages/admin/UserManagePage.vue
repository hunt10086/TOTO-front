<template>
  <div id="userManagePage">
    <!-- 搜索表单 -->
    <a-form layout="inline" :model="searchParams" @finish="doSearch">
      <a-form-item label="账号">
        <a-input
          v-model:value="searchParams.userAccount"
          placeholder="输入账号"
          allow-clear
          @clear="clearSearch"
        />
      </a-form-item>
      <a-form-item label="用户名">
        <a-input
          v-model:value="searchParams.userName"
          placeholder="输入用户名"
          allow-clear
          @clear="clearSearch"
        />
      </a-form-item>
      <a-form-item>
        <a-space>
          <a-button type="primary" html-type="submit">搜索</a-button>
          <a-button @click="clearSearch">清空</a-button>
        </a-space>
      </a-form-item>
    </a-form>
    <div style="margin-bottom: 16px" />
    <!-- 表格 -->
    <a-table :columns="columns" :data-source="dataList" :pagination="pagination">
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'userAvatar'">
          <a-image :src="record.userAvatar" :width="120" />
        </template>
        <template v-if="column.dataIndex === 'userProfile'">
          {{ record.userProfile || '暂无简介' }}
        </template>
        <template v-else-if="column.dataIndex === 'userRole'">
          <div v-if="record.userRole === 'admin'">
            <a-tag color="green">管理员</a-tag>
          </div>
          <div v-else>
            <a-tag color="blue">普通用户</a-tag>
          </div>
        </template>
        <template v-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-button danger @click="confirmDelete(record)">删除</a-button>
        </template>
      </template>
    </a-table>
  </div>
</template>
<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import dayjs from 'dayjs'
import { deleteUser, search, getUserList } from '@/api/userController.ts'

const columns = [
  {
    title: 'id',
    dataIndex: 'id',
  },
  {
    title: '账号',
    dataIndex: 'userAccount',
  },
  {
    title: '用户名',
    dataIndex: 'userName',
  },
  {
    title: '头像',
    dataIndex: 'userAvatar',
  },
  {
    title: '简介',
    dataIndex: 'userProfile',
  },
  {
    title: '用户角色',
    dataIndex: 'userRole',
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
  },
  {
    title: '操作',
    key: 'action',
  },
]

// 定义数据
const dataList = ref([])
const total = ref(0)

// 搜索条件
const searchParams = reactive({
  userAccount: '',
  userName: '',
})

// 分页参数
const paginationParams = reactive({
  current: 1,
  pageSize: 10,
})

// 获取数据
const fetchData = async () => {
  try {
    let res
    // 判断是否有搜索条件
    const hasSearchCondition = searchParams.userAccount || searchParams.userName

    if (hasSearchCondition) {
      // 有搜索条件时使用search接口
      res = await search({
        ...searchParams,
        current: paginationParams.current,
        pageSize: paginationParams.pageSize,
      })
    } else {
      // 无搜索条件时使用getUserList接口
      res = await getUserList({
        current: paginationParams.current,
        pageSize: paginationParams.pageSize,
      })
    }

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

// 搜索数据
const doSearch = () => {
  // 重置页码到第一页
  paginationParams.current = 1
  fetchData()
}

// 清空搜索条件
const clearSearch = () => {
  searchParams.userAccount = ''
  searchParams.userName = ''
  paginationParams.current = 1
  fetchData()
}

// 确认删除
const confirmDelete = (record: API.User) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除用户"${record.userName || record.userAccount || '未命名'}"吗？此操作不可撤销。`,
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
    const res = await deleteUser({ userId: id })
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
</script>
