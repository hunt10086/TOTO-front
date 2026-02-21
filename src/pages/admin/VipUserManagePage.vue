<template>
  <div id="vipUserManagePage">
    <!-- 操作栏 -->
    <div class="action-bar">
      <a-space>
        <a-button type="primary" @click="fetchData">
          <template #icon>
            <ReloadOutlined />
          </template>
          刷新
        </a-button>
        <a-radio-group v-model:value="filterType" @change="handleFilterChange">
          <a-radio-button value="all">全部VIP用户</a-radio-button>
          <a-radio-button value="valid">有效VIP用户</a-radio-button>
        </a-radio-group>
      </a-space>
    </div>

    <div style="margin-bottom: 16px" />

    <!-- 统计信息 -->
    <a-row :gutter="16" style="margin-bottom: 16px">
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="总VIP用户数" :value="totalVipUsers" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="有效VIP用户数" :value="validVipUsers" />
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card size="small">
          <a-statistic title="过期VIP用户数" :value="expiredVipUsers" />
        </a-card>
      </a-col>
    </a-row>

    <!-- 表格 -->
    <a-table
      :columns="columns"
      :data-source="dataList"
      :loading="loading"
      :pagination="false"
      :scroll="{ x: 1200 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'userAvatar'">
          <a-avatar :src="record.userAvatar" :size="40">
            {{ record.userName?.charAt(0) || 'U' }}
          </a-avatar>
        </template>
        <template v-else-if="column.dataIndex === 'vipLevel'">
          <a-tag :color="getVipLevelColor(record.vipLevel)"> VIP{{ record.vipLevel }} </a-tag>
        </template>
        <template v-else-if="column.dataIndex === 'isExpired'">
          <a-tag :color="record.isExpired ? 'red' : 'green'">
            {{ record.isExpired ? '已过期' : '有效' }}
          </a-tag>
        </template>
        <template v-else-if="column.dataIndex === 'remainingDays'">
          <span :class="getRemainingDaysClass(record.remainingDays, record.isExpired)">
            {{ formatRemainingDays(record.remainingDays, record.isExpired) }}
          </span>
        </template>
        <template v-else-if="column.dataIndex === 'startTime'">
          {{ dayjs(record.startTime).format('YYYY-MM-DD HH:mm') }}
        </template>
        <template v-else-if="column.dataIndex === 'expireTime'">
          {{ dayjs(record.expireTime).format('YYYY-MM-DD HH:mm') }}
        </template>
        <template v-else-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm') }}
        </template>
      </template>
    </a-table>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { ReloadOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { getAllVipUsers, getValidVipUsers } from '@/api/vipController'

const columns = [
  {
    title: 'ID',
    dataIndex: 'userId',
    width: 80,
    fixed: 'left',
  },
  {
    title: '头像',
    dataIndex: 'userAvatar',
    width: 80,
  },
  {
    title: '用户名',
    dataIndex: 'userName',
    width: 120,
  },
  {
    title: '账号',
    dataIndex: 'userAccount',
    width: 120,
  },
  {
    title: 'VIP等级',
    dataIndex: 'vipLevel',
    width: 100,
  },
  {
    title: '状态',
    dataIndex: 'isExpired',
    width: 80,
  },
  {
    title: '剩余天数',
    dataIndex: 'remainingDays',
    width: 100,
  },
  {
    title: '开始时间',
    dataIndex: 'startTime',
    width: 150,
  },
  {
    title: '到期时间',
    dataIndex: 'expireTime',
    width: 150,
  },
  {
    title: '注册时间',
    dataIndex: 'createTime',
    width: 150,
  },
]

// 数据状态
const dataList = ref<API.VipUserInfoVO[]>([])
const loading = ref(false)
const filterType = ref<'all' | 'valid'>('all')

// 统计数据
const totalVipUsers = computed(() => {
  return allVipUsers.value.length
})

const validVipUsers = computed(() => {
  return allVipUsers.value.filter((user) => !user.isExpired).length
})

const expiredVipUsers = computed(() => {
  return allVipUsers.value.filter((user) => user.isExpired).length
})

// 存储所有VIP用户数据用于统计
const allVipUsers = ref<API.VipUserInfoVO[]>([])

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    // 总是获取所有VIP用户用于统计
    const allRes = await getAllVipUsers()
    if (allRes.data.code === 0) {
      allVipUsers.value = allRes.data.data ?? []
    }

    // 根据筛选类型获取显示数据
    let res
    if (filterType.value === 'valid') {
      res = await getValidVipUsers()
    } else {
      res = allRes
    }

    if (res.data.code === 0) {
      dataList.value = res.data.data ?? []
    } else {
      message.error('获取VIP用户数据失败：' + (res.data.message || '未知错误'))
      dataList.value = []
    }
  } catch (error: any) {
    message.error('获取VIP用户数据失败：' + (error?.message || '网络错误'))
    dataList.value = []
    allVipUsers.value = []
  } finally {
    loading.value = false
  }
}

// 处理筛选变化
const handleFilterChange = () => {
  fetchData()
}

// 获取VIP等级颜色
const getVipLevelColor = (level: number) => {
  const colors = {
    1: 'blue',
    2: 'purple',
    3: 'gold',
    4: 'red',
    5: 'magenta',
  }
  return colors[level as keyof typeof colors] || 'default'
}

// 获取剩余天数样式类
const getRemainingDaysClass = (days: number, isExpired: boolean) => {
  if (isExpired) return 'expired-text'
  if (days <= 7) return 'warning-text'
  if (days <= 30) return 'caution-text'
  return 'normal-text'
}

// 格式化剩余天数显示
const formatRemainingDays = (days: number, isExpired: boolean) => {
  if (isExpired) return '已过期'
  if (days < 0) return '已过期'
  if (days === 0) return '今日到期'
  return `${days}天`
}

// 页面加载时获取数据
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.expired-text {
  color: #ff4d4f;
  font-weight: 500;
}

.warning-text {
  color: #ff7a45;
  font-weight: 500;
}

.caution-text {
  color: #faad14;
  font-weight: 500;
}

.normal-text {
  color: #52c41a;
  font-weight: 500;
}

:deep(.ant-table-thead > tr > th) {
  background-color: #fafafa;
  font-weight: 600;
}

:deep(.ant-statistic-title) {
  font-size: 14px;
  color: #666;
}

:deep(.ant-statistic-content) {
  font-size: 20px;
  font-weight: 600;
}
</style>
