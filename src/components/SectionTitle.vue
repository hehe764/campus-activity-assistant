<template>
  <view class="section-title">
    <view class="title-row">
      <text class="title">{{ title }}</text>
      <text class="title-mark">·</text>
    </view>
    <text v-if="subtitle" class="subtitle">{{ subtitle }}</text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  subtitle?: string;
}>();
</script>

<style scoped lang="scss">
.section-title {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.title {
  color: #1f2555;
  font-size: 36rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.title-mark {
  color: #f97316;
  font-size: 36rpx;
  font-weight: 700;
  line-height: 1;
}

.subtitle {
  color: #7882aa;
  font-size: 24rpx;
  line-height: 1.6;
}
</style>
