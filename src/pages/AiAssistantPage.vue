<template>
  <div class="ai-assistant-page">
    <div class="page-header">
      <div class="header-content">
        <RobotOutlined class="ai-icon" />
        <h1 class="page-title">AI助手</h1>
        <span class="page-description">智能AI助手，为您提供专业的技术支持和咨询服务</span>
        <a-button type="primary" danger @click="clearChatHistory" style="margin-left: auto">
          <template #icon>
            <DeleteOutlined />
          </template>
          清除记录
        </a-button>
      </div>
    </div>

    <div class="chat-container">
      <div class="chat-content" ref="chatContentRef">
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="message"
          :class="message.role === 'user' ? 'message-user' : 'message-assistant'"
        >
          <div class="message-content">
            <div v-if="message.role === 'user'" class="user-avatar">
              <UserOutlined />
            </div>
            <div v-else class="assistant-avatar">
              <RobotOutlined />
            </div>
            <div class="message-text">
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
      <div v-if="isLoading" class="thinking-bar">
        <div class="thinking-bar-content">
          <LoadingOutlined style="margin-right: 8px" />
          正在思考中...
        </div>
      </div>

      <div class="chat-input">
        <a-input
          ref="inputRef"
          v-model:value="inputMessage"
          placeholder="请输入您的问题..."
          @press-enter="sendMessage"
          :disabled="isLoading"
          size="large"
        >
          <template #suffix>
            <SendOutlined
              class="send-btn"
              @click="handleSendMessage"
              :class="{ 'send-btn-disabled': !inputMessage.trim() || isLoading }"
            />
          </template>
        </a-input>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import {
  RobotOutlined,
  UserOutlined,
  SendOutlined,
  LoadingOutlined,
  DeleteOutlined,
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import request from '@/request'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  displayText?: string
  isTyping?: boolean
}

const CHAT_HISTORY_KEY = 'ai_assistant_chat_history'

const inputMessage = ref('')
const messages = ref<ChatMessage[]>([])
const isLoading = ref(false)
const chatContentRef = ref<HTMLElement>()
const inputRef = ref()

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

const handleSendMessage = async () => {
  // 先让输入框失去焦点
  if (inputRef.value) {
    inputRef.value.blur()
  }
  // 然后调用发送消息函数
  await sendMessage()
}

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return

  const userMessage = inputMessage.value.trim()
  messages.value.push({
    role: 'user',
    content: userMessage,
  })

  inputMessage.value = ''

  // 强制触发响应式更新
  await nextTick()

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
    // 确保输入框保持清空状态
    inputMessage.value = ''
  }
}
</script>

<style scoped>
.ai-assistant-page {
  height: calc(100vh - 64px);
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.page-header {
  background: white;
  padding: 24px 32px;
  border-bottom: 1px solid #e8e8e8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 16px;
}

.ai-icon {
  font-size: 32px;
  color: #1890ff;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #262626;
}

.page-description {
  color: #8c8c8c;
  font-size: 14px;
}

.chat-container {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
}

.chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
}

.message {
  margin-bottom: 20px;
  display: flex;
  align-items: flex-start;
}

.message-user {
  justify-content: flex-end;
}

.message-assistant {
  justify-content: flex-start;
}

.message-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  max-width: 80%;
}

.message-user .message-content {
  flex-direction: row-reverse;
}

.user-avatar,
.assistant-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.user-avatar {
  background: #1890ff;
  color: white;
}

.assistant-avatar {
  background: #52c41a;
  color: white;
}

.message-text {
  background: #f6f6f6;
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.6;
  word-wrap: break-word;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.message-user .message-text {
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

.thinking-bar {
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 10px 16px;
  margin-bottom: 12px;
}

.thinking-bar-content {
  display: flex;
  align-items: center;
  color: #52c41a;
  font-size: 14px;
  font-style: italic;
}

.chat-input {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.send-btn {
  cursor: pointer;
  color: #1890ff;
  font-size: 18px;
  transition: color 0.2s;
}

.send-btn:hover {
  color: #40a9ff;
}

.send-btn-disabled {
  cursor: not-allowed;
  color: #ccc !important;
}

/* 滚动条样式 */
.chat-content::-webkit-scrollbar {
  width: 6px;
}

.chat-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.chat-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.chat-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-container {
    padding: 16px;
    height: calc(100vh - 180px);
  }

  .chat-content {
    padding: 16px;
  }

  .message-content {
    max-width: 90%;
  }

  .user-avatar,
  .assistant-avatar {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }

  .message-text {
    font-size: 13px;
    padding: 10px 14px;
  }
}
</style>
