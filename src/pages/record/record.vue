<template>
  <view class="page" :style="themeVars">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <text class="nav-title">记录</text>
        <text class="nav-date">{{ todayStr }}</text>
      </view>
    </view>

    <view class="page-body" :style="{ paddingTop: navHeight + 'px' }">
      <!-- 三 Tab 切换 -->
      <view class="tab-bar">
        <view
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-item"
          :class="{ active: activeTab === tab.key }"
          @tap="activeTab = tab.key"
        >
          <text class="tab-icon">{{ tab.icon }}</text>
          <text class="tab-label">{{ tab.label }}</text>
        </view>
      </view>

      <!-- ========== 体重 Tab ========== -->
      <scroll-view scroll-y class="tab-content" v-if="activeTab === 'weight'">
        <view class="record-card">
          <view class="card-header">
            <text class="card-title">记录今日体重</text>
            <text class="card-hint" v-if="todayWeightRecord">✅ 今日已记录，可修改</text>
          </view>

          <view class="input-row">
            <view class="input-group">
              <text class="input-label">体重 (kg)</text>
              <input
                class="num-input"
                type="digit"
                :value="weightInput"
                @input="weightInput = ($event as any).detail.value"
                placeholder="输入体重"
              />
            </view>
          </view>

          <view class="input-row">
            <view class="input-group full">
              <text class="input-label">备注</text>
              <input
                class="text-input"
                :value="weightNote"
                @input="weightNote = ($event as any).detail.value"
                placeholder="可选备注"
              />
            </view>
          </view>

          <button class="btn-primary" @tap="handleSaveWeight">
            {{ todayWeightRecord ? '更新体重' : '记录体重' }}
          </button>

          <!-- BMI 和体脂信息 -->
          <view class="info-cards" v-if="currentBMI">
            <view class="info-item">
              <text class="info-value" :style="{ color: bmiLevel?.color }">{{ currentBMI }}</text>
              <text class="info-label">BMI · {{ bmiLevel?.label }}</text>
            </view>
            <view class="info-item" v-if="estimatedBodyFat">
              <text class="info-value">{{ estimatedBodyFat }}%</text>
              <text class="info-label">估算体脂率</text>
            </view>
          </view>
        </view>

        <!-- 体重历史 -->
        <view class="history-section">
          <text class="section-title">最近记录</text>
          <view class="history-list">
            <view
              v-for="r in recentWeights"
              :key="r._id"
              class="history-item"
            >
              <text class="history-date">{{ r.date }}</text>
              <text class="history-value">{{ r.weight }} kg</text>
            </view>
            <view class="empty-hint" v-if="recentWeights.length === 0">
              <text>暂无体重记录</text>
            </view>
          </view>
        </view>
        <view style="height: 120rpx;" />
      </scroll-view>

      <!-- ========== 训练 Tab ========== -->
      <scroll-view scroll-y class="tab-content" v-if="activeTab === 'training'">
        <!-- 训练模板 -->
        <view class="record-card">
          <view class="card-header">
            <text class="card-title">训练模板</text>
          </view>
          <scroll-view scroll-x class="template-scroll">
            <view
              v-for="tmpl in trainingTemplates"
              :key="tmpl.id"
              class="template-card"
              @tap="applyTemplate(tmpl.id)"
            >
              <text class="tmpl-name">{{ tmpl.name }}</text>
              <text class="tmpl-desc">{{ tmpl.description }}</text>
              <text class="tmpl-count">{{ tmpl.exercises.length }} 个动作</text>
            </view>
          </scroll-view>
        </view>

        <!-- 当前训练动作列表 -->
        <view class="record-card">
          <view class="card-header">
            <text class="card-title">训练动作</text>
            <text class="card-action" @tap="showExercisePicker = true">+ 添加动作</text>
          </view>

          <view v-if="currentExercises.length === 0" class="empty-hint">
            <text>点击上方模板或"添加动作"开始训练</text>
          </view>

          <view
            v-for="(ex, idx) in currentExercises"
            :key="idx"
            class="exercise-card"
          >
            <view class="ex-header">
              <text class="ex-name">{{ ex.exerciseName }}</text>
              <text class="ex-remove" @tap="removeExercise(idx)">删除</text>
            </view>
            <view class="ex-inputs">
              <view class="ex-input-item">
                <text class="ex-input-label">组数</text>
                <input
                  class="ex-input"
                  type="number"
                  :value="String(ex.sets)"
                  @input="ex.sets = Number(($event as any).detail.value) || 0"
                />
              </view>
              <view class="ex-input-item">
                <text class="ex-input-label">次数</text>
                <input
                  class="ex-input"
                  type="number"
                  :value="String(ex.reps)"
                  @input="ex.reps = Number(($event as any).detail.value) || 0"
                />
              </view>
              <view class="ex-input-item">
                <text class="ex-input-label">重量kg</text>
                <input
                  class="ex-input"
                  type="digit"
                  :value="String(ex.weight)"
                  @input="ex.weight = Number(($event as any).detail.value) || 0"
                />
              </view>
              <view class="ex-input-item">
                <text class="ex-input-label">休息s</text>
                <input
                  class="ex-input"
                  type="number"
                  :value="String(ex.restTime)"
                  @input="ex.restTime = Number(($event as any).detail.value) || 0"
                />
              </view>
            </view>
          </view>
        </view>

        <!-- 训练汇总 -->
        <view class="record-card summary-card" v-if="currentExercises.length > 0">
          <view class="summary-row">
            <text class="summary-label">总组数</text>
            <text class="summary-value">{{ tempTotalSets }} 组</text>
          </view>
          <view class="summary-row">
            <text class="summary-label">总训练量</text>
            <text class="summary-value">{{ tempTotalVolume }} kg</text>
          </view>
          <button class="btn-primary" @tap="handleSaveTraining">保存训练</button>
        </view>

        <!-- 今日已完成训练 -->
        <view class="record-card" v-if="todayTrainings.length > 0">
          <view class="card-header">
            <text class="card-title">今日已完成</text>
            <view class="today-stats">
              <text class="stat-text">{{ todayTotalSets }}组 / {{ todayTotalVolume }}kg</text>
            </view>
          </view>
          <view
            v-for="tr in todayTrainings"
            :key="tr._id"
            class="done-training"
          >
            <view class="done-header">
              <text class="done-name">{{ tr.templateName || '自由训练' }}</text>
              <text class="done-delete" @tap="handleDeleteTraining(tr._id!)">删除</text>
            </view>
            <text class="done-detail">
              {{ tr.exercises.length }} 个动作 ·
              {{ tr.exercises.reduce((s, e) => s + e.sets, 0) }} 组
            </text>
          </view>
        </view>
        <view style="height: 120rpx;" />
      </scroll-view>

      <!-- ========== 饮食 Tab ========== -->
      <scroll-view scroll-y class="tab-content" v-if="activeTab === 'diet'">
        <!-- 添加饮食 -->
        <view class="record-card">
          <view class="card-header">
            <text class="card-title">添加饮食</text>
          </view>

          <!-- 餐次选择 -->
          <view class="meal-types">
            <view
              v-for="(label, key) in mealTypeLabels"
              :key="key"
              class="meal-type-btn"
              :class="{ active: selectedMealType === key }"
              @tap="selectedMealType = key as any"
            >
              {{ mealIcons[key] }} {{ label }}
            </view>
          </view>

          <!-- 已选食物 -->
          <view class="selected-foods">
            <view
              v-for="(food, idx) in currentFoods"
              :key="idx"
              class="food-row"
            >
              <view class="food-row-info">
                <text class="food-row-name">{{ food.foodName }}</text>
                <text class="food-row-cal">{{ food.calories }}kcal</text>
              </view>
              <view class="food-row-actions">
                <input
                  class="amount-input"
                  type="number"
                  :value="String(food.amount)"
                  @input="updateFoodAmount(idx, Number(($event as any).detail.value))"
                />
                <text class="food-row-unit">份</text>
                <text class="food-row-remove" @tap="currentFoods.splice(idx, 1)">✕</text>
              </view>
            </view>
          </view>

          <view class="food-actions">
            <button class="btn-outline" @tap="showFoodPicker = true">+ 添加食物</button>
          </view>

          <!-- 营养汇总 -->
          <view class="nutrition-summary" v-if="currentFoods.length > 0">
            <view class="nutr-item">
              <text class="nutr-value">{{ tempCalories }}</text>
              <text class="nutr-label">千卡</text>
            </view>
            <view class="nutr-item protein">
              <text class="nutr-value">{{ tempProtein }}</text>
              <text class="nutr-label">蛋白质g</text>
            </view>
            <view class="nutr-item carbs">
              <text class="nutr-value">{{ tempCarbs }}</text>
              <text class="nutr-label">碳水g</text>
            </view>
            <view class="nutr-item fat">
              <text class="nutr-value">{{ tempFat }}</text>
              <text class="nutr-label">脂肪g</text>
            </view>
          </view>

          <button
            class="btn-primary"
            v-if="currentFoods.length > 0"
            @tap="handleSaveDiet"
          >保存饮食记录</button>
        </view>

        <!-- 今日饮食汇总 -->
        <view class="record-card" v-if="todayDietRecords.length > 0">
          <view class="card-header">
            <text class="card-title">今日饮食汇总</text>
          </view>
          <view class="today-nutrition">
            <view class="tn-item">
              <text class="tn-value">{{ todayNutrition.calories }}</text>
              <text class="tn-label">总热量 kcal</text>
            </view>
            <view class="tn-item">
              <text class="tn-value">{{ todayNutrition.protein }}</text>
              <text class="tn-label">蛋白质 g</text>
            </view>
            <view class="tn-item">
              <text class="tn-value">{{ todayNutrition.carbs }}</text>
              <text class="tn-label">碳水 g</text>
            </view>
            <view class="tn-item">
              <text class="tn-value">{{ todayNutrition.fat }}</text>
              <text class="tn-label">脂肪 g</text>
            </view>
          </view>

          <!-- 各餐明细 -->
          <view
            v-for="dr in todayDietRecords"
            :key="dr._id"
            class="meal-record"
          >
            <view class="meal-header">
              <text class="meal-name">{{ mealIcons[dr.mealType] }} {{ mealTypeLabels[dr.mealType] }}</text>
              <text class="meal-delete" @tap="handleDeleteDiet(dr._id!)">删除</text>
            </view>
            <view class="meal-foods">
              <text v-for="(f, i) in dr.foods" :key="i" class="meal-food-item">
                {{ f.foodName }} × {{ f.amount }} ({{ f.calories }}kcal)
              </text>
            </view>
          </view>
        </view>
        <view style="height: 120rpx;" />
      </scroll-view>
    </view>

    <!-- 弹出选择器 -->
    <ExercisePicker
      :visible="showExercisePicker"
      @close="showExercisePicker = false"
      @select="handleSelectExercise"
    />
    <FoodPicker
      :visible="showFoodPicker"
      @close="showFoodPicker = false"
      @select="handleSelectFood"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { onUserReady } from '@/composables/useWhenUserReady'
import type { ExerciseSet, FoodItem, Exercise, FoodTemplate, DietRecord } from '@/types'
import { useWeight } from '@/composables/useWeight'
import { useTraining } from '@/composables/useTraining'
import { useDiet } from '@/composables/useDiet'
import { useTheme } from '@/composables/useTheme'
import { calcTotalSets, calcTotalVolume, getToday } from '@/utils/calculations'
import { calcNutrition } from '@/utils/food-database'
import { trainingTemplates } from '@/utils/training-templates'
import ExercisePicker from '@/components/ExercisePicker.vue'
import FoodPicker from '@/components/FoodPicker.vue'

const { themeVars } = useTheme()
const {
  todayRecord: todayWeightRecord, currentBMI, bmiLevel,
  estimatedBodyFat, records: weightRecords, saveWeight, loadRecords: loadWeight,
} = useWeight()
const {
  todayRecords: todayTrainings, todayTotalSets, todayTotalVolume,
  addTraining, createFromTemplate, removeTraining, loadRecords: loadTraining,
} = useTraining()
const {
  todayRecords: todayDietRecords, todayNutrition,
  mealTypeLabels, addDietRecord, removeDietRecord, loadRecords: loadDiet,
} = useDiet()

const statusBarHeight = ref(0)
const navHeight = ref(0)
const activeTab = ref<'weight' | 'training' | 'diet'>('weight')
const showExercisePicker = ref(false)
const showFoodPicker = ref(false)

const tabs = [
  { key: 'weight' as const, icon: '⚖️', label: '体重' },
  { key: 'training' as const, icon: '💪', label: '训练' },
  { key: 'diet' as const, icon: '🍽️', label: '饮食' },
]

const mealIcons: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍪',
}

const todayStr = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

// ===== 体重相关 =====
const weightInput = ref('')
const weightNote = ref('')
const recentWeights = computed(() => {
  return [...weightRecords.value]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)
})

async function handleSaveWeight() {
  const w = parseFloat(weightInput.value)
  if (!w || w < 20 || w > 300) {
    uni.showToast({ title: '请输入有效体重', icon: 'none' })
    return
  }
  try {
    await saveWeight(w, weightNote.value)
    uni.showToast({ title: '保存成功', icon: 'success' })
    weightInput.value = ''
    weightNote.value = ''
  } catch {
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}

// ===== 训练相关 =====
const currentExercises = ref<ExerciseSet[]>([])

const tempTotalSets = computed(() => calcTotalSets(currentExercises.value))
const tempTotalVolume = computed(() => calcTotalVolume(currentExercises.value))

function applyTemplate(templateId: string) {
  currentExercises.value = createFromTemplate(templateId)
  uni.showToast({ title: '模板已应用', icon: 'success' })
}

function handleSelectExercise(ex: Exercise) {
  currentExercises.value.push({
    exerciseId: ex.id,
    exerciseName: ex.name,
    sets: ex.defaultSets,
    reps: ex.defaultReps,
    weight: ex.defaultWeight,
    restTime: 90,
  })
}

function removeExercise(idx: number) {
  currentExercises.value.splice(idx, 1)
}

async function handleSaveTraining() {
  if (currentExercises.value.length === 0) return
  try {
    await addTraining(currentExercises.value)
    uni.showToast({ title: '训练已保存', icon: 'success' })
    currentExercises.value = []
  } catch {
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}

async function handleDeleteTraining(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条训练记录吗？',
    success: async (res) => {
      if (res.confirm) {
        await removeTraining(id)
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    },
  })
}

// ===== 饮食相关 =====
const selectedMealType = ref<DietRecord['mealType']>('lunch')
const currentFoods = ref<FoodItem[]>([])

const tempCalories = computed(() =>
  currentFoods.value.reduce((s, f) => s + f.calories, 0)
)
const tempProtein = computed(() =>
  Math.round(currentFoods.value.reduce((s, f) => s + f.protein, 0) * 10) / 10
)
const tempCarbs = computed(() =>
  Math.round(currentFoods.value.reduce((s, f) => s + f.carbs, 0) * 10) / 10
)
const tempFat = computed(() =>
  Math.round(currentFoods.value.reduce((s, f) => s + f.fat, 0) * 10) / 10
)

function handleSelectFood(food: FoodTemplate) {
  const nutr = calcNutrition(food, food.defaultAmount)
  currentFoods.value.push({
    foodId: food.id,
    foodName: food.name,
    amount: 1,
    calories: nutr.calories,
    protein: nutr.protein,
    carbs: nutr.carbs,
    fat: nutr.fat,
  })
}

function updateFoodAmount(idx: number, amount: number) {
  if (amount <= 0) return
  const food = currentFoods.value[idx]
  // 按比例调整
  const ratio = amount / (food.amount || 1)
  food.amount = amount
  food.calories = Math.round(food.calories * ratio)
  food.protein = Math.round(food.protein * ratio * 10) / 10
  food.carbs = Math.round(food.carbs * ratio * 10) / 10
  food.fat = Math.round(food.fat * ratio * 10) / 10
}

async function handleSaveDiet() {
  if (currentFoods.value.length === 0) return
  try {
    await addDietRecord(selectedMealType.value, [...currentFoods.value])
    uni.showToast({ title: '饮食已保存', icon: 'success' })
    currentFoods.value = []
  } catch {
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}

async function handleDeleteDiet(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条饮食记录吗？',
    success: async (res) => {
      if (res.confirm) {
        await removeDietRecord(id)
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    },
  })
}

function refreshRecordTabData() {
  loadWeight('30d')
  loadTraining('7d')
  loadDiet('7d')
}

onUserReady(refreshRecordTabData)

onShow(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight || 20
  navHeight.value = statusBarHeight.value + 44

  refreshRecordTabData()

  // 自动填充今日已记录的体重
  if (todayWeightRecord.value) {
    weightInput.value = String(todayWeightRecord.value.weight)
    weightNote.value = todayWeightRecord.value.note || ''
  }
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: var(--ft-bg, #F3F4F6);
}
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
.nav-title {
  font-size: 36rpx;
  font-weight: 800;
  color: var(--ft-text, #1F2937);
}
.nav-date {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
}

/* Tab 栏 */
.tab-bar {
  display: flex;
  background: var(--ft-card, #FFFFFF);
  padding: 16rpx 32rpx;
  gap: 16rpx;
}
.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 80rpx;
  border-radius: 16rpx;
  background: var(--ft-bg, #F3F4F6);
  transition: all 0.3s;
  &.active {
    background: #4F46E5;
    .tab-label { color: #FFFFFF; }
  }
}
.tab-icon { font-size: 28rpx; }
.tab-label {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ft-text-secondary, #6B7280);
}

.tab-content {
  height: calc(100vh - 200rpx);
}

/* 通用卡片 */
.record-card {
  margin: 24rpx 32rpx;
  background: var(--ft-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 28rpx;
  box-shadow: var(--ft-shadow, 0 4rpx 16rpx rgba(0,0,0,0.08));
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}
.card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
}
.card-hint {
  font-size: 22rpx;
  color: #10B981;
}
.card-action {
  font-size: 26rpx;
  color: #4F46E5;
  font-weight: 600;
}

/* 输入 */
.input-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 16rpx;
}
.input-group {
  flex: 1;
  &.full { width: 100%; }
}
.input-label {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-bottom: 8rpx;
  display: block;
}
.num-input, .text-input {
  width: 100%;
  height: 80rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 16rpx;
  padding: 0 24rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}

/* 按钮 */
.btn-primary {
  width: 100%;
  height: 88rpx;
  background: #4F46E5 !important;
  color: #FFFFFF !important;
  border-radius: 16rpx !important;
  font-size: 30rpx !important;
  font-weight: 600 !important;
  border: none !important;
  margin-top: 16rpx;
  line-height: 88rpx;
}
.btn-outline {
  width: 100%;
  height: 80rpx;
  background: transparent !important;
  color: #4F46E5 !important;
  border: 2rpx solid #4F46E5 !important;
  border-radius: 16rpx !important;
  font-size: 28rpx !important;
  font-weight: 600 !important;
  line-height: 80rpx;
}

/* 信息卡片 */
.info-cards {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}
.info-item {
  flex: 1;
  text-align: center;
  padding: 16rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 16rpx;
}
.info-value {
  font-size: 36rpx;
  font-weight: 700;
  display: block;
}
.info-label {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 4rpx;
  display: block;
}

/* 历史记录 */
.history-section { padding: 0 32rpx; }
.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
  margin-bottom: 16rpx;
  display: block;
}
.history-item {
  display: flex;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
}
.history-date {
  font-size: 26rpx;
  color: var(--ft-text-secondary, #6B7280);
}
.history-value {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}

.empty-hint {
  text-align: center;
  padding: 40rpx;
  color: var(--ft-text-secondary, #9CA3AF);
  font-size: 26rpx;
}

/* 训练模板 */
.template-scroll {
  white-space: nowrap;
  padding-bottom: 8rpx;
}
.template-card {
  display: inline-block;
  width: 260rpx;
  padding: 20rpx;
  margin-right: 16rpx;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  border-radius: 20rpx;
  vertical-align: top;
}
.tmpl-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #FFFFFF;
  display: block;
}
.tmpl-desc {
  font-size: 22rpx;
  color: rgba(255,255,255,0.7);
  display: block;
  margin-top: 4rpx;
  white-space: normal;
}
.tmpl-count {
  font-size: 20rpx;
  color: rgba(255,255,255,0.5);
  display: block;
  margin-top: 8rpx;
}

/* 训练动作编辑 */
.exercise-card {
  padding: 20rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
  &:last-child { border-bottom: none; }
}
.ex-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}
.ex-name {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}
.ex-remove {
  font-size: 24rpx;
  color: #EF4444;
}
.ex-inputs {
  display: flex;
  gap: 12rpx;
}
.ex-input-item { flex: 1; }
.ex-input-label {
  font-size: 20rpx;
  color: var(--ft-text-secondary, #9CA3AF);
  display: block;
  margin-bottom: 4rpx;
}
.ex-input {
  width: 100%;
  height: 64rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 12rpx;
  text-align: center;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}

/* 训练汇总 */
.summary-card .summary-row {
  display: flex;
  justify-content: space-between;
  padding: 12rpx 0;
}
.summary-label {
  font-size: 26rpx;
  color: var(--ft-text-secondary, #6B7280);
}
.summary-value {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
}

/* 已完成训练 */
.today-stats .stat-text {
  font-size: 24rpx;
  color: #10B981;
  font-weight: 600;
}
.done-training {
  padding: 16rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
  &:last-child { border-bottom: none; }
}
.done-header {
  display: flex;
  justify-content: space-between;
}
.done-name {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}
.done-delete {
  font-size: 24rpx;
  color: #EF4444;
}
.done-detail {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 4rpx;
}

/* 饮食相关 */
.meal-types {
  display: flex;
  gap: 12rpx;
  margin-bottom: 20rpx;
  flex-wrap: wrap;
}
.meal-type-btn {
  padding: 12rpx 24rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  background: var(--ft-bg, #F3F4F6);
  color: var(--ft-text-secondary, #6B7280);
  &.active {
    background: #4F46E5;
    color: #FFFFFF;
  }
}
.food-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
}
.food-row-name {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}
.food-row-cal {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
}
.food-row-actions {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.amount-input {
  width: 80rpx;
  height: 56rpx;
  text-align: center;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
}
.food-row-unit {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
}
.food-row-remove {
  font-size: 28rpx;
  color: #EF4444;
  padding: 0 8rpx;
}
.food-actions { margin-top: 16rpx; }

/* 营养汇总 */
.nutrition-summary {
  display: flex;
  margin-top: 20rpx;
  gap: 8rpx;
}
.nutr-item {
  flex: 1;
  text-align: center;
  padding: 16rpx 8rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 12rpx;
}
.nutr-value {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
  display: block;
}
.nutr-label {
  font-size: 20rpx;
  color: var(--ft-text-secondary, #9CA3AF);
  display: block;
  margin-top: 4rpx;
}
.nutr-item.protein .nutr-value { color: #2563EB; }
.nutr-item.carbs .nutr-value { color: #D97706; }
.nutr-item.fat .nutr-value { color: #DC2626; }

/* 今日饮食 */
.today-nutrition {
  display: flex;
  gap: 8rpx;
  margin-bottom: 20rpx;
}
.tn-item {
  flex: 1;
  text-align: center;
  padding: 16rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 12rpx;
}
.tn-value {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--ft-primary, #4F46E5);
  display: block;
}
.tn-label {
  font-size: 20rpx;
  color: var(--ft-text-secondary, #9CA3AF);
  margin-top: 4rpx;
  display: block;
}
.meal-record {
  padding: 16rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
  &:last-child { border-bottom: none; }
}
.meal-header {
  display: flex;
  justify-content: space-between;
}
.meal-name {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
}
.meal-delete {
  font-size: 24rpx;
  color: #EF4444;
}
.meal-foods {
  margin-top: 8rpx;
}
.meal-food-item {
  display: block;
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
  line-height: 1.8;
}
</style>
