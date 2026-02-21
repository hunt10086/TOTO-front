// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 健康检查 系统健康状态检查 GET /main/health */
export async function health(options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/main/health', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 测试接口 系统测试接口 GET /main/jj */
export async function jj(options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/main/jj', {
    method: 'GET',
    ...(options || {}),
  })
}
