<template>
  <div id="addPicturePage">
    <h2 style="margin-bottom: 16px">
      {{ route.query?.id ? '修改图片' : '创建图片' }}
    </h2>
    <a-typography-paragraph v-if="spaceId" type="secondary">
      保存至空间：<a :href="`/space/${spaceId}`" target="_blank">{{ spaceId }}</a>
    </a-typography-paragraph>
    <!-- 选择上传方式 -->
    <a-tabs v-model:activeKey="uploadType">
      <a-tab-pane key="file" tab="文件上传">
        <!-- 图片上传组件 -->
        <PictureUpload :picture="picture" :spaceId="spaceId" :onSuccess="onSuccess" />
      </a-tab-pane>
      <a-tab-pane key="url" tab="URL 上传" force-render>
        <!-- URL 图片上传组件 -->
        <UrlPictureUpload :picture="picture" :spaceId="spaceId" :onSuccess="onSuccess" />
      </a-tab-pane>
    </a-tabs>

    <!--    &lt;!&ndash; 上传成功后显示图片预览 &ndash;&gt;-->
    <!--    <div v-if="picture" class="picture-preview">-->
    <!--      <h3>图片预览</h3>-->
    <!--      <div class="preview-image">-->
    <!--        <img :src="picture.url" :alt="picture.name || '上传的图片'" />-->
    <!--      </div>-->
    <!--      <div class="picture-info">-->
    <!--        <p><strong>图片名称：</strong>{{ picture.name || '未命名' }}</p>-->
    <!--        <p><strong>图片大小：</strong>{{ formatSize(picture.picSize) }}</p>-->
    <!--        <p><strong>图片尺寸：</strong>{{ picture.picWidth }} × {{ picture.picHeight }}</p>-->
    <!--        <p><strong>图片格式：</strong>{{ picture.picFormat }}</p>-->
    <!--      </div>-->
    <!--    </div>-->

    <!-- 图片编辑 -->
    <div v-if="picture" class="edit-bar">
      <a-space size="middle">
        <a-button :icon="h(EditOutlined)" @click="doEditPicture">编辑图片</a-button>
        <a-button type="primary" :icon="h(FullscreenOutlined)" @click="doImagePainting">
          AI 扩图
        </a-button>
      </a-space>
      <!--      <ImageCropper-->
      <!--        ref="imageCropperRef"-->
      <!--        :imageUrl="picture?.url"-->
      <!--        :picture="picture"-->
      <!--        :space="space"-->
      <!--        :onSuccess="onCropSuccess"-->
      <!--      />-->
      <!--      <ImageOutPainting-->
      <!--        ref="imageOutPaintingRef"-->
      <!--        :picture="picture"-->
      <!--        :spaceId="spaceId"-->
      <!--        :onSuccess="onSuccess"-->
      <!--      />-->

      <ImageCropper
        ref="imageCropperRef"
        :imageUrl="picture?.url"
        :picture="picture"
        :spaceId="spaceId"
        :space="space"
        :onSuccess="onCropSuccess"
      />
      <ImageOutPainting
        ref="imageOutPaintingRef"
        :picture="picture"
        :spaceId="spaceId"
        :onSuccess="onSuccess"
      />
    </div>
    <!-- 图片信息表单 -->
    <a-form
      v-if="picture"
      name="pictureForm"
      layout="vertical"
      :model="pictureForm"
      @finish="handleSubmit"
    >
      <a-form-item name="name" label="名称">
        <a-input v-model:value="pictureForm.name" placeholder="请输入名称" allow-clear />
      </a-form-item>
      <a-form-item name="introduction" label="简介">
        <a-textarea
          v-model:value="pictureForm.introduction"
          placeholder="请输入简介"
          :auto-size="{ minRows: 2, maxRows: 5 }"
          allow-clear
        />
      </a-form-item>
      <a-form-item name="category" label="分类">
        <a-auto-complete
          v-model:value="pictureForm.category"
          placeholder="请输入分类"
          :options="categoryOptions"
          allow-clear
        />
      </a-form-item>
      <a-form-item name="tags" label="标签">
        <a-select
          v-model:value="pictureForm.tags"
          mode="tags"
          placeholder="请输入标签"
          :options="tagOptions"
          allow-clear
        />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" html-type="submit" style="width: 100%">提交</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import PictureUpload from '@/components/PictureUpload.vue'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'

import { useRoute, useRouter } from 'vue-router'
import UrlPictureUpload from '@/components/UrlPictureUpload.vue'
import ImageCropper from '@/components/ImageCropper.vue'
import { EditOutlined, FullscreenOutlined } from '@ant-design/icons-vue'
import ImageOutPainting from '@/components/ImageOutPainting.vue'
import { editPicture, getPictureVo, listPictureTagCategory } from '@/api/pictureController.ts'
import { bigIntToString } from '@/utils/index.ts'
import { searchTeam } from '@/api/spaceController.ts'

const router = useRouter()
const route = useRoute()

const picture = ref<API.PictureVo>()
const pictureForm = reactive<API.PictureEditRequest>({})
const uploadType = ref<'file' | 'url'>('file')
// 空间 id
const spaceId = computed(() => {
  const spaceIdStr = route.query?.spaceId
  if (!spaceIdStr) {
    return undefined
  }
  try {
    return BigInt(spaceIdStr as string)
  } catch {
    return undefined
  }
})

/**
 * 图片上传成功
 * @param newPicture
 */
const onSuccess = (newPicture: API.PictureVo) => {
  picture.value = newPicture
  // 初始化表单数据
  pictureForm.name = newPicture.name || ''
  pictureForm.introduction = newPicture.introduction || ''
  pictureForm.category = newPicture.category || '默认'
  pictureForm.tags = newPicture.tags || []
}

/**
 * 提交表单
 * @param values
 */
const handleSubmit = async (values: any) => {
  if (!picture.value) {
    message.error('图片信息不存在，请先上传图片')
    return
  }

  const pictureId = picture.value.id
  if (!pictureId) {
    message.error('图片ID不存在，无法提交')
    return
  }

  try {
    // 为空的分类和标签设置默认值
    const submitData = {
      id: bigIntToString(pictureId),
      spaceId: spaceId.value ? bigIntToString(spaceId.value) : undefined,
      ...values,
      // 如果分类为空，设置为"默认"
      category: values.category || '默认',
      // 如果标签为空，设置为空数组
      tags: values.tags && values.tags.length > 0 ? values.tags : [],
    }

    const res = await editPicture(submitData)

    // 操作成功
    if (res.data.code === 0) {
      message.success('图片信息保存成功')
      // 跳转到图片详情页
      router.push({
        path: `/picture/${pictureId}`,
      })
    } else {
      message.error('保存失败：' + res.data.message)
    }
  } catch (error: any) {
    message.error('提交失败：' + (error?.message || '网络错误'))
  }
}

const categoryOptions = ref<string[]>([])
const tagOptions = ref<string[]>([])

/**
 * 获取标签和分类选项
 * @param values
 */
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    tagOptions.value = (res.data.data.tagList ?? []).map((data: string) => {
      return {
        value: data,
        label: data,
      }
    })
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data: string) => {
      return {
        value: data,
        label: data,
      }
    })
  } else {
    message.error('获取标签分类列表失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})

// 获取老数据
const getOldPicture = async () => {
  // 获取到 id
  const id = route.query?.id
  if (id) {
    const res = await getPictureVo({
      id: BigInt(id as string),
    })
    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data
      picture.value = data
      pictureForm.name = data.name || ''
      pictureForm.introduction = data.introduction || ''
      pictureForm.category = data.category || '默认'
      pictureForm.tags = data.tags || []
    }
  }
}

onMounted(() => {
  getOldPicture()
})

// ----- 图片编辑器引用 ------
const imageCropperRef = ref()

// 编辑图片
const doEditPicture = async () => {
  // 确保图片数据已加载完成后再打开编辑器
  if (!picture.value || !picture.value.url) {
    message.warning('图片数据尚未加载完成，请稍后再试');
    return;
  }
  imageCropperRef.value?.openModal()
}

// 编辑成功事件
const onCropSuccess = (newPicture: API.PictureVo) => {
  picture.value = newPicture
}

// ----- AI 扩图引用 -----
const imageOutPaintingRef = ref()

// 打开 AI 扩图弹窗
const doImagePainting = async () => {
  imageOutPaintingRef.value?.openModal()
}

// 获取空间信息
const space = ref<API.SpaceVO>()

// 获取空间信息
const fetchSpace = async () => {
  // 优先使用 sourceSpaceId（从空间详情页跳转时传递的）
  const targetSpaceId = route.query?.sourceSpaceId || spaceId.value
  if (targetSpaceId) {
    try {
      const res = await searchTeam({
        id: BigInt(targetSpaceId as string),
      })
      if (res.data.code === 0 && res.data.data) {
        space.value = res.data.data
      }
    } catch {
      // 获取空间信息失败，静默处理
    }
  }
}

// 在组件挂载时获取空间信息
onMounted(() => {
  fetchSpace()
})
</script>

<style scoped>
#addPicturePage {
  max-width: 720px;
  margin: 0 auto;
}

#addPicturePage .edit-bar {
  text-align: center;
  margin: 16px 0;
}

.picture-preview {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background-color: #fafafa;
}

.picture-preview h3 {
  margin-bottom: 16px;
  color: #262626;
}

.preview-image {
  text-align: center;
  margin-bottom: 16px;
  padding: 16px;
  background-color: #fff;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.preview-image img {
  max-width: 100%;
  max-height: 400px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.picture-info {
  background-color: #fff;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.picture-info p {
  margin: 8px 0;
  color: #595959;
}

.picture-info strong {
  color: #262626;
}
</style>
