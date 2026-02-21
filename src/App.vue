<template>
  <div id="app">
    <a-config-provider :locale="zhCN" :theme="theme">
      <BasicLayout />
    </a-config-provider>
  </div>
</template>

<script setup lang="ts">
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
dayjs.locale('zh-cn')

import BasicLayout from '@/layouts/BasicLayout.vue'

// 定制主题
const theme = {
  token: {
    colorPrimary: '#FF7F50', // 强调色
    colorError: '#D94F4F', // 强调色之一
    colorText: '#4B4B4B', // 文字颜色
    colorLink: '#003366', // 链接颜色
    colorTextHeading: '#003366', // 标题颜色
    colorBorder: 'rgba(0, 51, 102, 0.2)', // 边框色
  },
  components: {
    Button: {
      fontWeight: 600,
      controlHeight: 36,
      defaultBorderColor: 'rgba(0, 51, 102, 0.2)',
    },
    Input: {
      colorBorder: 'rgba(0, 51, 102, 0.2)',
      hoverBorderColor: '#FF7F50',
      activeBorderColor: '#FF7F50',
    },
    Card: {
      colorBorderSecondary: 'rgba(0, 51, 102, 0.1)',
    },
  },
}
</script>

<style scoped></style>
