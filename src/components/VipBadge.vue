<template>
  <span v-if="isVip" class="vip-badge" :class="size" :title="tooltipText">
    VIP
  </span>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { Tooltip as ATooltip } from 'ant-design-vue'
import { isVipUser } from '@/utils/vipUtils'

interface Props {
  user?: API.UserVo | null
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  user: null,
  size: 'medium'
})

const isVip = computed(() => isVipUser(props.user))

const tooltipText = 'VIP会员'
</script>

<style scoped>
.vip-badge {
  display: inline-block;
  background: linear-gradient(135deg, #ff6b35, #f7931e);
  color: #fff;
  font-weight: 600;
  border-radius: 4px;
  letter-spacing: 0.5px;
  font-family: 'Arial', sans-serif;
}

.vip-badge.small {
  padding: 1px 4px;
  font-size: 10px;
}

.vip-badge.medium {
  padding: 2px 6px;
  font-size: 11px;
}

.vip-badge.large {
  padding: 3px 8px;
  font-size: 12px;
}
</style>