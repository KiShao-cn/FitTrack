<template>
  <view class="page" :style="themeVars">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <view class="nav-left">
          <text class="app-logo">🏋️</text>
          <text class="app-name">FitTrack</text>
        </view>
        <view class="nav-right">
          <text class="nav-date">{{ todayStr }}</text>
        </view>
      </view>
    </view>

    <scroll-view scroll-y class="page-body" :style="{ paddingTop: navHeight + 'px' }">
      <!-- 问候语 -->
      <view class="greeting-section">
        <text class="greeting-text">{{ greeting }}，{{ nickname }} 👋</text>
        <text class="greeting-sub">今天也要加油哦！</text>
      </view>

      <!-- 今日数据概览卡片 -->
      <view class="overview-cards">
        <view class="data-card weight-card" @tap="goToRecord">
          <view class="card-icon-wrap" style="background: #EEF2FF;">
            <text class="card-icon">⚖️</text>
          </view>
          <view class="card-body">
            <text class="card-value">{{ latestWeight ? latestWeight + '' : '--' }}</text>
            <text class="card-unit">kg</text>
          </view>
          <text class="card-label">体重</text>
          <view class="bmi-badge" v-if="bmiLevel">
            <text class="bmi-text" :style="{ color: bmiLevel.color }">
              BMI {{ currentBMI }} · {{ bmiLevel.label }}
            </text>
          </view>
        </view>

        <view class="data-card training-card" @tap="goToRecord">
          <view class="card-icon-wrap" style="background: #ECFDF5;">
            <text class="card-icon">💪</text>
          </view>
          <view class="card-body">
            <text class="card-value">{{ todayTotalSets }}</text>
            <text class="card-unit">组</text>
          </view>
          <text class="card-label">今日训练</text>
          <text class="card-sub" v-if="todayTotalVolume > 0">
            容量 {{ todayTotalVolume }}kg
          </text>
        </view>

        <view class="data-card diet-card" @tap="goToRecord">
          <view class="card-icon-wrap" style="background: #FEF3C7;">
            <text class="card-icon">🍽️</text>
          </view>
          <view class="card-body">
            <text class="card-value">{{ todayNutrition.calories || '--' }}</text>
            <text class="card-unit">kcal</text>
          </view>
          <text class="card-label">今日热量</text>
          <text class="card-sub" v-if="todayNutrition.protein > 0">
            蛋白 {{ todayNutrition.protein }}g
          </text>
        </view>
      </view>

      <!-- 目标进度 -->
      <view class="section" v-if="goal">
        <view class="section-header">
          <text class="section-title">🎯 目标进度</text>
        </view>
        <view class="progress-card">
          <ProgressBar
            label="体重目标"
            :percentage="weightProgress"
          />
          <ProgressBar
            label="本周训练"
            :percentage="trainingProgress"
          />
        </view>
      </view>

      <!-- 体重趋势图 -->
      <view class="section" v-if="chartData.weights.length > 1">
        <view class="section-header">
          <text class="section-title">📊 体重趋势</text>
          <view class="range-tabs">
            <text
              v-for="r in ranges"
              :key="r.value"
              class="range-tab"
              :class="{ active: weightRange === r.value }"
              @tap="changeWeightRange(r.value)"
            >{{ r.label }}</text>
          </view>
        </view>
        <view class="chart-card">
          <FtChart
            canvas-id="weightChart"
            type="line"
            :labels="chartData.dates"
            :data="chartData.weights"
            :height="350"
            color="#4F46E5"
          />
        </view>
      </view>

      <!-- 训练量柱状图（无数据也展示坐标轴，避免整块消失） -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">🔥 近 7 天训练量</text>
        </view>
        <view class="chart-card">
          <FtChart
            canvas-id="trainingChart"
            type="bar"
            :labels="weeklyVolumeChart.dates"
            :data="weeklyVolumeChart.volumes"
            :height="300"
            color="#10B981"
          />
        </view>
      </view>

      <!-- 今日宏营养素（无热量时饼图内显示占位文案） -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">🥗 今日营养</text>
        </view>
        <view class="chart-card">
          <FtChart
            canvas-id="nutritionChart"
            type="pie"
            :pie-data="macroPieData"
            :height="300"
            :colors="['#3B82F6', '#F59E0B', '#EF4444']"
          />
        </view>
      </view>

      <!-- AI 建议 -->
      <view class="section">
        <AiSuggestions :suggestions="aiSuggestions" />
      </view>

      <!-- 快速记录按钮 -->
      <view class="quick-actions">
        <view class="quick-btn" @tap="goToRecord">
          <text class="quick-icon">✏️</text>
          <text class="quick-label">快速记录</text>
        </view>
        <view class="quick-btn" @tap="showPoster = true">
          <text class="quick-icon">🖼️</text>
          <text class="quick-label">生成海报</text>
        </view>
      </view>

      <view style="height: 120rpx;" />
    </scroll-view>

    <!-- 海报弹窗 -->
    <PosterCanvas
      :visible="showPoster"
      :summary="todaySummary"
      @close="showPoster = false"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { onUserReady } from '@/composables/useWhenUserReady'
import { useUser } from '@/composables/useUser'
import { useWeight } from '@/composables/useWeight'
import { useTraining } from '@/composables/useTraining'
import { useDiet } from '@/composables/useDiet'
import { useGoals } from '@/composables/useGoals'
import { useTheme } from '@/composables/useTheme'
import { generateAiSuggestions } from '@/utils/ai-suggestions'
import { buildDailySummary, getToday, getRecentDates } from '@/utils/calculations'
import type { DateRange, DailySummary } from '@/types'
import ProgressBar from '@/components/ProgressBar.vue'
import FtChart from '@/components/FtChart.vue'
import AiSuggestions from '@/components/AiSuggestions.vue'
import PosterCanvas from '@/components/PosterCanvas.vue'

const { userInfo } = useUser()
const {
  latestWeight, currentBMI, bmiLevel, chartData,
  loadRecords: loadWeight, records: weightRecords,
} = useWeight()
const { todayTotalSets, todayTotalVolume, weeklyVolumeChart, loadRecords: loadTraining, records: trainingRecords } = useTraining()
const { todayNutrition, macroPieData, loadRecords: loadDiet, records: dietRecords } = useDiet()
const { goal, weightProgress, trainingProgress, loadGoal } = useGoals()
const { themeVars } = useTheme()

const showPoster = ref(false)
const weightRange = ref<DateRange>('30d')

const statusBarHeight = ref(0)
const navHeight = ref(0)

const ranges = [
  { label: '7天', value: '7d' as DateRange },
  { label: '30天', value: '30d' as DateRange },
  { label: '全部', value: 'all' as DateRange },
]

const nickname = computed(() => userInfo.value?.nickname || '健身达人')

const todayStr = computed(() => {
  const d = new Date()
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  return `${d.getMonth() + 1}月${d.getDate()}日 周${weekDays[d.getDay()]}`
})

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

// AI 建议
const aiSuggestions = computed(() => {
  const dates = getRecentDates(7)
  const summaries = dates.map((date) =>
    buildDailySummary(date, weightRecords.value, trainingRecords.value, dietRecords.value)
  )
  return generateAiSuggestions(summaries, weightRecords.value, goal.value || undefined)
})

// 今日摘要（海报用）
const todaySummary = computed<DailySummary>(() => {
  return buildDailySummary(getToday(), weightRecords.value, trainingRecords.value, dietRecords.value)
})

function changeWeightRange(range: DateRange) {
  weightRange.value = range
  loadWeight(range)
}

function goToRecord() {
  uni.switchTab({ url: '/pages/record/record' })
}

/** 拉取首页所需数据（登录完成后也会触发，避免早于 login 的空跑） */
function refreshHomeData() {
  loadWeight(weightRange.value)
  loadTraining('7d')
  loadDiet('7d')
  loadGoal()
}

onUserReady(refreshHomeData)

onShow(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight || 20
  navHeight.value = statusBarHeight.value + 44

  refreshHomeData()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: var(--ft-bg, #F3F4F6);
}

/* 导航栏 */
.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: var(--ft-card, #FFFFFF);
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.nav-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 44px;
  padding: 0 32rpx;
}
.nav-left {
  display: flex;
  align-items: center;
}
.app-logo {
  font-size: 40rpx;
  margin-right: 12rpx;
}
.app-name {
  font-size: 36rpx;
  font-weight: 800;
  color: var(--ft-primary, #4F46E5);
}
.nav-date {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
}

/* 问候 */
.greeting-section {
  padding: 32rpx 32rpx 16rpx;
}
.greeting-text {
  font-size: 38rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
  display: block;
}
.greeting-sub {
  font-size: 26rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 8rpx;
  display: block;
}

/* 数据概览卡片 */
.overview-cards {
  display: flex;
  gap: 16rpx;
  padding: 16rpx 32rpx;
  overflow-x: auto;
}
.data-card {
  flex: 1;
  min-width: 200rpx;
  background: var(--ft-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: var(--ft-shadow, 0 4rpx 16rpx rgba(0,0,0,0.08));
  display: flex;
  flex-direction: column;
}
.card-icon-wrap {
  width: 56rpx;
  height: 56rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
}
.card-icon {
  font-size: 28rpx;
}
.card-body {
  display: flex;
  align-items: baseline;
  gap: 4rpx;
}
.card-value {
  font-size: 44rpx;
  font-weight: 800;
  color: var(--ft-text, #1F2937);
}
.card-unit {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
}
.card-label {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 8rpx;
}
.card-sub {
  font-size: 20rpx;
  color: var(--ft-text-secondary, #9CA3AF);
  margin-top: 4rpx;
}
.bmi-badge {
  margin-top: 8rpx;
}
.bmi-text {
  font-size: 20rpx;
  font-weight: 600;
}

/* 区块 */
.section {
  margin-top: 24rpx;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32rpx 16rpx;
}
.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
}
.range-tabs {
  display: flex;
  gap: 8rpx;
}
.range-tab {
  font-size: 22rpx;
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  color: var(--ft-text-secondary, #6B7280);
  background: var(--ft-bg, #F3F4F6);
  &.active {
    background: #4F46E5;
    color: #FFFFFF;
  }
}

.chart-card, .progress-card {
  margin: 0 32rpx;
  background: var(--ft-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: var(--ft-shadow, 0 4rpx 16rpx rgba(0,0,0,0.08));
}

/* 快速操作 */
.quick-actions {
  display: flex;
  gap: 24rpx;
  padding: 32rpx;
}
.quick-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  height: 88rpx;
  background: var(--ft-primary, #4F46E5);
  border-radius: 20rpx;
  box-shadow: 0 8rpx 24rpx rgba(79, 70, 229, 0.3);
}
.quick-icon {
  font-size: 32rpx;
}
.quick-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #FFFFFF;
}
</style>
