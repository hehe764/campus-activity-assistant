<template>
  <view class="page-shell memo-page">
    <view v-if="!loggedIn" class="auth-entry section-card">
      <view class="auth-copy">
        <text class="auth-label">Memo Access</text>
        <text class="auth-title">登录后才能同步你的备忘录。</text>
        <text class="auth-desc">备忘录已经接入真实后端接口，登录后新增、修改和删除都会真实保存。</text>
      </view>
      <view class="auth-actions">
        <button class="primary-action" @click="goLogin">去登录</button>
        <button class="secondary-action" @click="goRegister">去注册</button>
      </view>
    </view>

    <view v-else class="memo-board section-card">
      <view class="board-head">
        <text class="board-title">校园备忘</text>
        <text class="board-desc">把最近想做的事记下来，点击卡片可以展开编辑。</text>
      </view>

      <view v-if="memoItems.length" class="memo-grid">
        <view
          v-for="item in memoItems"
          :key="item.id"
          class="memo-note"
          @click="openMemo(item.id)"
        >
          <text class="memo-note__title">{{ item.title }}</text>
          <text class="memo-note__content">{{ item.content }}</text>
        </view>
      </view>
      <EmptyState
        v-else-if="!isLoading"
        title="还没有备忘录"
        description="点右下角加号就能新建一条，把课程、活动和日常安排记下来。"
      />

      <button class="add-note-button" aria-label="添加备忘" @click="handleAddMemo">
        <view class="add-note-button__icon">
          <view class="add-note-button__line add-note-button__line--horizontal"></view>
          <view class="add-note-button__line add-note-button__line--vertical"></view>
        </view>
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import EmptyState from "../../components/EmptyState.vue";
import { isAuthenticated } from "../../services/auth";
import { getMemoList } from "../../services/memo";
import type { MemoItem } from "../../types/memo";

const memoItems = ref<MemoItem[]>([]);
const loggedIn = ref(isAuthenticated());
const isLoading = ref(false);
const hasLoaded = ref(false);
const lastAuthState = ref(isAuthenticated());

const loadMemos = async (force = false) => {
  const currentAuthState = isAuthenticated();
  loggedIn.value = currentAuthState;

  if (!currentAuthState) {
    memoItems.value = [];
    hasLoaded.value = false;
    return;
  }

  if (!force && hasLoaded.value && currentAuthState === lastAuthState.value) {
    return;
  }

  isLoading.value = true;
  try {
    memoItems.value = await getMemoList({ skipCache: force });
    hasLoaded.value = true;
    lastAuthState.value = currentAuthState;
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "备忘录加载失败",
      icon: "none",
    });
  } finally {
    isLoading.value = false;
  }
};

const openMemo = (id: string) => {
  uni.navigateTo({
    url: `/pages/memo-create/index?id=${id}`,
  });
};

const handleAddMemo = () => {
  uni.navigateTo({
    url: "/pages/memo-create/index",
  });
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

onShow(() => {
  loadMemos(true);
});
</script>

<style scoped lang="scss">
.memo-page {
  display: flex;
  flex-direction: column;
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

.memo-board {
  position: relative;
  min-height: calc(100vh - 48rpx);
  padding: 30rpx 24rpx 110rpx;
  background: rgba(255, 255, 255, 0.98);
}

.board-head {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.board-title {
  color: #1f2555;
  font-size: 38rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.board-desc {
  color: #6f7898;
  font-size: 24rpx;
  line-height: 1.7;
}

.memo-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
}

.memo-note {
  min-height: 230rpx;
  padding: 22rpx 18rpx;
  border-radius: 26rpx;
  background: #ffffff;
  border: 2rpx solid rgba(31, 37, 85, 0.16);
  box-shadow: 0 14rpx 28rpx rgba(31, 37, 85, 0.04);
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.memo-note:active {
  transform: translateY(2rpx);
  border-color: rgba(249, 115, 22, 0.36);
  box-shadow: 0 10rpx 20rpx rgba(249, 115, 22, 0.1);
}

.memo-note__title {
  color: #1f2555;
  font-size: 28rpx;
  font-weight: 700;
  line-height: 1.4;
}

.memo-note__content {
  color: #69739c;
  font-size: 22rpx;
  line-height: 1.75;
  max-height: 154rpx;
  overflow: hidden;
}

.add-note-button {
  position: fixed;
  right: 36rpx;
  bottom: calc(env(safe-area-inset-bottom) + 124rpx);
  width: 92rpx;
  height: 92rpx;
  border-radius: 999rpx;
  border: 3rpx solid rgba(31, 37, 85, 0.22);
  background: #ffffff;
  box-shadow: 0 16rpx 28rpx rgba(31, 37, 85, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
}

.add-note-button__icon {
  position: relative;
  width: 34rpx;
  height: 34rpx;
}

.add-note-button__line {
  position: absolute;
  left: 50%;
  top: 50%;
  background: #1f2555;
  border-radius: 999rpx;
  transform: translate(-50%, -50%);
}

.add-note-button__line--horizontal {
  width: 34rpx;
  height: 4rpx;
}

.add-note-button__line--vertical {
  width: 4rpx;
  height: 34rpx;
}
</style>
