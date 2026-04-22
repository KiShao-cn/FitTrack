<template>
  <view class="exercise-picker" v-if="visible">
    <view class="picker-mask" @tap="emit('close')" />
    <view class="picker-panel">
      <view class="picker-header">
        <text class="picker-title">选择动作</text>
        <text class="picker-close" @tap="emit('close')">✕</text>
      </view>

      <!-- 搜索框 -->
      <view class="search-box">
        <input
          class="search-input"
          placeholder="搜索动作名称"
          :value="keyword"
          @input="keyword = ($event as any).detail.value"
        />
      </view>

      <!-- 分类 Tab -->
      <scroll-view scroll-x class="category-tabs">
        <view
          v-for="cat in categories"
          :key="cat"
          class="cat-tab"
          :class="{ active: selectedCat === cat }"
          @tap="selectedCat = cat"
        >
          {{ cat }}
        </view>
      </scroll-view>

      <!-- 动作列表 -->
      <scroll-view scroll-y class="exercise-list">
        <view
          v-for="ex in filteredList"
          :key="ex.id"
          class="exercise-item"
          @tap="selectExercise(ex)"
        >
          <view class="ex-info">
            <text class="ex-name">{{ ex.name }}</text>
            <text class="ex-cat">{{ ex.categoryName }}</text>
          </view>
          <text class="ex-default">
            {{ ex.defaultSets }}×{{ ex.defaultReps }}
            {{ ex.defaultWeight > 0 ? ex.defaultWeight + 'kg' : '' }}
          </text>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Exercise } from '@/types'
import { exerciseDatabase, getExercisesByCategory, searchExercises } from '@/utils/exercise-database'

defineProps<{ visible: boolean }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select', exercise: Exercise): void
}>()

const keyword = ref('')
const selectedCat = ref('全部')

const categories = computed(() => {
  const cats = Object.keys(getExercisesByCategory())
  return ['全部', ...cats]
})

const filteredList = computed(() => {
  let list = keyword.value ? searchExercises(keyword.value) : exerciseDatabase
  if (selectedCat.value !== '全部') {
    list = list.filter((ex) => ex.categoryName === selectedCat.value)
  }
  return list
})

function selectExercise(ex: Exercise) {
  emit('select', ex)
  emit('close')
}
</script>

<style lang="scss" scoped>
.exercise-picker {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
}
.picker-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
}
.picker-panel {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 75vh;
  background: var(--ft-card, #FFFFFF);
  border-radius: 32rpx 32rpx 0 0;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
}
.picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
}
.picker-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
}
.picker-close {
  font-size: 36rpx;
  color: var(--ft-text-secondary, #6B7280);
  padding: 8rpx;
}
.search-box {
  padding: 16rpx 32rpx;
}
.search-input {
  width: 100%;
  height: 72rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 16rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: var(--ft-text, #1F2937);
}
.category-tabs {
  white-space: nowrap;
  padding: 0 32rpx 16rpx;
}
.cat-tab {
  display: inline-block;
  padding: 10rpx 24rpx;
  margin-right: 16rpx;
  font-size: 24rpx;
  border-radius: 24rpx;
  background: var(--ft-bg, #F3F4F6);
  color: var(--ft-text-secondary, #6B7280);
  &.active {
    background: #4F46E5;
    color: #FFFFFF;
  }
}
.exercise-list {
  flex: 1;
  padding: 0 32rpx;
}
.exercise-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
}
.ex-info {
  display: flex;
  flex-direction: column;
}
.ex-name {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}
.ex-cat {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 4rpx;
}
.ex-default {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
}
</style>
