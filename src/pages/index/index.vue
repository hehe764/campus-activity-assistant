<template>
  <view class="page-shell discover-page">
    <SectionTitle title="本周推荐" subtitle="先看一场有代表性的活动，再决定今天想去哪里。" />
    <ActivityCard
      v-if="featuredActivity"
      :activity="featuredActivity"
      variant="featured"
      @select="openDetail"
      @favorite="handleFavorite"
    />

    <SectionTitle title="活动列表" subtitle="保留轻量分类切换，像平时刷校园信息流一样直接。" />
    <scroll-view class="category-scroll" scroll-x show-scrollbar="false">
      <view class="category-row">
        <view
          v-for="category in categories"
          :key="category"
          :class="['category-chip', { 'is-active': category === activeCategory }]"
          @click="switchCategory(category)"
        >
          <text>{{ category }}</text>
        </view>
      </view>
    </scroll-view>

    <view v-if="filteredActivities.length" class="list-stack">
      <ActivityCard
        v-for="activity in filteredActivities"
        :key="activity.id"
        :activity="activity"
        @select="openDetail"
        @favorite="handleFavorite"
      />
    </view>
    <EmptyState
      v-else-if="!isLoading"
      title="这一类暂时还没有活动"
      description="可以切换到别的分类，看看其他校园活动内容。"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onPullDownRefresh, onShow } from "@dcloudio/uni-app";
import ActivityCard from "../../components/ActivityCard.vue";
import EmptyState from "../../components/EmptyState.vue";
import SectionTitle from "../../components/SectionTitle.vue";
import {
  activityCategories,
  getActivityList,
  getFeaturedActivity,
  toggleFavorite,
} from "../../services/activity";
import { isAuthenticated } from "../../services/auth";
import type { Activity, ActivityCategory } from "../../types/activity";

const categories = activityCategories;
const activeCategory = ref<ActivityCategory>("全部");
const activities = ref<Activity[]>([]);
const featuredActivity = ref<Activity | null>(null);
const isLoading = ref(false);
const hasLoaded = ref(false);
const lastAuthState = ref(isAuthenticated());
let loadToken = 0;

const filteredActivities = computed(() => {
  return activities.value.filter((activity) => activity.id !== featuredActivity.value?.id);
});

const syncFavoriteState = (id: string, nextFavoriteState: boolean) => {
  if (featuredActivity.value?.id === id) {
    featuredActivity.value = {
      ...featuredActivity.value,
      isFavorite: nextFavoriteState,
    };
  }

  activities.value = activities.value.map((item) =>
    item.id === id
      ? {
          ...item,
          isFavorite: nextFavoriteState,
        }
      : item,
  );
};

const loadData = async (force = false) => {
  const currentAuthState = isAuthenticated();
  if (!force && hasLoaded.value && currentAuthState === lastAuthState.value) {
    return;
  }

  const currentLoadToken = ++loadToken;
  isLoading.value = true;

  try {
    const [featured, list] = await Promise.all([
      getFeaturedActivity({ skipCache: force }),
      getActivityList(activeCategory.value, { skipCache: force }),
    ]);

    if (currentLoadToken !== loadToken) {
      return;
    }

    featuredActivity.value = featured;
    activities.value = list;
    hasLoaded.value = true;
    lastAuthState.value = currentAuthState;
  } catch (error) {
    if (currentLoadToken !== loadToken) {
      return;
    }

    uni.showToast({
      title: error instanceof Error ? error.message : "活动加载失败",
      icon: "none",
    });
  } finally {
    if (currentLoadToken === loadToken) {
      isLoading.value = false;
    }
  }
};

const switchCategory = async (category: ActivityCategory) => {
  activeCategory.value = category;
  await loadData(true);
};

const openDetail = (id: string) => {
  uni.navigateTo({
    url: `/pages/detail/index?id=${id}`,
  });
};

const handleFavorite = async (id: string) => {
  if (!isAuthenticated()) {
    uni.showToast({
      title: "请先登录后再收藏",
      icon: "none",
    });
    return;
  }

  const target =
    activities.value.find((item) => item.id === id) ??
    (featuredActivity.value?.id === id ? featuredActivity.value : null);

  if (!target) {
    return;
  }

  const nextFavoriteState = !target.isFavorite;

  try {
    await toggleFavorite(id, target.isFavorite);
    syncFavoriteState(id, nextFavoriteState);
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "收藏操作失败",
      icon: "none",
    });
  }
};

onShow(() => {
  loadData(true);
});

onPullDownRefresh(async () => {
  await loadData(true);
  uni.stopPullDownRefresh();
});
</script>

<style scoped lang="scss">
.discover-page {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.category-scroll {
  white-space: nowrap;
}

.category-row {
  display: inline-flex;
  gap: 16rpx;
  padding-right: 16rpx;
}

.category-chip {
  min-width: 118rpx;
  padding: 18rpx 26rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.86);
  color: #7d86b0;
  text-align: center;
  font-size: 24rpx;
  box-shadow: 0 12rpx 32rpx rgba(79, 70, 229, 0.08);
  transition: all 0.2s ease;
}

.category-chip.is-active {
  background: linear-gradient(135deg, #4f46e5 0%, #7c73ff 100%);
  color: #ffffff;
  box-shadow: 0 16rpx 40rpx rgba(79, 70, 229, 0.24);
}

.list-stack {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
</style>
