<template>
  <div class="ai-assistant">
    <!-- 悬浮按钮 -->
    <div
      class="ai-float-button"
      :class="{ 'is-dragging': isDragging }"
      :style="{
        right: floatButtonPosition.x + 'px',
        bottom: floatButtonPosition.y + 'px',
        cursor: isDragging ? 'grabbing' : 'grab',
      }"
      @mousedown="handleMouseDown"
      @click="!hasMoved && toggleChat"
    >
      <RobotOutlined />
      <span class="ai-tooltip">AI助手</span>
    </div>

    <!-- 聊天对话框 -->
    <div
      v-if="isVisible"
      class="ai-chat-modal"
      :class="{ 'ai-chat-modal-expanded': isVisible }"
      :style="{
        width: chatModalSize.width + 'px',
        height: chatModalSize.height + 'px',
        right: chatModalPosition.x + 'px',
        bottom: 70 + chatModalPosition.y + 'px',
        cursor: isModalDragging ? 'grabbing' : 'default',
      }"
    >
      <div
        class="ai-chat-header"
        @mousedown="handleModalMouseDown"
        :style="{ cursor: isModalDragging ? 'grabbing' : 'grab' }"
      >
        <div class="ai-chat-title">
          <RobotOutlined />
          <span>AI助手</span>
        </div>
        <div class="ai-header-buttons">
          <a-button type="text" danger size="small" @click="clearChatHistory" title="清除聊天记录">
            <template #icon>
              <DeleteOutlined />
            </template>
          </a-button>
          <CloseOutlined class="ai-close-btn" @click="toggleChat" />
        </div>
      </div>

      <div class="ai-chat-content" ref="chatContentRef">
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="ai-message"
          :class="message.role === 'user' ? 'ai-message-user' : 'ai-message-assistant'"
        >
          <div class="ai-message-content">
            <div v-if="message.role === 'user'" class="ai-user-avatar">
              <UserOutlined />
            </div>
            <div v-else class="ai-assistant-avatar">
              <RobotOutlined />
            </div>
            <div class="ai-message-text">
              <div v-if="message.role === 'assistant' && message.isTyping" class="typing-text">
                {{ message.displayText }}
                <span class="typing-cursor">|</span>
              </div>
              <div v-else>{{ message.content }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 加载中指示器（固定在输入框上方） -->
      <div v-if="isLoading" class="ai-thinking-bar">
        <div class="ai-thinking-bar-content">
          <LoadingOutlined style="margin-right: 8px" />
          正在思考中...
        </div>
      </div>

      <div class="ai-chat-input">
        <a-input
          v-model:value="inputMessage"
          placeholder="请输入您的问题..."
          @press-enter="sendMessage"
          :disabled="isLoading"
        >
          <template #suffix>
            <SendOutlined
              class="ai-send-btn"
              @click="sendMessage"
              :class="{ 'ai-send-btn-disabled': !inputMessage.trim() || isLoading }"
            />
          </template>
        </a-input>
      </div>

      <!-- 调整大小手柄 -->
      <div
        class="ai-resize-handle"
        @mousedown="handleResizeMouseDown"
        :class="{ 'ai-resize-handle-active': isResizing }"
      >
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import {
  RobotOutlined,
  CloseOutlined,
  UserOutlined,
  SendOutlined,
  LoadingOutlined,
  DeleteOutlined,
} from '@ant-design/icons-vue'
import { getTravelInfoWebFlux } from '../api/galleryAiController'
import { message, Modal } from 'ant-design-vue'
import request from '../request'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  displayText?: string
  isTyping?: boolean
}

const CHAT_HISTORY_KEY = 'ai_assistant_float_chat_history'

const isVisible = ref(false)
const inputMessage = ref('')
const messages = ref<ChatMessage[]>([])
const isLoading = ref(false)
const chatContentRef = ref<HTMLElement>()

// 拖拽和调整大小相关的状态
const floatButtonPosition = ref({ x: 30, y: 120 })
const isDragging = ref(false)
const dragStartPos = ref({ x: 0, y: 0 })
const buttonStartPos = ref({ x: 0, y: 0 })
const hasMoved = ref(false) // 用来检测是否真的发生了拖拽

// 对话窗口状态
const chatModalSize = ref({ width: 380, height: 500 })
const chatModalPosition = ref({ x: 0, y: 0 })
const isResizing = ref(false)
const isModalDragging = ref(false)
const resizeStartPos = ref({ x: 0, y: 0 })
const resizeStartSize = ref({ width: 380, height: 500 })
const modalDragStartPos = ref({ x: 0, y: 0 })
const modalStartPos = ref({ x: 0, y: 0 })
const modalHasMoved = ref(false) // 用来检测对话框是否真的发生了拖拽

// 从本地存储加载聊天历史
onMounted(() => {
  const savedMessages = localStorage.getItem(CHAT_HISTORY_KEY)
  if (savedMessages) {
    try {
      const parsedMessages = JSON.parse(savedMessages)
      // 过滤掉正在输入的消息（这些不应该保存）
      messages.value = parsedMessages.filter((msg: ChatMessage) => !msg.isTyping)
    } catch (error) {
      console.error('Failed to parse chat history from localStorage:', error)
      // 如果解析失败，添加欢迎消息
      messages.value.push({
        role: 'assistant',
        content: '您好！我是AI助手，有什么可以帮助您的吗？',
      })
    }
  } else {
    // 如果没有保存的历史记录，添加欢迎消息
    messages.value.push({
      role: 'assistant',
      content: '您好！我是AI助手，有什么可以帮助您的吗？',
    })
  }
})

// 在组件卸载前保存聊天历史到本地存储
onUnmounted(() => {
  saveChatHistory()
})

// 保存聊天历史到本地存储
const saveChatHistory = () => {
  // 过滤掉正在输入的消息，因为这些消息只是临时的
  const messagesToSave = messages.value.filter((msg) => !msg.isTyping)
  localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messagesToSave))
}

// 清除聊天历史
const clearChatHistory = () => {
  Modal.confirm({
    title: '确认清除',
    content: '您确定要清除所有聊天记录吗？此操作不可恢复。',
    okText: '确认',
    cancelText: '取消',
    onOk: () => {
      messages.value = []
      // 重新添加欢迎消息
      messages.value.push({
        role: 'assistant',
        content: '您好！我是AI助手，有什么可以帮助您的吗？',
      })
      saveChatHistory()
      message.success('聊天记录已清除')
    },
  })
}

const toggleChat = () => {
  isVisible.value = !isVisible.value
}

// 悬浮按钮拖拽功能
const handleMouseDown = (e: MouseEvent) => {
  hasMoved.value = false // 重置移动状态
  isDragging.value = true
  dragStartPos.value = { x: e.clientX, y: e.clientY }
  buttonStartPos.value = { ...floatButtonPosition.value }

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value) return

  // 计算鼠标移动距离
  const deltaX = e.clientX - dragStartPos.value.x
  const deltaY = e.clientY - dragStartPos.value.y

  // 如果移动距离超过阈值，认为是拖拽
  if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
    hasMoved.value = true
    e.preventDefault() // 只有在确实拖拽时才阻止默认行为
  }

  // 因为使用 right/bottom 定位，移动方向与鼠标移动方向相反
  const newRight = Math.max(0, buttonStartPos.value.x - deltaX)
  const newBottom = Math.max(0, buttonStartPos.value.y - deltaY)

  floatButtonPosition.value = { x: newRight, y: newBottom }
}

const handleMouseUp = () => {
  isDragging.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 对话窗口拖拽功能
const handleModalMouseDown = (e: MouseEvent) => {
  modalHasMoved.value = false // 重置移动状态
  isModalDragging.value = true
  modalDragStartPos.value = { x: e.clientX, y: e.clientY }
  modalStartPos.value = { ...chatModalPosition.value }

  document.addEventListener('mousemove', handleModalMouseMove)
  document.addEventListener('mouseup', handleModalMouseUp)
}

const handleModalMouseMove = (e: MouseEvent) => {
  if (!isModalDragging.value) return

  // 计算鼠标移动距离
  const deltaX = e.clientX - modalDragStartPos.value.x
  const deltaY = e.clientY - modalDragStartPos.value.y

  // 如果移动距离超过阈值，认为是拖拽
  if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
    modalHasMoved.value = true
    e.preventDefault() // 只有在确实拖拽时才阻止默认行为
  }

  // 因为使用 right/bottom 定位，移动方向与鼠标移动方向相反
  const newRight = Math.max(
    0,
    Math.min(window.innerWidth - chatModalSize.value.width, modalStartPos.value.x - deltaX),
  )
  const newBottom = Math.max(
    0,
    Math.min(window.innerHeight - chatModalSize.value.height, modalStartPos.value.y - deltaY),
  )

  chatModalPosition.value = { x: newRight, y: newBottom }
}

const handleModalMouseUp = () => {
  isModalDragging.value = false
  document.removeEventListener('mousemove', handleModalMouseMove)
  document.removeEventListener('mouseup', handleModalMouseUp)
}

// 调整大小功能
const handleResizeMouseDown = (e: MouseEvent) => {
  e.preventDefault()
  e.stopPropagation()
  isResizing.value = true
  resizeStartPos.value = { x: e.clientX, y: e.clientY }
  resizeStartSize.value = { ...chatModalSize.value }

  document.addEventListener('mousemove', handleResizeMouseMove)
  document.addEventListener('mouseup', handleResizeMouseUp)
}

const handleResizeMouseMove = (e: MouseEvent) => {
  if (!isResizing.value) return

  const deltaX = e.clientX - resizeStartPos.value.x
  const deltaY = e.clientY - resizeStartPos.value.y

  const newWidth = Math.max(
    300,
    Math.min(window.innerWidth - 20, resizeStartSize.value.width + deltaX),
  )
  const newHeight = Math.max(
    400,
    Math.min(window.innerHeight - 20, resizeStartSize.value.height + deltaY),
  )

  chatModalSize.value = { width: newWidth, height: newHeight }
}

const handleResizeMouseUp = () => {
  isResizing.value = false
  document.removeEventListener('mousemove', handleResizeMouseMove)
  document.removeEventListener('mouseup', handleResizeMouseUp)
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContentRef.value) {
      chatContentRef.value.scrollTop = chatContentRef.value.scrollHeight
    }
  })
}

const typewriterEffect = async (text: string, messageIndex: number) => {
  messages.value[messageIndex].isTyping = true
  messages.value[messageIndex].displayText = ''

  for (let i = 0; i < text.length; i++) {
    messages.value[messageIndex].displayText += text[i]
    scrollToBottom()
    await new Promise((resolve) => setTimeout(resolve, 30))
  }

  messages.value[messageIndex].displayText = text
  messages.value[messageIndex].content = text
  messages.value[messageIndex].isTyping = false
}

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return

  const userMessage = inputMessage.value.trim()
  messages.value.push({
    role: 'user',
    content: userMessage,
  })

  inputMessage.value = ''
  isLoading.value = true
  scrollToBottom()

  try {
    // 创建助手消息占位符
    const assistantMessageIndex =
      messages.value.push({
        role: 'assistant',
        content: '',
        displayText: '',
        isTyping: true,
      }) - 1

    // 直接使用request发送请求，绕过JSON解析
    const response = await request({
      method: 'GET',
      url: '/webflux',
      params: { prompt: userMessage },
      headers: {
        Accept: 'text/event-stream',
      },
      transformResponse: [(data) => data], // 禁用JSON解析，直接返回原始文本
    })

    // 解析Server-Sent Events格式
    const data = response.data
    let fullText = ''

    if (data.includes('data:')) {
      // 提取data:后面的内容
      const lines = data.split('\n')
      for (const line of lines) {
        if (line.startsWith('data:')) {
          const content = line.slice(5).trim()
          if (content && content !== '[DONE]') {
            fullText += content
          }
        }
      }
    } else {
      // 如果不是SSE格式，直接使用原始数据
      fullText = data
    }

    // 如果没有有效内容，使用默认回复
    if (!fullText) {
      fullText = '抱歉，我无法回答这个问题。'
    }

    // 使用打字机效果显示响应
    await typewriterEffect(fullText, assistantMessageIndex)
    isLoading.value = false

    // 发送完消息后保存聊天历史
    saveChatHistory()
  } catch {
    message.error('发送消息失败，请稍后重试')
    isLoading.value = false
  }
}
</script>

<style scoped>
.ai-assistant {
  position: fixed;
  z-index: 1000;
}

.ai-float-button {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #1890ff, #40a9ff);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
  transition: all 0.3s ease;
  position: fixed;
  z-index: 1001;
  /* 确保按钮可见 */
  opacity: 1 !important;
  visibility: visible !important;
}

.ai-float-button:hover {
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.5);
}

.ai-float-button:not(.is-dragging):hover {
  transform: translateY(-2px);
}

.ai-tooltip {
  position: absolute;
  right: 70px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
}

.ai-float-button:hover .ai-tooltip {
  opacity: 1;
  visibility: visible;
}

.ai-chat-modal {
  position: fixed;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transform: scale(0.8);
  opacity: 0;
  transition: all 0.3s ease;
  transform-origin: bottom right;
  min-width: 300px;
  min-height: 400px;
  resize: none;
}

.ai-chat-modal-expanded {
  transform: scale(1);
  opacity: 1;
}

.ai-chat-header {
  background: linear-gradient(135deg, #1890ff, #40a9ff);
  color: white;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ai-header-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ai-chat-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
}

.ai-close-btn {
  cursor: pointer;
  font-size: 18px;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.ai-close-btn:hover {
  opacity: 1;
}

.ai-chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f8f9fa;
}

.ai-message {
  margin-bottom: 16px;
  display: flex;
  align-items: flex-start;
}

.ai-message-user {
  justify-content: flex-end;
}

.ai-message-assistant {
  justify-content: flex-start;
}

.ai-message-content {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 85%;
}

.ai-message-user .ai-message-content {
  flex-direction: row-reverse;
}

.ai-user-avatar,
.ai-assistant-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.ai-user-avatar {
  background: #1890ff;
  color: white;
}

.ai-assistant-avatar {
  background: #52c41a;
  color: white;
}

.ai-message-text {
  background: white;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.ai-message-user .ai-message-text {
  background: #1890ff;
  color: white;
}

.typing-text {
  display: flex;
  align-items: center;
}

.typing-cursor {
  animation: blink 1s infinite;
  margin-left: 2px;
  font-weight: bold;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}

.loading-indicator {
  display: flex;
  align-items: center;
  color: #666;
  font-style: italic;
}

.ai-thinking-bar {
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 8px 14px;
  margin: 0 4px 8px;
  flex-shrink: 0;
}

.ai-thinking-bar-content {
  display: flex;
  align-items: center;
  color: #52c41a;
  font-size: 13px;
  font-style: italic;
}

.ai-chat-input {
  padding: 16px;
  background: white;
  border-top: 1px solid #e8e8e8;
}

.ai-send-btn {
  cursor: pointer;
  color: #1890ff;
  font-size: 16px;
  transition: color 0.2s;
}

.ai-send-btn:hover {
  color: #40a9ff;
}

.ai-send-btn-disabled {
  cursor: not-allowed;
  color: #ccc !important;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .ai-assistant {
    right: 15px;
    bottom: 100px;
  }

  .ai-chat-modal {
    width: calc(100vw - 30px);
    height: 400px;
    right: -15px;
  }

  .ai-float-button {
    width: 48px;
    height: 48px;
    font-size: 20px;
  }
}

/* 滚动条样式 */
.ai-chat-content::-webkit-scrollbar {
  width: 4px;
}

.ai-chat-content::-webkit-scrollbar-track {
  background: transparent;
}

.ai-chat-content::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 2px;
}

.ai-chat-content::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* 调整大小手柄 */
.ai-resize-handle {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 20px;
  height: 20px;
  cursor: nwse-resize;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 2px;
  z-index: 10;
}

.ai-resize-handle span {
  width: 3px;
  height: 3px;
  background: #ccc;
  border-radius: 50%;
  margin: 1px;
  transition: background 0.2s ease;
}

.ai-resize-handle:hover span {
  background: #999;
}

.ai-resize-handle-active span {
  background: #1890ff;
}

.ai-resize-handle span:nth-child(1) {
  margin-bottom: 6px;
  margin-right: 6px;
}

.ai-resize-handle span:nth-child(2) {
  margin-bottom: 6px;
}

.ai-resize-handle span:nth-child(3) {
  margin-right: 6px;
}

/* 对话窗口标题栏拖拽样式 */
.ai-chat-header {
  user-select: none;
}

.ai-chat-title {
  pointer-events: none;
}

.ai-close-btn {
  pointer-events: auto;
}
</style>
