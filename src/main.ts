import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import Antd from 'ant-design-vue'
import VueCropper from 'vue-cropper'
import 'vue-cropper/dist/index.css'
import 'ant-design-vue/dist/reset.css'
import '@/assets/backgrounds.css'
import '@/assets/layout-override.css'
import '@/assets/auth-pages.css'
import '@/access.ts'

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(Antd)
app.use(VueCropper)

app.mount('#app')

// 在DOM挂载后初始化默认背景
import { applyBackground, getDefaultBackgroundId } from '@/utils/backgroundUtils'

// 确保DOM完全加载后再应用背景
document.addEventListener('DOMContentLoaded', () => {
  applyBackground(getDefaultBackgroundId())
})

// 如果DOM已经加载完成，立即应用
if (document.readyState === 'loading') {
  // DOM还在加载中，等待DOMContentLoaded事件
} else {
  // DOM已经加载完成
  setTimeout(() => {
    applyBackground(getDefaultBackgroundId())
  }, 100)
}
