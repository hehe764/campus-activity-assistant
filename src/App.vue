<script lang="ts">
export default {};
</script>

<style lang="scss">
page {
  --page-bg: #fffdf9;
  --card-bg: rgba(255, 255, 255, 0.94);
  --card-bg-strong: #ffffff;
  --text-main: #1f2555;
  --text-muted: #66709a;
  --text-soft: #8a93b8;
  --line-soft: rgba(31, 37, 85, 0.06);
  --primary: #4f46e5;
  --primary-deep: #3730a3;
  --accent: #f97316;
  --accent-soft: rgba(249, 115, 22, 0.12);
  --shadow-card: 0 20rpx 48rpx rgba(31, 37, 85, 0.08);
  background:
    radial-gradient(circle at top right, rgba(249, 115, 22, 0.08), transparent 22%),
    linear-gradient(180deg, #fffefe 0%, #fffdfa 42%, #fffaf5 100%);
  color: var(--text-main);
  font-family: "SimSun", "Songti SC", "STSong", serif;
}

view,
text,
button {
  box-sizing: border-box;
}

button {
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  line-height: 1;
}

button::after {
  border: none;
}

.page-shell {
  min-height: 100vh;
  padding: 24rpx 24rpx 44rpx;
}

.section-card {
  border: 1rpx solid rgba(31, 37, 85, 0.05);
  border-radius: 30rpx;
  background: var(--card-bg);
  box-shadow: var(--shadow-card);
}

.cover-surface {
  position: relative;
  overflow: hidden;
  border-radius: 28rpx;
  min-height: 220rpx;
  padding: 28rpx;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.cover-lecture {
  background: #5b56e8;
}

.cover-contest {
  background: #243042;
}

.cover-club {
  background: #1f8fb1;
}

.cover-volunteer {
  background: #ee8a3a;
}
</style>
