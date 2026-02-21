// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 创建空间 用户创建新的空间 POST /space/create */
export async function createSpace(body: API.SpaceAddRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/space/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 删除空间 删除指定的空间 GET /space/delete */
export async function deleteSpace(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.deleteSpaceParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/space/delete', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 编辑空间 用户编辑自己的空间信息 POST /space/edit */
export async function editSpace(body: API.SpaceEditRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/space/edit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取私有空间 根据用户ID获取私有空间 GET /space/get/private */
export async function getPrivateSpace(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getPrivateSpaceParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseSpaceVO>('/space/get/private', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 获取团队空间 获取当前用户所属的团队空间列表 GET /space/get/team */
export async function getTeamSpace(options?: { [key: string]: any }) {
  return request<API.BaseResponseListSpaceVO>('/space/get/team', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 获取空间级别列表 获取所有可用的空间级别 GET /space/list/level */
export async function listSpaceLevel(options?: { [key: string]: any }) {
  return request<API.BaseResponseListSpaceLevel>('/space/list/level', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 搜索空间 管理员分页搜索空间 POST /space/search */
export async function listSpace(body: API.SpaceQueryRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseListSpaceVO>('/space/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 搜索私有空间 根据空间ID搜索私有空间详情 GET /space/search/private */
export async function searchPrivate(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.searchPrivateParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseSpaceVO>('/space/search/private', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 搜索团队空间 根据团队ID搜索团队空间详情 GET /space/search/team */
export async function searchTeam(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.searchTeamParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseSpaceVO>('/space/search/team', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 更新空间 管理员更新空间信息 POST /space/update */
export async function updateSpace(body: API.SpaceUpdateRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/space/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
