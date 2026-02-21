<template>
  <div id="globalSider">
    <a-layout-sider
      v-if="loginUserStore.loginUser.id"
      width="200"
      breakpoint="lg"
      collapsed-width="0"
    >
      <a-menu
        v-model:selectedKeys="current"
        mode="inline"
        :items="menuItems"
        @click="doMenuClick"
      />
    </a-layout-sider>
  </div>
</template>
<script lang="ts" setup>
import { computed, h, ref, watchEffect } from 'vue'
import { PictureOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { SPACE_TYPE_ENUM } from '@/constants/space.ts'
import { getTeamSpace } from '@/api/spaceController'

const loginUserStore = useLoginUserStore()

// 固定的菜单列表
const fixedMenuItems = [
  {
    key: '/',
    icon: () => h(PictureOutlined),
    label: '公共图库',
  },
  {
    key: '/my_space',
    label: '我的空间',
    icon: () => h(UserOutlined),
  },
  {
    key: '/add_space?type=' + SPACE_TYPE_ENUM.TEAM,
    label: '创建团队',
    icon: () => h(TeamOutlined),
  },
]

const teamSpaceList = ref<unknown[]>([])
const menuItems = computed(() => {
  // 如果用户没有团队空间，则只展示固定菜单
  if (teamSpaceList.value.length < 1) {
    return fixedMenuItems
  }
  // 如果用户有团队空间，则展示固定菜单和团队空间菜单
  // 展示团队空间分组
  const teamSpaceSubMenus = teamSpaceList.value.map((space) => {
    return {
      key: '/team/' + space.id,
      label: space?.spaceName,
      icon: () => h(UserOutlined),
    }
  })
  // 使用 subMenu 而不是 group 来更好地显示
  const teamSpaceMenuGroup = {
    key: 'teamSpace',
    label: '我的团队',
    icon: () => h(TeamOutlined),
    children: teamSpaceSubMenus,
  }
  return [...fixedMenuItems, teamSpaceMenuGroup]
})

// 加载团队空间列表
const fetchTeamSpaceList = async () => {
  try {
    const res = await getTeamSpace()
    if (res.data.code === 0 && res.data.data) {
      teamSpaceList.value = res.data.data
    } else {
      teamSpaceList.value = []
    }
  } catch {
    teamSpaceList.value = []
  }
}

/**
 * 监听变量，改变时触发数据的重新加载
 */
watchEffect(() => {
  // 登录才加载
  if (loginUserStore.loginUser && loginUserStore.loginUser.id) {
    fetchTeamSpaceList()
  }
})

const router = useRouter()
// 当前要高亮的菜单项
const current = ref<string[]>([])
// 监听路由变化，更新高亮菜单项
router.afterEach((to) => {
  let selectedKey = to.path
  // 修复我的空间高亮
  if (
    to.path.startsWith('/space/') ||
    (to.path === '/add_space' && to.query?.type !== String(SPACE_TYPE_ENUM.TEAM))
  ) {
    selectedKey = '/my_space'
  }
  // 修复创建团队高亮
  if (to.path === '/add_space' && to.query?.type === String(SPACE_TYPE_ENUM.TEAM)) {
    selectedKey = '/add_space?type=' + SPACE_TYPE_ENUM.TEAM
  }
  current.value = [selectedKey]
})

// 路由跳转事件
const doMenuClick = ({ key }: { key: string }) => {
  // 检查key中是否包含查询参数
  if (key.includes('?')) {
    const [path, queryString] = key.split('?')
    const params = new URLSearchParams(queryString)
    const query: Record<string, string> = {}
    for (const [key, value] of params.entries()) {
      query[key] = value
    }
    router.push({ path, query })
  } else {
    router.push(key)
  }
}
</script>

<style scoped>
#globalSider .ant-layout-sider {
  background: #fff;
}

/* 响应不同背景主题 */
body.bg-forest-green #globalSider .ant-layout-sider {
  background: linear-gradient(
    180deg,
    rgba(77, 185, 157, 0.9) 0%,
    rgba(109, 117, 119, 0.9) 100%
  ) !important;
  backdrop-filter: blur(15px) !important;
  border-right: 2px solid rgba(255, 255, 255, 0.2) !important;
  box-shadow: 2px 0 20px rgba(102, 217, 181, 0.1) !important;
}

body.bg-forest-green #globalSider .ant-menu {
  background: transparent !important;
}

body.bg-forest-green #globalSider .ant-menu-item {
  color: rgba(255, 255, 255, 0.7) !important;
  border-radius: 6px !important;
  margin: 4px 8px !important;
}

body.bg-forest-green #globalSider .ant-menu-item:hover {
  background: rgba(102, 217, 181, 0.15) !important;
  color: #66d9b5 !important;
  box-shadow: 0 2px 10px rgba(102, 217, 181, 0.2) !important;
}

body.bg-forest-green #globalSider .ant-menu-item-selected {
  background: rgba(102, 217, 181, 0.25) !important;
  color: #66d9b5 !important;
  box-shadow: 0 2px 15px rgba(102, 217, 181, 0.3) !important;
}

body.bg-natural-style #globalSider .ant-layout-sider {
  background: rgba(157, 193, 131, 0.8) !important;
  border-right: 1px solid #a89f91 !important;
  backdrop-filter: blur(10px);
}

body.bg-natural-style #globalSider .ant-menu {
  background: transparent !important;
  color: #4b4b4b !important;
}

body.bg-natural-style #globalSider .ant-menu-item {
  color: #4b4b4b !important;
}

body.bg-natural-style #globalSider .ant-menu-item:hover {
  background: rgba(255, 255, 255, 0.3) !important;
  color: #003366 !important;
}

body.bg-natural-style #globalSider .ant-menu-item-selected {
  background: rgba(255, 255, 255, 0.5) !important;
  color: #003366 !important;
  border-right: 3px solid #003366 !important;
}

body.bg-white #globalSider .ant-layout-sider {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.95) 0%,
    rgba(245, 245, 245, 0.95) 100%
  ) !important;
  backdrop-filter: blur(10px) !important;
  border-right: 1px solid rgba(0, 0, 0, 0.1) !important;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1) !important;
}

body.bg-white #globalSider .ant-menu {
  background: transparent !important;
}

body.bg-white #globalSider .ant-menu-item {
  color: #4b4b4b !important;
  border-radius: 6px !important;
  margin: 4px 8px !important;
}

body.bg-white #globalSider .ant-menu-item:hover {
  background: rgba(0, 0, 0, 0.05) !important;
  color: #003366 !important;
}

body.bg-white #globalSider .ant-menu-item-selected {
  background: rgba(0, 51, 102, 0.1) !important;
  color: #003366 !important;
  box-shadow: 0 2px 10px rgba(0, 51, 102, 0.1) !important;
}

#globalSider :deep(.ant-menu-inline) {
  padding: 0 8px;
}

#globalSider :deep(.ant-menu-item) {
  margin: 4px 0;
  padding-left: 16px !important;
  height: 40px;
  line-height: 40px;
  border-radius: 6px;
}

#globalSider :deep(.ant-menu-submenu-title) {
  margin: 4px 0;
  padding-left: 16px !important;
  height: 40px;
  line-height: 40px;
  border-radius: 6px;
}

#globalSider :deep(.ant-menu-sub.ant-menu-inline) {
  padding: 0 4px;
}

#globalSider :deep(.ant-menu-sub .ant-menu-item) {
  padding-left: 32px !important;
  height: 36px;
  line-height: 36px;
}
</style>
