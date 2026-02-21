// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 删除图片 删除指定的图片 GET /picture/delete */
export async function deletePicture(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.deletePictureParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/picture/delete', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 编辑图片 用户编辑自己的图片信息 POST /picture/edit */
export async function editPicture(body: API.PictureEditRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/picture/edit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 批量编辑图片 批量编辑图片信息 POST /picture/edit/batch */
export async function editPictureByBatch(
  body: API.PictureEditByBatchRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/picture/edit/batch', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取图片 管理员根据ID获取图片详情 GET /picture/get */
export async function getPicture(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getPictureParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePicture>('/picture/get', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 获取图片视图 用户根据ID获取图片视图对象 GET /picture/get/vo */
export async function getPictureVo(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getPictureVoParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePictureVo>('/picture/get/vo', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 创建AI扩图任务 创建AI图片扩展任务 POST /picture/out_painting/create_task */
export async function createPictureOutPaintingTask(
  body: API.CreatePictureOutPaintingTaskRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseCreateOutPaintingTaskResponse>(
    '/picture/out_painting/create_task',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      data: body,
      ...(options || {}),
    }
  )
}

/** 查询AI扩图任务 查询AI图片扩展任务状态 GET /picture/out_painting/get_task */
export async function getPictureOutPaintingTask(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getPictureOutPaintingTaskParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseGetOutPaintingTaskResponse>('/picture/out_painting/get_task', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 审核图片 管理员审核图片内容 POST /picture/review */
export async function reviewPicture(
  body: API.PictureReviewRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/picture/review', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 搜索图片 管理员搜索图片 POST /picture/search */
export async function searchPicture(
  body: API.PictureQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListPicture>('/picture/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 搜索图片视图 用户搜索图片并返回视图对象 POST /picture/search/vo */
export async function searchPictureVo(
  body: API.PictureQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListPictureVo>('/picture/search/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取图片标签分类 获取图片的标签和分类列表 GET /picture/tag_category */
export async function listPictureTagCategory(options?: { [key: string]: any }) {
  return request<API.BaseResponsePictureTagCategory>('/picture/tag_category', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 更新图片 管理员更新图片信息 POST /picture/update */
export async function updatePicture(
  body: API.PictureUpdateRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/picture/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 上传图片 上传图片文件到指定空间 POST /picture/upload */
export async function uploadPicture(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.uploadPictureParams,
  body: FormData,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePictureVo>('/picture/upload', {
    method: 'POST',
    params: {
      ...params,
    },
    data: body,
    ...(options || {}),
  })
}

/** 批量上传图片 管理员批量上传图片 POST /picture/upload/batch */
export async function uploadPictureByBatch(
  body: API.PictureUploadByBatchRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseInteger>('/picture/upload/batch', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 通过URL上传图片 通过图片URL上传图片到指定空间 POST /picture/upload/url */
export async function uploadPictureByUrl(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.uploadPictureByUrlParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePictureVo>('/picture/upload/url', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}
