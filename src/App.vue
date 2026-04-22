<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { initCloud } from '@/utils/cloud'
import { useUser } from '@/composables/useUser'

onLaunch(() => {
  // 初始化微信云开发
  initCloud()

  // 自动登录
  const { login } = useUser()
  login()
})
</script>

<style lang="scss">
/* 全局基础样式 */
page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
    'Helvetica Neue', Arial, sans-serif;
  font-size: 28rpx;
  line-height: 1.5;
  color: #1F2937;
  background-color: #F3F4F6;
  -webkit-font-smoothing: antialiased;
}

/* 全局滚动条隐藏 */
::-webkit-scrollbar {
  display: none;
}

/* 统一 box-sizing */
view, text, input, button, image, scroll-view {
  box-sizing: border-box;
}

/* 重置 button 样式 */
button {
  margin: 0;
  padding: 0;
  background: none;
  border: none;
  border-radius: 0;
  line-height: inherit;
  font-size: inherit;
  &::after {
    border: none;
  }
}

/* 安全区域适配 */
.safe-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}

/* 通用动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
