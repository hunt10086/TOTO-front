// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 测试文件下载 管理员测试文件下载功能 GET /test/download/ */
export async function testDownloadFile(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testDownloadFileParams,
  options?: { [key: string]: any }
) {
  return request<any>('/test/download/', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 测试文件上传 管理员测试文件上传功能 POST /test/upload */
export async function testUploadFile(body: {}, options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/test/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
