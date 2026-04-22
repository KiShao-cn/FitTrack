<template>
  <view class="progress-bar-wrap">
    <view class="progress-header">
      <text class="progress-label">{{ label }}</text>
      <text class="progress-value">{{ displayValue }}</text>
    </view>
    <view class="progress-track">
      <view
        class="progress-fill"
        :style="{
          width: Math.min(percentage, 100) + '%',
          background: fillColor
        }"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  label: string
  percentage: number
  color?: string
  suffix?: string
}

const props = withDefaults(defineProps<Props>(), {
  color: '#4F46E5',
  suffix: '%',
})

const fillColor = computed(() => {
  if (props.percentage >= 100) return '#10B981'
  if (props.percentage >= 60) return props.color
  if (props.percentage >= 30) return '#F59E0B'
  return '#EF4444'
})

const displayValue = computed(() => {
  return `${Math.min(Math.round(props.percentage), 100)}${props.suffix}`
})
</script>

<style lang="scss" scoped>
.progress-bar-wrap {
  margin-bottom: 24rpx;
}
.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}
.progress-label {
  font-size: 26rpx;
  color: var(--ft-text-secondary, #6B7280);
}
.progress-value {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}
.progress-track {
  width: 100%;
  height: 16rpx;
  background: var(--ft-border, #E5E7EB);
  border-radius: 8rpx;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  border-radius: 8rpx;
  transition: width 0.6s ease;
}
</style>
