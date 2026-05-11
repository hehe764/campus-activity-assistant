<template>
  <view class="page-shell profile-page">
    <view v-if="!loggedIn" class="auth-entry section-card">
      <view class="auth-copy">
        <text class="auth-label">Daily Access</text>
        <text class="auth-title">登录后，收藏和浏览会更像你自己的校园活动助手。</text>
        <text class="auth-desc">
          当前项目已经接上真实后端接口，登录后可以同步你的收藏、最近浏览和备忘录数据。
        </text>
      </view>
      <view class="auth-actions">
        <button class="primary-action" @click="goLogin">去登录</button>
        <button class="secondary-action" @click="goRegister">去注册</button>
      </view>
    </view>

    <UserPanel
      :profile="profile"
      :favorite-count="favorites.length"
      :recent-count="recentActivities.length"
      :show-logout="loggedIn"
      @logout="handleLogout"
      @jump-favorites="scrollToSection('#favorites-section')"
      @jump-recents="scrollToSection('#recents-section')"
    />

    <view id="favorites-section" class="section-anchor">
      <view class="section-head">
        <SectionTitle title="我的收藏" subtitle="把感兴趣的活动先留在这里，空闲时再慢慢挑。" />
        <button v-if="loggedIn && favorites.length" class="clear-button" @click="clearFavorites">一键清空</button>
      </view>
    </view>
    <view v-if="favorites.length" class="list-stack">
      <ActivityCard
        v-for="activity in favorites"
        :key="activity.id"
        :activity="activity"
        variant="compact"
        @select="openDetail"
        @favorite="handleFavorite"
      />
    </view>
    <EmptyState
      v-else-if="!isLoading"
      title="你还没有收藏活动"
      description="先去发现页逛一逛，把喜欢的活动保存下来。"
    />

    <view id="recents-section" class="section-anchor">
      <view class="section-head">
        <SectionTitle title="最近浏览" subtitle="打开过的活动会自动留下记录，方便你回头继续看。" />
        <button v-if="loggedIn && recentActivities.length" class="clear-button" @click="clearRecents">一键清空</button>
      </view>
    </view>
    <view v-if="recentActivities.length" class="list-stack">
      <ActivityCard
        v-for="activity in recentActivities"
        :key="activity.id"
        :activity="activity"
        variant="compact"
        @select="openDetail"
        @favorite="handleFavorite"
      />
    </view>
    <EmptyState
      v-else-if="!isLoading"
      title="最近浏览还是空的"
      description="从发现页点开一条活动详情，这里就会自动出现记录。"
    />
  </view>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import ActivityCard from "../../components/ActivityCard.vue";
import EmptyState from "../../components/EmptyState.vue";
import SectionTitle from "../../components/SectionTitle.vue";
import UserPanel from "../../components/UserPanel.vue";
import { ApiError } from "../../services/http";
import {
  clearAuthState,
  fetchCurrentUser,
  getDisplayProfile,
  isAuthenticated,
  logoutAccount,
} from "../../services/auth";
import {
  clearFavoriteActivities,
  clearRecentActivities,
  getFavoriteActivities,
  getRecentActivities,
  toggleFavorite,
} from "../../services/activity";
import type { Activity } from "../../types/activity";
import type { UserProfile } from "../../types/user";

const profile = ref<UserProfile>(getDisplayProfile());
const favorites = ref<Activity[]>([]);
const recentActivities = ref<Activity[]>([]);
const loggedIn = ref(isAuthenticated());
const isLoading = ref(false);
const hasLoaded = ref(false);
const lastAuthState = ref(isAuthenticated());
let loadToken = 0;

const resetGuestView = () => {
  profile.value = getDisplayProfile();
  favorites.value = [];
  recentActivities.value = [];
  loggedIn.value = false;
  hasLoaded.value = false;
};

const loadPageData = async (force = false) => {
  const currentAuthState = isAuthenticated();
  loggedIn.value = currentAuthState;

  if (!currentAuthState) {
    resetGuestView();
    return;
  }

  if (!force && hasLoaded.value && currentAuthState === lastAuthState.value) {
    return;
  }

  const currentLoadToken = ++loadToken;
  isLoading.value = true;

  try {
    const [userInfo, favoriteList, recentList] = await Promise.all([
      fetchCurrentUser({ skipCache: force }),
      getFavoriteActivities({ skipCache: force }),
      getRecentActivities({ skipCache: force }),
    ]);

    if (currentLoadToken !== loadToken) {
      return;
    }

    profile.value = userInfo;
    favorites.value = favoriteList;
    recentActivities.value = recentList;
    hasLoaded.value = true;
    lastAuthState.value = currentAuthState;
  } catch (error) {
    if (currentLoadToken !== loadToken) {
      return;
    }

    if (error instanceof ApiError && (error.code === 40003 || error.code === 40004)) {
      clearAuthState();
      resetGuestView();
    }

    uni.showToast({
      title: error instanceof Error ? error.message : "个人数据加载失败",
      icon: "none",
    });
  } finally {
    if (currentLoadToken === loadToken) {
      isLoading.value = false;
    }
  }
};

const syncFavoriteState = (id: string, nextFavoriteState: boolean) => {
  if (nextFavoriteState) {
    const recentTarget = recentActivities.value.find((item) => item.id === id);
    if (recentTarget && !favorites.value.some((item) => item.id === id)) {
      favorites.value = [{ ...recentTarget, isFavorite: true }, ...favorites.value];
    }
  } else {
    favorites.value = favorites.value.filter((item) => item.id !== id);
  }

  recentActivities.value = recentActivities.value.map((item) =>
    item.id === id
      ? {
          ...item,
          isFavorite: nextFavoriteState,
        }
      : item,
  );
};

const scrollToSection = (selector: string) => {
  uni.pageScrollTo({
    selector,
    duration: 260,
  });
};

const openDetail = (id: string) => {
  uni.navigateTo({
    url: `/pages/detail/index?id=${id}`,
  });
};

const handleFavorite = async (id: string) => {
  const target =
    favorites.value.find((item) => item.id === id) ??
    recentActivities.value.find((item) => item.id === id);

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

const clearFavorites = async () => {
  try {
    await clearFavoriteActivities();
    favorites.value = [];
    uni.showToast({
      title: "已清空收藏",
      icon: "success",
    });
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "清空收藏失败",
      icon: "none",
    });
  }
};

const clearRecents = async () => {
  try {
    await clearRecentActivities();
    recentActivities.value = [];
    uni.showToast({
      title: "已清空浏览",
      icon: "success",
    });
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "清空浏览失败",
      icon: "none",
    });
  }
};

const goLogin = () => {
  uni.navigateTo({
    url: "/pages/login/index",
  });
};

const goRegister = () => {
  uni.navigateTo({
    url: "/pages/register/index",
  });
};

const handleLogout = async () => {
  await logoutAccount();
  resetGuestView();
  uni.showToast({
    title: "已退出登录",
    icon: "success",
  });
};

onShow(() => {
  loadPageData(true);
});
</script>

<style scoped lang="scss">
.profile-page {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.auth-entry {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
  padding: 28rpx;
  background: rgba(255, 255, 255, 0.98);
}

.auth-copy {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.auth-label {
  width: fit-content;
  padding: 10rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(79, 70, 229, 0.08);
  color: #4f46e5;
  font-size: 22rpx;
  font-weight: 700;
}

.auth-title {
  color: #1f2555;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1.45;
}

.auth-desc {
  color: #69739c;
  font-size: 24rpx;
  line-height: 1.7;
}

.auth-actions {
  display: flex;
  gap: 18rpx;
}

.primary-action,
.secondary-action {
  flex: 1;
  padding: 24rpx 20rpx;
  border-radius: 999rpx;
  text-align: center;
  font-size: 26rpx;
  font-weight: 700;
}

.primary-action {
  color: #ffffff;
  background: linear-gradient(135deg, #4f46e5 0%, #7c73ff 100%);
  box-shadow: 0 18rpx 40rpx rgba(79, 70, 229, 0.22);
}

.secondary-action {
  color: #f97316;
  background: rgba(249, 115, 22, 0.1);
}

.section-anchor {
  scroll-margin-top: 20rpx;
}

.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.clear-button {
  flex-shrink: 0;
  margin-top: 6rpx;
  padding: 14rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(249, 115, 22, 0.1);
  color: #ea6a1a;
  font-size: 22rpx;
  font-weight: 700;
  line-height: 1;
}

.list-stack {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}
</style>
