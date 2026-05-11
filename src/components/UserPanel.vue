<template>
  <view class="user-panel section-card">
    <view class="panel-top">
      <view class="user-head">
        <view class="avatar">
          <text class="avatar-text">{{ profile.avatar }}</text>
        </view>
        <view class="profile-copy">
          <text class="nickname">{{ profile.nickname }}</text>
          <text class="bio">{{ profile.bio }}</text>
        </view>
      </view>

      <button v-if="showLogout" class="logout-button" @click="emit('logout')">退出</button>
    </view>

    <view class="stats-grid">
      <view class="stat-box" @click="emit('jumpFavorites')">
        <text class="stat-value">{{ favoriteCount }}</text>
        <text class="stat-label">收藏活动</text>
      </view>
      <view class="stat-box" @click="emit('jumpRecents')">
        <text class="stat-value">{{ recentCount }}</text>
        <text class="stat-label">最近浏览</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { UserProfile } from "../types/user";

withDefaults(
  defineProps<{
    profile: UserProfile;
    favoriteCount: number;
    recentCount: number;
    showLogout?: boolean;
  }>(),
  {
    showLogout: false,
  },
);

const emit = defineEmits<{
  (event: "logout"): void;
  (event: "jumpFavorites"): void;
  (event: "jumpRecents"): void;
}>();
</script>

<style scoped lang="scss">
.user-panel {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.98);
}

.panel-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
}

.user-head {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 22rpx;
  min-width: 0;
}

.avatar {
  width: 108rpx;
  height: 108rpx;
  border-radius: 34rpx;
  background: linear-gradient(135deg, #4f46e5 0%, #7c73ff 100%);
  text-align: center;
  line-height: 108rpx;
  box-shadow: 0 18rpx 36rpx rgba(79, 70, 229, 0.22);
  flex-shrink: 0;
}

.avatar-text {
  color: #ffffff;
  font-size: 40rpx;
  font-weight: 700;
}

.profile-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.nickname {
  color: #1f2555;
  font-size: 38rpx;
  font-weight: 700;
}

.bio {
  color: #69739c;
  font-size: 24rpx;
  line-height: 1.7;
}

.logout-button {
  flex-shrink: 0;
  margin-top: 4rpx;
  padding: 16rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(249, 115, 22, 0.12);
  color: #ea6a1a;
  font-size: 22rpx;
  font-weight: 700;
  line-height: 1;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
}

.stat-box {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  padding: 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid rgba(31, 37, 85, 0.05);
}

.stat-value {
  color: #1f2555;
  font-size: 42rpx;
  font-weight: 700;
}

.stat-label {
  color: #7c86b0;
  font-size: 24rpx;
}
</style>
