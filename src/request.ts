import axios from 'axios'
import { message } from 'ant-design-vue'

// 自定义请求转换器，处理 BigInt 无法被 JSON.stringify 序列化的问题
const customRequestTransformer = (data: unknown, headers: Record<string, string>) => {
  if (data && headers['Content-Type'] === 'application/json') {
    return JSON.stringify(data, (_key, value) =>
      typeof value === 'bigint' ? value.toString() : value,
    )
  }
  return data
}

// 区分开发和生产环境
const DEV_BASE_URL = 'http://localhost:8192/api'
const PROD_BASE_URL = 'https://toto.seestars.top/api'
// 自定义响应转换器，处理大整数精度丢失问题
const customResponseTransformer = (data: string) => {
  if (typeof data === 'string') {
    try {
      // 使用正则表达式将大整数转换为字符串，避免精度丢失
      const transformedData = data.replace(/"(\w*[iI]d)"\s*:\s*(\d{15,})/g, '"$1":"$2"')
      return JSON.parse(transformedData)
    } catch {
      return data
    }
  }
  return data
}

// 创建 Axios 实例
const myAxios = axios.create({
  baseURL: import.meta.env.PROD ? PROD_BASE_URL : DEV_BASE_URL,
  timeout: 100000,
  withCredentials: true,
  transformRequest: [customRequestTransformer],
  transformResponse: [customResponseTransformer],
})

// 全局请求拦截器
myAxios.interceptors.request.use(
  function (config) {
    // Do something before request is sent
    return config
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error)
  },
)

// 全局响应拦截器
myAxios.interceptors.response.use(
  function (response) {
    const { data } = response
    // 未登录
    if (data.code === 40100) {
      // 不是获取用户信息的请求，并且用户目前不是已经在用户登录页面，则跳转到登录页面
      if (
        !response.request.responseURL.includes('user/get/login') &&
        !window.location.pathname.includes('/user/login')
      ) {
        message.warning('请先登录')
        window.location.href = `/user/login?redirect=${window.location.href}`
      }
    }
    return response
  },
  function (error) {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    return Promise.reject(error)
  },
)

export default myAxios
