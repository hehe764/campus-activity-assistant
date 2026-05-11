<template>
  <view v-if="activity" class="page-shell detail-page">
    <view :class="['cover-surface', `cover-${coverMeta.theme}`, 'detail-cover']">
      <view class="detail-cover-top">
        <text class="detail-cover-badge">{{ coverMeta.badge }}</text>
        <button class="detail-mini-favorite" @click="handleFavorite">
          <text>{{ activity.isFavorite ? "已收藏" : "收藏" }}</text>
        </button>
      </view>
      <view class="detail-cover-bottom">
        <view class="detail-cover-copy">
          <text class="detail-cover-title">{{ activity.title }}</text>
          <text class="detail-cover-subtitle">{{ coverMeta.accent }}</text>
        </view>
      </view>
    </view>

    <view class="headline-card section-card">
      <view class="headline-top">
        <text class="category-pill">{{ activity.category }}</text>
        <text class="headline-flag">校园日常推荐</text>
      </view>
      <text class="headline-summary">{{ activity.summary }}</text>
    </view>

    <view class="info-grid">
      <view class="info-item section-card">
        <text class="info-label">时间</text>
        <text class="info-value">{{ activity.date }}</text>
      </view>
      <view class="info-item section-card">
        <text class="info-label">地点</text>
        <text class="info-value">{{ activity.location }}</text>
      </view>
      <view class="info-item section-card">
        <text class="info-label">主办方</text>
        <text class="info-value">{{ activity.organizer }}</text>
      </view>
    </view>

    <SectionTitle title="活动介绍" subtitle="把一场活动讲清楚，页面看起来才更像真实的小程序内容。" />
    <view class="content-card section-card">
      <text v-for="paragraph in paragraphs" :key="paragraph" class="paragraph">
        {{ paragraph }}
      </text>
    </view>

    <SectionTitle title="参加前知道" subtitle="保留轻量信息提示，让用户能快速判断要不要去参加。" />
    <view class="notice-card section-card">
      <view v-for="item in activity.notice" :key="item" class="notice-row">
        <text class="notice-dot"></text>
        <text class="notice-text">{{ item }}</text>
      </view>
    </view>

    <view class="action-bar">
      <button class="action-button" @click="handleFavorite">
        <text>{{ activity.isFavorite ? "取消收藏" : "加入收藏" }}</text>
      </button>
    </view>
  </view>

  <view v-else-if="!isLoading" class="page-shell">
    <EmptyState
      title="活动内容暂时没有找到"
      description="可以返回上一页，再重新打开想查看的活动。"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import EmptyState from "../../components/EmptyState.vue";
import SectionTitle from "../../components/SectionTitle.vue";
import { getActivityDetail, markActivityViewed, toggleFavorite } from "../../services/activity";
import { isAuthenticated } from "../../services/auth";
import type { Activity } from "../../types/activity";
import { getActivityVisual } from "../../utils/activityVisual";

const activityId = ref("");
const activity = ref<Activity | null>(null);
const isLoading = ref(false);

const coverMeta = computed(() => {
  return activity.value ? getActivityVisual(activity.value.cover) : getActivityVisual("lecture");
});

const paragraphs = computed(() => {
  if (!activity.value?.content) {
    return [];
  }

  return activity.value.content.split("\n\n");
});

const loadDetail = async () => {
  if (!activityId.value) {
    return;
  }

  isLoading.value = true;
  try {
    activity.value = await getActivityDetail(activityId.value, { skipCache: true });
  } catch (error) {
    activity.value = null;
    uni.showToast({
      title: error instanceof Error ? error.message : "活动详情加载失败",
      icon: "none",
    });
  } finally {
    isLoading.value = false;
  }
};

const handleFavorite = async () => {
  if (!activity.value) {
    return;
  }

  if (!isAuthenticated()) {
    uni.showToast({
      title: "请先登录后再收藏",
      icon: "none",
    });
    return;
  }

  const nextFavoriteState = !activity.value.isFavorite;

  try {
    await toggleFavorite(activity.value.id, activity.value.isFavorite);
    activity.value = {
      ...activity.value,
      isFavorite: nextFavoriteState,
    };
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "收藏操作失败",
      icon: "none",
    });
  }
};

const recordView = async () => {
  if (!activityId.value || !isAuthenticated()) {
    return;
  }

  try {
    await markActivityViewed(activityId.value);
  } catch {
    // 最近浏览记录失败不阻塞详情页展示
  }
};

onLoad((query) => {
  activityId.value = String(query?.id ?? "");
  loadDetail();
  recordView();
});
</script>

<style scoped lang="scss">
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding-bottom: 180rpx;
}

.detail-cover {
  min-height: 340rpx;
}

.detail-cover-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.detail-cover-badge {
  width: fit-content;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  font-size: 22rpx;
}

.detail-mini-favorite {
  padding: 12rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 700;
}

.detail-cover-bottom {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20rpx;
}

.detail-cover-copy {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.detail-cover-title {
  max-width: 520rpx;
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.3;
}

.detail-cover-subtitle {
  font-size: 24rpx;
  line-height: 1.6;
  opacity: 0.9;
}

.headline-card {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 28rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(246, 248, 255, 0.96));
}

.headline-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.category-pill,
.headline-flag {
  width: fit-content;
  padding: 12rpx 20rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
}

.category-pill {
  color: #4f46e5;
  background: rgba(79, 70, 229, 0.1);
}

.headline-flag {
  color: #f97316;
  background: rgba(249, 115, 22, 0.1);
}

.headline-summary {
  color: #66709a;
  font-size: 26rpx;
  line-height: 1.7;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  min-height: 132rpx;
  padding: 24rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(243, 246, 255, 0.94));
}

.info-item:last-child {
  grid-column: 1 / -1;
}

.info-label {
  color: #8a93b8;
  font-size: 22rpx;
}

.info-value {
  color: #1f2555;
  font-size: 28rpx;
  line-height: 1.5;
  font-weight: 600;
}

.content-card,
.notice-card {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 28rpx;
}

.paragraph {
  color: #56618d;
  font-size: 28rpx;
  line-height: 1.8;
}

.notice-row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
}

.notice-dot {
  width: 12rpx;
  height: 12rpx;
  margin-top: 14rpx;
  border-radius: 999rpx;
  background: #4f46e5;
  flex-shrink: 0;
}

.notice-text {
  color: #56618d;
  font-size: 26rpx;
  line-height: 1.7;
}

.action-bar {
  position: fixed;
  left: 28rpx;
  right: 28rpx;
  bottom: calc(env(safe-area-inset-bottom) + 20rpx);
}

.action-button {
  width: 100%;
  padding: 26rpx 24rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #4f46e5 0%, #7c73ff 100%);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 700;
  box-shadow: 0 18rpx 40rpx rgba(79, 70, 229, 0.28);
}
</style>
