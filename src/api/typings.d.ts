declare namespace API {
  type BaseResponseBoolean = {
    code?: number
    data?: boolean
    message?: string
  }

  type BaseResponseCreateOutPaintingTaskResponse = {
    code?: number
    data?: CreateOutPaintingTaskResponse
    message?: string
  }

  type BaseResponseGetOutPaintingTaskResponse = {
    code?: number
    data?: GetOutPaintingTaskResponse
    message?: string
  }

  type BaseResponseInteger = {
    code?: number
    data?: number
    message?: string
  }

  type BaseResponseListPicture = {
    code?: number
    data?: Picture[]
    message?: string
  }

  type BaseResponseListPictureVo = {
    code?: number
    data?: PictureVo[]
    message?: string
  }

  type BaseResponseListSpace = {
    code?: number
    data?: Space[]
    message?: string
  }

  type BaseResponseListSpaceCategoryAnalyzeResponse = {
    code?: number
    data?: SpaceCategoryAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceLevel = {
    code?: number
    data?: SpaceLevel[]
    message?: string
  }

  type BaseResponseListSpaceSizeAnalyzeResponse = {
    code?: number
    data?: SpaceSizeAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceTagAnalyzeResponse = {
    code?: number
    data?: SpaceTagAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceUserAnalyzeResponse = {
    code?: number
    data?: SpaceUserAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceUserVO = {
    code?: number
    data?: SpaceUserVO[]
    message?: string
  }

  type BaseResponseListSpaceVO = {
    code?: number
    data?: SpaceVO[]
    message?: string
  }

  type BaseResponseListUserVo = {
    code?: number
    data?: UserVo[]
    message?: string
  }

  type BaseResponseListVipUserInfoVO = {
    code?: number
    data?: VipUserInfoVO[]
    message?: string
  }

  type BaseResponseLong = {
    code?: number
    data?: number
    message?: string
  }

  type BaseResponsePicture = {
    code?: number
    data?: Picture
    message?: string
  }

  type BaseResponsePictureTagCategory = {
    code?: number
    data?: PictureTagCategory
    message?: string
  }

  type BaseResponsePictureVo = {
    code?: number
    data?: PictureVo
    message?: string
  }

  type BaseResponseSpaceUsageAnalyzeResponse = {
    code?: number
    data?: SpaceUsageAnalyzeResponse
    message?: string
  }

  type BaseResponseSpaceVO = {
    code?: number
    data?: SpaceVO
    message?: string
  }

  type BaseResponseString = {
    code?: number
    data?: string
    message?: string
  }

  type BaseResponseUser = {
    code?: number
    data?: User
    message?: string
  }

  type BaseResponseUserVo = {
    code?: number
    data?: UserVo
    message?: string
  }

  type BaseResponseVipInfoVO = {
    code?: number
    data?: VipInfoVO
    message?: string
  }

  type canEditParams = {
    userId: bigint
    spaceId: bigint
  }

  type CreateOutPaintingTaskResponse = {
    output?: Output
    code?: string
    message?: string
    requestId?: string
  }

  type CreatePictureOutPaintingTaskRequest = {
    pictureId?: number
    parameters?: Parameters
  }

  type deletePictureParams = {
    picId: bigint
  }

  type deleteSpaceParams = {
    spaceId: bigint
  }

  type deleteUserParams = {
    userId: bigint
  }

  type GetOutPaintingTaskResponse = {
    requestId?: string
    output?: Output
  }

  type getPictureOutPaintingTaskParams = {
    taskId: string
  }

  type getPictureParams = {
    id: bigint
  }

  type getPictureVoParams = {
    id: bigint
  }

  type getPrivateSpaceParams = {
    id: bigint
  }

  type getUserListParams = {
    current: number
    pageSize: number
  }

  type Output = {
    taskId?: string
    taskStatus?: string
  }

  type Parameters = {
    angle?: number
    outputRatio?: string
    topOffset?: number
    bottomOffset?: number
    leftOffset?: number
    rightOffset?: number
    bestQuality?: boolean
    limitImageSize?: boolean
    addWatermark?: boolean
    xScale?: number
    yScale?: number
  }

  type Picture = {
    id?: bigint
    url?: string
    originUrl?: string
    name?: string
    introduction?: string
    category?: string
    tags?: string
    picSize?: number
    picWidth?: number
    picHeight?: number
    picScale?: number
    picFormat?: string
    userId?: bigint
    createTime?: string
    editTime?: string
    updateTime?: string
    isDelete?: number
    reviewStatus?: number
    reviewMessage?: string
    reviewerId?: number
    reviewTime?: string
    thumbnailUrl?: string
    spaceId?: bigint
  }

  type PictureEditByBatchRequest = {
    pictureIdList?: number[]
    spaceId?: bigint
    category?: string
    tags?: string[]
  }

  type PictureEditRequest = {
    id?: bigint
    name?: string
    introduction?: string
    category?: string
    tags?: string[]
  }

  type PictureQueryRequest = {
    id?: bigint
    name?: string
    introduction?: string
    category?: string
    tags?: string[]
    picSize?: number
    picWidth?: number
    picHeight?: number
    picScale?: number
    picFormat?: string
    searchText?: string
    userId?: bigint
    current?: number
    pageSize?: number
    reviewStatus?: number
    reviewMessage?: string
    reviewerId?: number
    reviewTime?: string
    spaceId?: bigint
    flag?: boolean
    beginTime?: string
    endTime?: string
  }

  type PictureReviewRequest = {
    id?: bigint
    reviewStatus?: number
    reviewMessage?: string
  }

  type PictureTagCategory = {
    categoryList?: string[]
    tagList?: string[]
  }

  type PictureUpdateRequest = {
    id?: bigint
    name?: string
    introduction?: string
    category?: string
    tags?: string[]
  }

  type PictureUploadByBatchRequest = {
    searchText?: string
    count?: number
    namePrefix?: string
  }

  type PictureVo = {
    id?: bigint
    url?: string
    originUrl?: string
    name?: string
    introduction?: string
    category?: string
    tags?: string[]
    picSize?: number
    picWidth?: number
    picHeight?: number
    picScale?: number
    picFormat?: string
    userId?: bigint
    createTime?: string
    editTime?: string
    thumbnailUrl?: string
    spaceId?: bigint
    user?: UserVo
  }

  type searchPrivateParams = {
    id: bigint
  }

  type searchTeamParams = {
    id: bigint
  }

  type SearchText = {
    userAccount?: string
    userName?: string
    current?: number
    pageSize?: number
  }

  type sendCodeParams = {
    email: string
  }

  type Space = {
    id?: bigint
    spaceName?: string
    spaceLevel?: number
    maxSize?: number
    maxCount?: number
    totalSize?: number
    totalCount?: number
    userId?: bigint
    createTime?: string
    editTime?: string
    updateTime?: string
    spaceType?: number
    isDelete?: number
  }

  type SpaceAddRequest = {
    spaceName?: string
    spaceLevel?: number
    spaceType?: number
  }

  type SpaceCategoryAnalyzeRequest = {
    spaceId?: bigint
    queryPublic?: boolean
    queryAll?: boolean
  }

  type SpaceCategoryAnalyzeResponse = {
    category?: string
    count?: number
    totalSize?: number
  }

  type SpaceEditRequest = {
    id?: bigint
    spaceName?: string
  }

  type SpaceLevel = {
    value?: number
    text?: string
    maxCount?: number
    maxSize?: number
  }

  type SpaceQueryRequest = {
    id?: bigint
    userId?: bigint
    spaceName?: string
    spaceLevel?: number
    spaceType?: number
    current?: number
    pageSize?: number
  }

  type SpaceRankAnalyzeRequest = {
    spaceId?: bigint
    queryPublic?: boolean
    queryAll?: boolean
    topN?: number
  }

  type SpaceSizeAnalyzeRequest = {
    spaceId?: bigint
    queryPublic?: boolean
    queryAll?: boolean
  }

  type SpaceSizeAnalyzeResponse = {
    sizeRange?: string
    count?: number
  }

  type SpaceTagAnalyzeRequest = {
    spaceId?: bigint
    queryPublic?: boolean
    queryAll?: boolean
  }

  type SpaceTagAnalyzeResponse = {
    tag?: string
    count?: number
  }

  type SpaceUpdateRequest = {
    id?: bigint
    spaceName?: string
    spaceLevel?: number
    maxSize?: number
    maxCount?: number
  }

  type SpaceUsageAnalyzeRequest = {
    spaceId?: bigint
    queryPublic?: boolean
    queryAll?: boolean
  }

  type SpaceUsageAnalyzeResponse = {
    usedSize?: number
    maxSize?: number
    sizeUsageRatio?: number
    usedCount?: number
    maxCount?: number
    countUsageRatio?: number
  }

  type SpaceUserAddRequest = {
    spaceId?: bigint
    userId?: bigint
    spaceRole?: string
  }

  type SpaceUserAnalyzeRequest = {
    spaceId?: bigint
    queryPublic?: boolean
    queryAll?: boolean
    userId?: bigint
    timeDimension?: string
  }

  type SpaceUserAnalyzeResponse = {
    period?: string
    count?: number
  }

  type SpaceUserDeleteRequest = {
    spaceId?: bigint
    userId?: bigint
  }

  type SpaceUserQueryRequest = {
    id?: bigint
    spaceId?: bigint
    userId?: bigint
    spaceRole?: string
  }

  type SpaceUserUpdateRequest = {
    id?: bigint
    spaceRole?: string
  }

  type SpaceUserVO = {
    id?: bigint
    spaceId?: bigint
    userId?: bigint
    spaceRole?: string
    createTime?: string
    updateTime?: string
    user?: UserVo
    space?: SpaceVO
  }

  type SpaceVO = {
    id?: bigint
    spaceName?: string
    spaceLevel?: number
    maxSize?: number
    maxCount?: number
    totalSize?: number
    totalCount?: number
    userId?: bigint
    createTime?: string
    editTime?: string
    updateTime?: string
    spaceType?: number
    user?: UserVo
  }

  type testDownloadFileParams = {
    filepath: string
  }

  type uploadPictureByUrlParams = {
    url: string
    id: bigint
    spaceId: bigint
  }

  type uploadPictureParams = {
    id: bigint
    spaceId: bigint
  }

  type User = {
    id?: bigint
    userAccount?: string
    userPassword?: string
    userName?: string
    userAvatar?: string
    userProfile?: string
    userRole?: string
    editTime?: string
    createTime?: string
    updateTime?: string
    isVip?: number
    email?: string
    isDelete?: number
  }

  type UserLoginRequest = {
    userAccount?: string
    userPassword?: string
  }

  type UserRegisterRequest = {
    userAccount?: string
    userPassword?: string
    checkPassword?: string
    email?: string
    code?: string
  }

  type UserVo = {
    id?: bigint
    userAccount?: string
    userName?: string
    userAvatar?: string
    userProfile?: string
    userRole?: string
    editTime?: string
    createTime?: string
    updateTime?: string
    isVip?: number
  }

  type sendCodePaParams = {
    email: string
  }


  type VipCodeUseRequest = {
    code?: string
  }

  type VipInfoVO = {
    userId?: bigint
    isVip?: number
    vipLevel?: number
    startTime?: string
    expireTime?: string
    isExpired?: boolean
    remainingDays?: number
  }

  type BaseResponseListPicCommentVO = {
    code?: number
    data?: PicCommentVO[]
    message?: string
  }

  type PicCommentVO = {
    id?: bigint
    pictureId?: bigint
    userId?: bigint
    comment?: string
    createTime?: string
    userName?: string
    userAvatar?: string
  }

  type addCommentParams = {
    pictureId: bigint
  }

  type getCommentsByPictureIdParams = {
    pictureId: bigint
  }

  type sendCodePaParams = {
    email: string
  }


  type VipUserInfoVO = {
    userId?: bigint
    userAccount?: string
    userName?: string
    userAvatar?: string
    isVip?: number
    vipLevel?: number
    startTime?: string
    expireTime?: string
    isExpired?: boolean
    remainingDays?: number
    createTime?: string
  }

  type getTravelInfoWebFluxParams = {
    prompt: string
  }
}
