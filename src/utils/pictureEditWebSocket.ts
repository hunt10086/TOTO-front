export default class PictureEditWebSocket {
  private pictureId: bigint
  private socket: WebSocket | null
  private eventHandlers: any

  constructor(pictureId: bigint) {
    this.pictureId = pictureId // 当前编辑的图片 ID
    this.socket = null // WebSocket 实例
    this.eventHandlers = {} // 自定义事件处理器
  }

  /**
   * 初始化 WebSocket 连接
   */
  connect() {
    const DEV_BASE_URL = 'ws://localhost:8192'
    // 线上地址使用 wss:// 确保 HTTPS 安全
    const PROD_BASE_URL = 'wss://toto.seestars.top/api'
    const isProd = import.meta.env.PROD
    const baseUrl = isProd ? PROD_BASE_URL : DEV_BASE_URL
    const wsPath = isProd
      ? `/ws/picture/edit?pictureId=${this.pictureId}`
      : `/api/ws/picture/edit?pictureId=${this.pictureId}`
    const url = `${baseUrl}${wsPath}`
    this.socket = new WebSocket(url)

    // 设置携带 cookie
    this.socket.binaryType = 'blob'

    // 监听连接成功事件
    this.socket.onopen = () => {
      this.triggerEvent('open')
    }

    // 监听消息事件
    this.socket.onmessage = (event) => {
      // 处理大整数精度丢失问题
      let message
      try {
        const rawData = event.data
        // 使用正则表达式将大整数转换为字符串，避免精度丢失
        const transformedData = rawData.replace(/"(\w*[iI]d)"\s*:\s*(\d{15,})/g, '"$1":"$2"')
        message = JSON.parse(transformedData)
      } catch {
        message = JSON.parse(event.data)
      }

      // 根据消息类型触发对应事件
      const type = message.type
      this.triggerEvent(type, message)
    }

    // 监听连接关闭事件
    this.socket.onclose = (event) => {
      this.triggerEvent('close', event)
    }

    // 监听错误事件
    this.socket.onerror = (error) => {
      this.triggerEvent('error', error)
    }
  }

  /**
   * 关闭 WebSocket 连接
   */
  disconnect() {
    if (this.socket) {
      this.socket.close()
    }
    // 清理事件监听器
    this.eventHandlers = {}
  }

  /**
   * 发送消息到后端
   * @param {Object} message 消息对象
   */
  sendMessage(message: object) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message))
    }
  }

  /**
   * 添加自定义事件监听
   * @param {string} type 消息类型
   * @param {Function} handler 消息处理函数
   */
  on(type: string, handler: (data?: any) => void) {
    if (!this.eventHandlers[type]) {
      this.eventHandlers[type] = []
    }
    this.eventHandlers[type].push(handler)
  }

  /**
   * 触发事件
   * @param {string} type 消息类型
   * @param {Object} data 消息数据
   */
  triggerEvent(type: string, data?: any) {
    const handlers = this.eventHandlers[type]
    if (handlers) {
      handlers.forEach((handler: any) => handler(data))
    }
  }
}
