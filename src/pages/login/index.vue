<template>
  <view class="page-shell auth-page">
    <view class="form-card section-card">
      <view class="field-group">
        <text class="field-label">账号</text>
        <input
          v-model.trim="form.account"
          class="field-input"
          autocomplete="off"
          placeholder="请输入账号"
          placeholder-class="field-placeholder"
        />
      </view>

      <view class="field-group">
        <text class="field-label">密码</text>
        <input
          v-model="form.password"
          class="field-input"
          password
          autocomplete="new-password"
          placeholder="请输入密码"
          placeholder-class="field-placeholder"
        />
      </view>

      <button class="submit-button" @click="handleLogin">立即登录</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { loginAccount } from "../../services/auth";

const form = reactive({
  account: "",
  password: "",
});

const resetForm = () => {
  form.account = "";
  form.password = "";
};

const handleLogin = async () => {
  if (!form.account || !form.password) {
    uni.showToast({
      title: "请先填写完整信息",
      icon: "none",
    });
    return;
  }

  try {
    await loginAccount({
      account: form.account,
      password: form.password,
    });

    uni.showToast({
      title: "登录成功",
      icon: "success",
    });

    setTimeout(() => {
      uni.switchTab({
        url: "/pages/index/index",
      });
    }, 300);
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : "登录失败",
      icon: "none",
    });
  }
};

onShow(() => {
  resetForm();
});
</script>

<style scoped lang="scss">
.auth-page {
  min-height: calc(100vh - 48rpx);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 24rpx;
}

.form-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  margin: auto 0;
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.98);
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.field-label {
  color: #1f2555;
  font-size: 26rpx;
  font-weight: 700;
}

.field-input {
  height: 92rpx;
  padding: 0 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  color: #1f2555;
  font-size: 28rpx;
  border: 2rpx solid rgba(31, 37, 85, 0.06);
}

.field-placeholder {
  color: #9aa4b2;
}

.submit-button {
  margin-top: 8rpx;
  padding: 28rpx 24rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #4f46e5 0%, #7c73ff 100%);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 700;
  box-shadow: 0 18rpx 40rpx rgba(79, 70, 229, 0.22);
}
</style>
