// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /comment/add */
export async function addComment(body: API.PicCommentVO, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/comment/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /comment/list */
export async function getCommentsByPictureId(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getCommentsByPictureIdParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListPicCommentVO>('/comment/list', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}
