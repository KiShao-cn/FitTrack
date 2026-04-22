<template>
  <view class="food-picker" v-if="visible">
    <view class="picker-mask" @tap="emit('close')" />
    <view class="picker-panel">
      <view class="picker-header">
        <text class="picker-title">选择食物</text>
        <text class="picker-close" @tap="emit('close')">✕</text>
      </view>

      <!-- 搜索 -->
      <view class="search-box">
        <input
          class="search-input"
          placeholder="搜索食物名称"
          :value="keyword"
          @input="keyword = ($event as any).detail.value"
        />
      </view>

      <!-- 食物列表 -->
      <scroll-view scroll-y class="food-list">
        <view
          v-for="food in filteredFoods"
          :key="food.id"
          class="food-item"
          @tap="selectFood(food)"
        >
          <view class="food-info">
            <text class="food-name">{{ food.name }}</text>
            <text class="food-detail">
              {{ food.caloriesPer100g }}kcal/100g · 蛋白{{ food.proteinPer100g }}g
            </text>
          </view>
          <view class="food-macro">
            <text class="macro-tag protein">P{{ food.proteinPer100g }}</text>
            <text class="macro-tag carbs">C{{ food.carbsPer100g }}</text>
            <text class="macro-tag fat">F{{ food.fatPer100g }}</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FoodTemplate } from '@/types'
import { foodDatabase, searchFoods } from '@/utils/food-database'

defineProps<{ visible: boolean }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select', food: FoodTemplate): void
}>()

const keyword = ref('')

const filteredFoods = computed(() => {
  return keyword.value ? searchFoods(keyword.value) : foodDatabase
})

function selectFood(food: FoodTemplate) {
  emit('select', food)
  emit('close')
}
</script>

<style lang="scss" scoped>
.food-picker {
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
  height: 70vh;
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
.food-list {
  flex: 1;
  padding: 0 32rpx;
}
.food-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
}
.food-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.food-name {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}
.food-detail {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 6rpx;
}
.food-macro {
  display: flex;
  gap: 8rpx;
}
.macro-tag {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-weight: 600;
  &.protein { background: #DBEAFE; color: #2563EB; }
  &.carbs { background: #FEF3C7; color: #D97706; }
  &.fat { background: #FEE2E2; color: #DC2626; }
}
</style>
