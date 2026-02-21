<template>
  <div id="mySpacePage">
    <p>正在跳转，请稍后。。。</p>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { message } from 'ant-design-vue'
import { onMounted } from 'vue'
import { getPrivateSpace } from '@/api/spaceController.ts'

const router = useRouter()
const loginUserStore = useLoginUserStore()

// 检查用户是否有个人空间
const checkUserSpace = async () => {
  // 用户未登录，则直接跳转到登录页面
  const loginUser = loginUserStore.loginUser
  if (!loginUser?.id) {
    router.replace('/user/login')
    return
  }
  // 如果用户已登录，会获取该用户已创建的空间
  const res = await getPrivateSpace({
    id: loginUser.id,
  })

  // 如果有，则进入第一个空间
  if (res.data.data) {
    const space = res.data.data
    router.replace(`/space/${space.id}`)
  } else {
    // 如果没有，则跳转到创建空间页面
    router.replace('/add_space')
    message.warn('请先创建空间')
  }
}

// 在页面加载时检查用户空间
onMounted(() => {
  checkUserSpace()
})
</script>
