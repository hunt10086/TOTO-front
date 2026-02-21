// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 获取当前用户 获取当前登录用户信息 GET /user/current */
export async function current(options?: { [key: string]: any }) {
  return request<API.BaseResponseUser>('/user/current', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 删除用户 管理员删除用户 GET /user/deleteUser */
export async function deleteUser(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.deleteUserParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/user/deleteUser', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 忘记密码 忘记密码 POST /user/forgetPassword */
export async function forgetPassword(
  body: API.UserRegisterRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/user/forgetPassword', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取用户列表 管理员分页获取用户列表 GET /user/getUserList */
export async function getUserList(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getUserListParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListUserVo>('/user/getUserList', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 用户登录 用户账号密码登录 POST /user/login */
export async function userLogin(body: API.UserLoginRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseUserVo>('/user/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 用户登出 用户退出登录 GET /user/logout */
export async function logout(options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/user/logout', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 用户注册 用户账号注册 POST /user/register */
export async function userRegister(
  body: API.UserRegisterRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/user/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 搜索用户 管理员搜索用户信息 POST /user/search */
export async function search(body: API.SearchText, options?: { [key: string]: any }) {
  return request<API.BaseResponseListUserVo>('/user/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 发送验证码 GET /user/sendCode */
export async function sendCode(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.sendCodeParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseLong>('/user/sendCode', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 发送找回密码验证码 GET /user/sendCode/pa */
export async function sendCodePa(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.sendCodePaParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseLong>('/user/sendCode/pa', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 更新用户信息 更新用户个人信息 POST /user/update */
export async function userUpdate(body: API.UserVo, options?: { [key: string]: any }) {
  return request<API.BaseResponseUserVo>('/user/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
