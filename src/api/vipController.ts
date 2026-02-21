// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 生成VIP兑换码 管理员生成VIP兑换码 POST /vip/code/generate */
export async function generatingCode(options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/vip/code/generate', {
    method: 'POST',
    ...(options || {}),
  })
}

/** 使用VIP兑换码 用户使用VIP兑换码开通或延长VIP POST /vip/code/use */
export async function useCode(body: API.VipCodeUseRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/vip/code/use', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取VIP兑换码 管理员获取VIP兑换码 GET /vip/get/code */
export async function getVipCode(options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/vip/get/code', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 获取用户VIP信息 获取当前用户的VIP信息 GET /vip/info */
export async function getVipInfo(options?: { [key: string]: any }) {
  return request<API.BaseResponseVipInfoVO>('/vip/info', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 检查VIP状态 检查当前用户是否为有效VIP GET /vip/status */
export async function checkVipStatus(options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/vip/status', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 更新VIP状态 更新VIP状态 GET /vip/update */
export async function updateVipStatus(options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/vip/update', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 获取所有VIP用户信息 管理员获取所有VIP用户信息 GET /vip/users/all */
export async function getAllVipUsers(options?: { [key: string]: any }) {
  return request<API.BaseResponseListVipUserInfoVO>('/vip/users/all', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 获取有效VIP用户信息 管理员获取有效VIP用户信息（未过期） GET /vip/users/valid */
export async function getValidVipUsers(options?: { [key: string]: any }) {
  return request<API.BaseResponseListVipUserInfoVO>('/vip/users/valid', {
    method: 'GET',
    ...(options || {}),
  })
}
