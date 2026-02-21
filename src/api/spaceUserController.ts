// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 添加用户到空间 将用户添加到指定空间 POST /spaceUser/add */
export async function addUserToSpace(
  body: API.SpaceUserAddRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/spaceUser/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 检查编辑权限 检查用户是否有编辑指定空间的权限 GET /spaceUser/canEdit */
export async function canEdit(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.canEditParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/spaceUser/canEdit', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 从空间移除用户 将用户从指定空间中移除 POST /spaceUser/delete */
export async function deleteUserFromSpace(
  body: API.SpaceUserDeleteRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/spaceUser/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取空间用户列表 获取指定空间的用户列表 POST /spaceUser/list */
export async function getSpaceUserList(
  body: API.SpaceUserQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListSpaceUserVO>('/spaceUser/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 更新用户角色 更新用户在空间中的角色权限 POST /spaceUser/update */
export async function updateUserRole(
  body: API.SpaceUserUpdateRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/spaceUser/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
