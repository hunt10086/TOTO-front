<template>
  <div v-if="visible" class="vip-welcome-overlay" @click="handleClose">
    <div class="vip-welcome-container" @click.stop>
      <!-- 背景粒子效果 -->
      <div class="particles-container">
        <div
          v-for="i in 50"
          :key="i"
          class="particle"
          :style="getParticleStyle(i)"
        ></div>
      </div>
      
      <!-- 主要内容 -->
      <div class="welcome-content">
        <!-- VIP皇冠图标 -->
        <div class="crown-icon">
          <div class="crown">
            <div class="crown-top"></div>
            <div class="crown-base"></div>
            <div class="gem gem-1"></div>
            <div class="gem gem-2"></div>
            <div class="gem gem-3"></div>
          </div>
        </div>
        
        <!-- 欢迎文字 -->
        <div class="welcome-text">
          <h1 class="title">欢迎回来，尊贵的VIP用户！</h1>
          <p class="subtitle">{{ userName }}，感谢您的支持</p>
          <div class="vip-benefits">
            <div class="benefit-item">
              <span class="benefit-icon">✨</span>
              <span>大容量图片上传</span>
            </div>
            <div class="benefit-item">
              <span class="benefit-icon">🚀</span>
              <span>优先处理速度</span>
            </div>
            <div class="benefit-item">
              <span class="benefit-icon">💎</span>
              <span>专属VIP标识</span>
            </div>
            <div class="benefit-item">
              <span class="benefit-icon">🏰</span>
              <span>可创建任意等级空间</span>
            </div>
          </div>
        </div>
        
        <!-- 关闭按钮 -->
        <div class="close-button">
          <a-button type="primary" size="large" @click="handleClose">
            开始使用
          </a-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'

interface Props {
  userName?: string
  visible?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  userName: 'VIP用户',
  visible: false
})

const emit = defineEmits<{
  close: []
}>()

// 自动关闭定时器
let autoCloseTimer: NodeJS.Timeout | null = null

// 生成粒子样式
const getParticleStyle = (index: number) => {
  const size = Math.random() * 6 + 2
  const left = Math.random() * 100
  const animationDelay = Math.random() * 3
  const animationDuration = Math.random() * 3 + 2
  
  return {
    width: `${size}px`,
    height: `${size}px`,
    left: `${left}%`,
    animationDelay: `${animationDelay}s`,
    animationDuration: `${animationDuration}s`
  }
}

// 处理关闭
const handleClose = () => {
  emit('close')
}

// 键盘事件处理
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    handleClose()
  }
}

onMounted(() => {
  // 添加键盘监听
  document.addEventListener('keydown', handleKeydown)
  
  // 5秒后自动关闭
  autoCloseTimer = setTimeout(() => {
    handleClose()
  }, 5000)
})

onUnmounted(() => {
  // 清理事件监听和定时器
  document.removeEventListener('keydown', handleKeydown)
  if (autoCloseTimer) {
    clearTimeout(autoCloseTimer)
  }
})
</script>

<style scoped>
.vip-welcome-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, 
    rgba(255, 215, 0, 0.1) 0%, 
    rgba(255, 140, 0, 0.1) 25%,
    rgba(255, 69, 0, 0.1) 50%,
    rgba(255, 20, 147, 0.1) 75%,
    rgba(138, 43, 226, 0.1) 100%);
  backdrop-filter: blur(10px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.5s ease-out;
}

.vip-welcome-container {
  position: relative;
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.95) 0%, 
    rgba(255, 248, 220, 0.95) 100%);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  border: 2px solid rgba(255, 215, 0, 0.5);
  max-width: 500px;
  width: 90%;
  text-align: center;
  animation: slideInUp 0.6s ease-out 0.2s both;
  overflow: hidden;
}

.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.particle {
  position: absolute;
  background: linear-gradient(45deg, #ffd700, #ff8c00);
  border-radius: 50%;
  animation: float infinite ease-in-out;
  opacity: 0.7;
}

.welcome-content {
  position: relative;
  z-index: 1;
}

.crown-icon {
  margin-bottom: 30px;
  animation: bounce 1s ease-in-out 0.5s both;
}

.crown {
  position: relative;
  width: 80px;
  height: 60px;
  margin: 0 auto;
}

.crown-base {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 70px;
  height: 20px;
  background: linear-gradient(45deg, #ffd700, #ffb347);
  border-radius: 0 0 10px 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.crown-top {
  position: absolute;
  bottom: 15px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 35px solid transparent;
  border-right: 35px solid transparent;
  border-bottom: 30px solid #ffd700;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.gem {
  position: absolute;
  width: 8px;
  height: 8px;
  background: #ff1493;
  border-radius: 50%;
  animation: sparkle 1.5s infinite;
}

.gem-1 {
  top: 25px;
  left: 50%;
  transform: translateX(-50%);
  background: #ff1493;
}

.gem-2 {
  top: 35px;
  left: 25px;
  background: #00bfff;
  animation-delay: 0.5s;
}

.gem-3 {
  top: 35px;
  right: 25px;
  background: #32cd32;
  animation-delay: 1s;
}

.welcome-text {
  margin-bottom: 30px;
}

.title {
  font-size: 28px;
  font-weight: bold;
  background: linear-gradient(45deg, #ffd700, #ff8c00, #ff1493);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 10px;
  animation: textGlow 2s ease-in-out infinite alternate;
}

.subtitle {
  font-size: 18px;
  color: #666;
  margin-bottom: 25px;
  animation: fadeInUp 0.8s ease-out 0.8s both;
}

.vip-benefits {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.benefit-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 16px;
  color: #333;
  animation: fadeInUp 0.6s ease-out both;
}

.benefit-item:nth-child(1) { animation-delay: 1s; }
.benefit-item:nth-child(2) { animation-delay: 1.2s; }
.benefit-item:nth-child(3) { animation-delay: 1.4s; }
.benefit-item:nth-child(4) { animation-delay: 1.6s; }

.benefit-icon {
  font-size: 20px;
  animation: pulse 2s infinite;
}

.close-button {
  animation: fadeInUp 0.6s ease-out 1.6s both;
}

.close-button .ant-btn {
  background: linear-gradient(45deg, #ffd700, #ff8c00);
  border: none;
  font-weight: bold;
  padding: 8px 30px;
  height: auto;
  border-radius: 25px;
  box-shadow: 0 4px 15px rgba(255, 140, 0, 0.4);
  transition: all 0.3s ease;
}

.close-button .ant-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 140, 0, 0.6);
}

/* 动画定义 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(50px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
    opacity: 0.7;
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
    opacity: 1;
  }
}

@keyframes sparkle {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.5);
    opacity: 0.5;
  }
}

@keyframes textGlow {
  from {
    text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
  }
  to {
    text-shadow: 0 0 20px rgba(255, 215, 0, 0.8), 0 0 30px rgba(255, 140, 0, 0.6);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .vip-welcome-container {
    padding: 30px 20px;
    margin: 20px;
  }
  
  .title {
    font-size: 24px;
  }
  
  .subtitle {
    font-size: 16px;
  }
  
  .benefit-item {
    font-size: 14px;
  }
  
  .crown {
    width: 60px;
    height: 45px;
  }
  
  .crown-base {
    width: 50px;
    height: 15px;
  }
  
  .crown-top {
    border-left-width: 25px;
    border-right-width: 25px;
    border-bottom-width: 22px;
  }
}
</style>