import { ref, computed, watch } from 'vue'
import type { ThemeMode } from '@/types'

const themeMode = ref<ThemeMode>(
  (uni.getStorageSync('fittrack_theme') as ThemeMode) || 'light'
)

export function useTheme() {
  /** 是否为暗黑模式 */
  const isDark = computed(() => {
    if (themeMode.value === 'system') {
      // 跟随系统设置
      try {
        const res = uni.getSystemInfoSync()
        return res.theme === 'dark'
      } catch {
        return false
      }
    }
    return themeMode.value === 'dark'
  })

  /** 切换主题 */
  function setTheme(mode: ThemeMode) {
    themeMode.value = mode
    uni.setStorageSync('fittrack_theme', mode)
  }

  /** 主题 CSS 变量 */
  const themeVars = computed(() => {
    if (isDark.value) {
      return {
        '--ft-bg': '#111827',
        '--ft-card': '#1F2937',
        '--ft-text': '#F9FAFB',
        '--ft-text-secondary': '#9CA3AF',
        '--ft-border': '#374151',
        '--ft-primary': '#818CF8',
        '--ft-shadow': '0 4rpx 16rpx rgba(0,0,0,0.3)',
      }
    }
    return {
      '--ft-bg': '#F3F4F6',
      '--ft-card': '#FFFFFF',
      '--ft-text': '#1F2937',
      '--ft-text-secondary': '#6B7280',
      '--ft-border': '#E5E7EB',
      '--ft-primary': '#4F46E5',
      '--ft-shadow': '0 4rpx 16rpx rgba(0,0,0,0.08)',
    }
  })

  return {
    themeMode,
    isDark,
    themeVars,
    setTheme,
  }
}
