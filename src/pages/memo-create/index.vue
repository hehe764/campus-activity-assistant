<template>
  <view class="page-shell memo-create-page">
    <view class="memo-detail section-card">
      <button class="close-button" aria-label="关闭页面" @click="handleClose">
        <view class="close-button__icon">
          <view class="close-button__line close-button__line--left"></view>
          <view class="close-button__line close-button__line--right"></view>
        </view>
      </button>

      <input
        v-model.trim="form.title"
        class="memo-detail__title-input"
        maxlength="24"
        placeholder="请输入备忘标题"
        placeholder-class="memo-detail__placeholder"
      />
      <textarea
        v-model="form.content"
        class="memo-detail__content-input"
        maxlength="-1"
        auto-height
        placeholder="请输入备忘内容"
        placeholder-class="memo-detail__placeholder"
      />
    </view>

    <view class="action-row">
      <button v-if="form.id" class="delete-button" @click="handleDelete">删除备忘</button>
      <button class="save-button" @click="handleSave">保存备忘</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { isAuthenticated } from "../../services/auth";
import { deleteMemo, getMemoDetail, saveMemo } from "../../services/memo";

const form = reactive({
  id: "",
  title: "",
  content: "",
});

onLoad(async (options) => {
  if (!isAuthenticated()) {
    uni.showToast({
      title: "请先登录后再编辑备忘录",
      icon: "none",
    });
    setTimeout(() => {
      uni.navigateTo({
        url: "/pages/login/index",
      });
    }, 250);
    return;
  }

  const memoId = typeof options?.id === "string" ? options.id : "";
  uni.setNavigationBarTitle({
    title: memoId ? "修改备忘录" : "新建备忘录",
  });

  if (!memoId) {
    return;
  }

  try {
    const memo = await getMemoDetail(memoId, { skipCache: true });
    form.id = memo.id;
    form.title = memo.title;
    form.content = memo.content;
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "备忘录加载失败",
      icon: "none",
    });
  }
});

const handleClose = () => {
  const pages = getCurrentPages();

  if (pages.length > 1) {
    uni.navigateBack();
    return;
  }

  uni.switchTab({
    url: "/pages/memo/index",
  });
};

const handleSave = async () => {
  try {
    await saveMemo({
      id: form.id || undefined,
      title: form.title,
      content: form.content,
    });

    uni.showToast({
      title: "保存成功",
      icon: "success",
    });

    setTimeout(() => {
      handleClose();
    }, 250);
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "保存失败",
      icon: "none",
    });
  }
};

const handleDelete = async () => {
  if (!form.id) {
    return;
  }

  try {
    await deleteMemo(form.id);
    uni.showToast({
      title: "删除成功",
      icon: "success",
    });

    setTimeout(() => {
      handleClose();
    }, 250);
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "删除失败",
      icon: "none",
    });
  }
};
</script>

<style scoped lang="scss">
.memo-create-page {
  display: flex;
  flex-direction: column;
  padding-bottom: 148rpx;
}

.memo-detail {
  position: relative;
  min-height: calc(100vh - 48rpx);
  padding: 52rpx 40rpx 52rpx;
  background: rgba(255, 255, 255, 0.98);
}

.close-button {
  position: absolute;
  top: 22rpx;
  right: 22rpx;
  width: 62rpx;
  height: 62rpx;
  border-radius: 999rpx;
  border: 2rpx solid rgba(31, 37, 85, 0.3);
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-button__icon {
  position: relative;
  width: 24rpx;
  height: 24rpx;
}

.close-button__line {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 24rpx;
  height: 3rpx;
  border-radius: 999rpx;
  background: #1f2555;
}

.close-button__line--left {
  transform: translate(-50%, -50%) rotate(45deg);
}

.close-button__line--right {
  transform: translate(-50%, -50%) rotate(-45deg);
}

.memo-detail__title-input {
  width: 100%;
  margin-top: 36rpx;
  padding: 0;
  border: 0;
  background: transparent;
  color: #1f2555;
  font-size: 42rpx;
  font-weight: 700;
  line-height: 1.35;
}

.memo-detail__content-input {
  width: 100%;
  min-height: 760rpx;
  margin-top: 54rpx;
  padding: 0;
  border: 0;
  background: transparent;
  color: #4f587f;
  font-size: 24rpx;
  line-height: 1.9;
  text-align: justify;
}

.memo-detail__placeholder {
  color: #9aa4b2;
}

.action-row {
  position: fixed;
  left: 50%;
  bottom: calc(env(safe-area-inset-bottom) + 40rpx);
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 18rpx;
  z-index: 20;
}

.save-button,
.delete-button {
  min-width: 220rpx;
  padding: 26rpx 46rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 700;
}

.save-button {
  background: #efe1bc;
  color: #5d4a24;
  box-shadow: 0 18rpx 40rpx rgba(210, 184, 120, 0.24);
}

.delete-button {
  background: #ffffff;
  color: #d2643f;
  border: 2rpx solid rgba(210, 100, 63, 0.2);
  box-shadow: 0 18rpx 40rpx rgba(31, 37, 85, 0.08);
}
</style>
