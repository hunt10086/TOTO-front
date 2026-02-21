<template>
  <div class="auth-background">
    <!-- 主背景层 - 使用新配色 -->
    <div class="background-layer"></div>

    <!-- 轻微装饰元素 -->
    <div class="decoration-container">
      <div class="decoration decoration-1"></div>
      <div class="decoration decoration-2"></div>
      <div class="decoration decoration-3"></div>
    </div>

    <!-- 内容插槽 -->
    <div class="auth-content">
      <slot></slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
// 简约背景组件 - 使用新配色方案
// #1B3C53 深蓝
// #234C6A 中蓝
// #456882 浅蓝
// #E3E3E3 浅灰
</script>

<style scoped>
.auth-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  z-index: 1;
}

.background-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1b3c53 0%, #234c6a 35%, #456882 70%, #e3e3e3 100%);
}

.decoration-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
}

.decoration {
  position: absolute;
  border-radius: 50%;
  opacity: 0.15;
}

.decoration-1 {
  width: 400px;
  height: 400px;
  top: -100px;
  right: -100px;
  background: radial-gradient(circle, rgba(227, 227, 227, 0.3) 0%, transparent 70%);
}

.decoration-2 {
  width: 300px;
  height: 300px;
  bottom: -50px;
  left: -50px;
  background: radial-gradient(circle, rgba(69, 104, 130, 0.25) 0%, transparent 70%);
}

.decoration-3 {
  width: 200px;
  height: 200px;
  top: 40%;
  left: 10%;
  background: radial-gradient(circle, rgba(35, 76, 106, 0.2) 0%, transparent 70%);
}

.auth-content {
  position: relative;
  z-index: 10;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .auth-content {
    padding: 16px;
  }

  .decoration-1 {
    width: 250px;
    height: 250px;
    top: -50px;
    right: -50px;
  }

  .decoration-2 {
    width: 200px;
    height: 200px;
    bottom: -30px;
    left: -30px;
  }

  .decoration-3 {
    width: 150px;
    height: 150px;
  }
}

@media (max-width: 480px) {
  .auth-content {
    padding: 12px;
  }

  .decoration-1 {
    width: 180px;
    height: 180px;
  }

  .decoration-2 {
    width: 140px;
    height: 140px;
  }

  .decoration-3 {
    width: 100px;
    height: 100px;
  }
}
</style>
