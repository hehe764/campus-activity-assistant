<template>
  <view :class="['activity-card', `activity-card--${variant}`]" @click="emit('select', activity.id)">
    <view :class="['cover-surface', `cover-${coverMeta.theme}`, 'card-cover', `card-cover--${variant}`]">
      <view class="cover-top">
        <text class="cover-badge">{{ coverMeta.badge }}</text>
      </view>
      <view class="cover-footer">
        <view class="cover-copy">
          <text class="cover-title">{{ coverMeta.accent }}</text>
          <text class="cover-caption">{{ activity.organizer }}</text>
        </view>
        <button class="favorite-button favorite-button--cover" @click.stop="emit('favorite', activity.id)">
          <text>{{ activity.isFavorite ? "已收藏" : "加入收藏" }}</text>
        </button>
      </view>
    </view>

    <view class="card-body section-card">
      <text class="title">{{ activity.title }}</text>
      <text v-if="variant !== 'compact'" class="summary">{{ activity.summary }}</text>

      <view class="meta-block">
        <view class="meta-chip">
          <text class="meta-label">时间</text>
          <text class="meta-value">{{ activity.date }}</text>
        </view>
        <view class="meta-chip">
          <text class="meta-label">地点</text>
          <text class="meta-value">{{ activity.location }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Activity } from "../types/activity";
import { getActivityVisual } from "../utils/activityVisual";

const props = withDefaults(
  defineProps<{
    activity: Activity;
    variant?: "default" | "featured" | "compact";
  }>(),
  {
    variant: "default",
  },
);

const emit = defineEmits<{
  (event: "select", id: string): void;
  (event: "favorite", id: string): void;
}>();

const coverMeta = computed(() => getActivityVisual(props.activity.cover));
</script>

<style scoped lang="scss">
.activity-card {
  display: flex;
  flex-direction: column;
  gap: 0;
  cursor: pointer;
}

.card-cover {
  min-height: 204rpx;
  margin-bottom: -22rpx;
}

.card-cover--featured {
  min-height: 248rpx;
}

.card-cover--compact {
  min-height: 162rpx;
}

.cover-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
}

.cover-badge {
  width: fit-content;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  font-size: 22rpx;
}

.cover-footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.cover-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.cover-title {
  font-size: 34rpx;
  font-weight: 700;
  line-height: 1.35;
}

.cover-caption {
  font-size: 22rpx;
  opacity: 0.9;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 28rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(247, 249, 255, 0.96));
}

.favorite-button {
  width: fit-content;
  padding: 12rpx 20rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  white-space: nowrap;
}

.favorite-button--cover {
  flex-shrink: 0;
  margin-left: auto;
  margin-top: 6rpx;
  color: rgba(255, 255, 255, 0.96);
  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10rpx);
}

.title {
  color: #1f2555;
  font-size: 34rpx;
  line-height: 1.45;
  font-weight: 700;
}

.summary {
  color: #66709a;
  font-size: 25rpx;
  line-height: 1.7;
}

.meta-block {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  padding: 14rpx 18rpx;
  border-radius: 20rpx;
  background: rgba(79, 70, 229, 0.05);
}

.meta-label {
  color: #8a93b8;
  font-size: 22rpx;
}

.meta-value {
  color: #56618d;
  font-size: 24rpx;
  line-height: 1.5;
}

.activity-card--compact .title {
  font-size: 30rpx;
}

.activity-card--compact .cover-title {
  font-size: 30rpx;
}
</style>
