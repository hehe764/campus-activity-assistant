<template>
  <view class="empty-card section-card">
    <view class="icon-wrap">
      <view class="icon-core"></view>
    </view>
    <text class="title">{{ title }}</text>
    <text class="description">{{ description }}</text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  description: string;
}>();
</script>

<style scoped lang="scss">
.empty-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 54rpx 32rpx;
  text-align: center;
  background:
    radial-gradient(circle at top right, rgba(79, 70, 229, 0.08), transparent 26%),
    rgba(255, 255, 255, 0.92);
}

.icon-wrap {
  width: 98rpx;
  height: 98rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, rgba(79, 70, 229, 0.12), rgba(249, 115, 22, 0.12));
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-core {
  width: 38rpx;
  height: 38rpx;
  border-radius: 14rpx;
  background: linear-gradient(135deg, #4f46e5 0%, #f97316 100%);
  box-shadow: 0 10rpx 24rpx rgba(79, 70, 229, 0.2);
}

.title {
  color: #1f2555;
  font-size: 30rpx;
  font-weight: 700;
}

.description {
  max-width: 460rpx;
  color: #7a84ac;
  font-size: 24rpx;
  line-height: 1.7;
}
</style>
