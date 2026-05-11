<template>
  <view class="page-shell auth-page">
    <view class="form-card section-card">
      <view class="notice-card">
        <text class="notice-title">环境说明</text>
        <text class="notice-text">当前页面已接真实后端接口，注册是否开放取决于后端环境配置。</text>
        <text class="notice-text">如果注册返回“账号已存在”或“不开放注册”，请直接登录或联系维护者。</text>
      </view>

      <view class="field-group">
        <text class="field-label">昵称</text>
        <input
          v-model.trim="form.nickname"
          class="field-input"
          placeholder="请输入你的昵称"
          placeholder-class="field-placeholder"
        />
      </view>

      <view class="field-group">
        <text class="field-label">账号</text>
        <input
          v-model.trim="form.account"
          class="field-input"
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
          placeholder="请输入至少 6 位密码"
          placeholder-class="field-placeholder"
        />
      </view>

      <view class="field-group">
        <text class="field-label">确认密码</text>
        <input
          v-model="form.confirmPassword"
          class="field-input"
          password
          placeholder="请再次输入密码"
          placeholder-class="field-placeholder"
        />
      </view>

      <button class="submit-button" @click="handleRegister">尝试注册</button>

      <view class="helper-row">
        <text class="helper-text">如果当前环境暂不开放注册，更建议</text>
        <text class="helper-link" @click="goLogin">直接去登录</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { reactive } from "vue";
import { ApiError } from "../../services/http";
import { registerAccount } from "../../services/auth";

const form = reactive({
  nickname: "",
  account: "",
  password: "",
  confirmPassword: "",
});

const handleRegister = async () => {
  if (!form.nickname || !form.account || !form.password || !form.confirmPassword) {
    uni.showToast({
      title: "请先填写完整信息",
      icon: "none",
    });
    return;
  }

  if (form.password.length < 6) {
    uni.showToast({
      title: "密码至少需要 6 位",
      icon: "none",
    });
    return;
  }

  if (form.password !== form.confirmPassword) {
    uni.showToast({
      title: "两次输入的密码不一致",
      icon: "none",
    });
    return;
  }

  try {
    await registerAccount({
      nickname: form.nickname,
      account: form.account,
      password: form.password,
    });

    uni.showToast({
      title: "注册成功",
      icon: "success",
    });

    setTimeout(() => {
      uni.switchTab({
        url: "/pages/index/index",
      });
    }, 300);
  } catch (error) {
    if (error instanceof ApiError && error.code === 40901) {
      uni.showToast({
        title: "当前环境暂不开放注册，请直接登录",
        icon: "none",
      });
      return;
    }

    uni.showToast({
      title: error instanceof Error ? error.message : "注册失败",
      icon: "none",
    });
  }
};

const goLogin = () => {
  uni.navigateTo({
    url: "/pages/login/index",
  });
};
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
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.98);
}

.notice-card {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  padding: 24rpx;
  border-radius: 24rpx;
  background: #fff8ef;
  border: 2rpx solid rgba(249, 115, 22, 0.08);
}

.notice-title {
  color: #1f2555;
  font-size: 28rpx;
  font-weight: 700;
}

.notice-text {
  color: #6f7888;
  font-size: 24rpx;
  line-height: 1.7;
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
  background: linear-gradient(135deg, #0f172a 0%, #4f46e5 100%);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 700;
  box-shadow: 0 18rpx 40rpx rgba(31, 37, 85, 0.22);
}

.helper-row {
  display: flex;
  justify-content: center;
  gap: 8rpx;
  font-size: 24rpx;
  flex-wrap: wrap;
}

.helper-text {
  color: #6f7888;
}

.helper-link {
  color: #4f46e5;
  font-weight: 700;
}
</style>
