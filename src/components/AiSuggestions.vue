<template>
  <view class="ai-suggestions" v-if="suggestions.length > 0">
    <view class="section-title">
      <text class="title-icon">🤖</text>
      <text class="title-text">AI 智能建议</text>
    </view>
    <view
      v-for="(item, idx) in suggestions"
      :key="idx"
      class="suggestion-card"
      :class="'type-' + item.type"
    >
      <view class="suggestion-icon">{{ item.icon }}</view>
      <view class="suggestion-body">
        <text class="suggestion-title">{{ item.title }}</text>
        <text class="suggestion-content">{{ item.content }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { AiSuggestion } from '@/types'

defineProps<{
  suggestions: AiSuggestion[]
}>()
</script>

<style lang="scss" scoped>
.ai-suggestions {
  padding: 0 32rpx;
}
.section-title {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  .title-icon {
    font-size: 36rpx;
    margin-right: 12rpx;
  }
  .title-text {
    font-size: 32rpx;
    font-weight: 700;
    color: var(--ft-text, #1F2937);
  }
}
.suggestion-card {
  display: flex;
  align-items: flex-start;
  padding: 24rpx;
  margin-bottom: 16rpx;
  background: var(--ft-card, #FFFFFF);
  border-radius: 20rpx;
  box-shadow: var(--ft-shadow, 0 4rpx 16rpx rgba(0,0,0,0.08));
  border-left: 6rpx solid #4F46E5;
  &.type-weight { border-left-color: #3B82F6; }
  &.type-training { border-left-color: #10B981; }
  &.type-diet { border-left-color: #F59E0B; }
  &.type-general { border-left-color: #8B5CF6; }
}
.suggestion-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
}
.suggestion-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.suggestion-title {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
  margin-bottom: 8rpx;
}
.suggestion-content {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
  line-height: 1.6;
}
</style>
