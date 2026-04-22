<template>
  <view class="page" :style="themeVars">
    <!-- 导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <text class="nav-title">我的</text>
      </view>
    </view>

    <scroll-view scroll-y class="page-body" :style="{ paddingTop: navHeight + 'px' }">
      <!-- 用户资料卡片：点击可编辑身高、生日（年龄由生日推算）等 -->
      <view class="profile-card" @tap.stop="openProfileModal">
        <view class="avatar-wrap">
          <text class="avatar-text">{{ avatarLetter }}</text>
        </view>
        <view class="profile-info">
          <text class="profile-name">{{ userInfo?.nickname || '健身达人' }}</text>
          <text class="profile-meta">
            {{ userInfo?.height || 170 }}cm ·
            {{ userInfo?.gender === 1 ? '男' : '女' }} ·
            {{ age }}岁
          </text>
          <text class="profile-edit-hint">点击编辑资料 ›</text>
        </view>
      </view>

      <!-- FitSBIT 健身人格测试 -->
      <view class="section-card fitsbit-card" @tap.stop="goFitsbit">
        <view class="fitsbit-row">
          <text class="fitsbit-emoji">🧬</text>
          <view class="fitsbit-texts">
            <text class="fitsbit-title">FitSBIT 健身人格测试</text>
            <text class="fitsbit-sub">30 题 · 沙雕 + 实用建议 · 分享海报</text>
          </view>
        </view>
        <text class="setting-arrow">›</text>
      </view>

      <!-- 目标设置 -->
      <view class="section-card">
        <view class="section-header">
          <text class="section-title">🎯 我的目标</text>
          <text class="section-action" @tap.stop="openGoalModal">编辑</text>
        </view>

        <view class="goal-grid">
          <view class="goal-item">
            <text class="goal-value">{{ goal?.targetWeight || '--' }}</text>
            <text class="goal-label">目标体重 kg</text>
          </view>
          <view class="goal-item">
            <text class="goal-value">{{ goal?.weeklyTrainingDays || '--' }}</text>
            <text class="goal-label">每周训练天</text>
          </view>
          <view class="goal-item">
            <text class="goal-value">{{ goal?.dailyCalories || '--' }}</text>
            <text class="goal-label">日目标热量</text>
          </view>
          <view class="goal-item">
            <text class="goal-value">{{ goal?.dailyProtein || '--' }}</text>
            <text class="goal-label">日目标蛋白g</text>
          </view>
        </view>

        <view class="progress-section" v-if="goal">
          <ProgressBar label="体重目标" :percentage="weightProgress" />
          <ProgressBar label="本周训练" :percentage="trainingProgress" />
        </view>
      </view>

      <!-- 个人设置 -->
      <view class="section-card">
        <view class="section-header">
          <text class="section-title">⚙️ 个人设置</text>
        </view>

        <view class="setting-item" @tap.stop="openProfileModal">
          <view class="setting-text-wrap">
            <text class="setting-label">个人资料</text>
            <text class="setting-sub">身高、生日、性别</text>
          </view>
          <text class="setting-arrow">›</text>
        </view>
        <view class="setting-item" @tap.stop="openThemeModal">
          <text class="setting-label">主题模式</text>
          <text class="setting-value">{{ themeLabels[themeMode] }}</text>
          <text class="setting-arrow">›</text>
        </view>
        <view class="setting-item" @tap="handleSubscribe">
          <text class="setting-label">每日提醒（20:00）</text>
          <switch
            :checked="subscribed"
            color="#4F46E5"
            @change="handleSubscribe"
          />
        </view>
      </view>

      <!-- 数据管理 -->
      <view class="section-card">
        <view class="section-header">
          <text class="section-title">📊 数据管理</text>
        </view>

        <view class="setting-item" @tap="handleExport">
          <text class="setting-label">导出数据</text>
          <text class="setting-hint">JSON 格式</text>
          <text class="setting-arrow">›</text>
        </view>
        <view class="setting-item">
          <text class="setting-label">数据统计</text>
          <text class="setting-value">
            {{ totalWeightRecords }} 条体重 ·
            {{ totalTrainingRecords }} 条训练
          </text>
        </view>
      </view>

      <!-- 关于 -->
      <view class="section-card">
        <view class="section-header">
          <text class="section-title">ℹ️ 关于</text>
        </view>
        <view class="about-info">
          <text class="about-text">FitTrack 健身日志 v1.0.0</text>
          <text class="about-sub">用数据记录每一次进步 💪</text>
        </view>
      </view>

      <view style="height: 120rpx;" />
    </scroll-view>

    <!-- ===== 目标编辑弹窗（遮罩与面板分离，避免 @tap.self 误关） ===== -->
    <view v-if="showGoalModal" class="modal-root">
      <view class="modal-mask" @tap="closeGoalModal" @touchmove.stop.prevent="preventTouchMove" />
      <view class="modal-panel" @tap.stop>
        <text class="modal-title">编辑目标</text>

        <view class="modal-field">
          <text class="field-label">目标体重 (kg)</text>
          <input
            class="field-input"
            type="digit"
            :value="goalForm.targetWeight"
            @input="goalForm.targetWeight = ($event as any).detail.value"
          />
        </view>
        <view class="modal-field">
          <text class="field-label">每周训练天数</text>
          <input
            class="field-input"
            type="number"
            :value="goalForm.weeklyTrainingDays"
            @input="goalForm.weeklyTrainingDays = ($event as any).detail.value"
          />
        </view>
        <view class="modal-field">
          <text class="field-label">每日目标热量 (kcal)</text>
          <input
            class="field-input"
            type="number"
            :value="goalForm.dailyCalories"
            @input="goalForm.dailyCalories = ($event as any).detail.value"
          />
        </view>
        <view class="modal-field">
          <text class="field-label">每日目标蛋白质 (g)</text>
          <input
            class="field-input"
            type="number"
            :value="goalForm.dailyProtein"
            @input="goalForm.dailyProtein = ($event as any).detail.value"
          />
        </view>

        <view class="modal-actions">
          <view class="btn-cancel" hover-class="btn-hover-light" @tap.stop="closeGoalModal">取消</view>
          <view class="btn-confirm" hover-class="btn-hover-primary" @tap.stop="handleSaveGoal">保存</view>
        </view>
      </view>
    </view>

    <!-- ===== 个人资料弹窗 ===== -->
    <view v-if="showProfileModal" class="modal-root">
      <view class="modal-mask" @tap="closeProfileModal" @touchmove.stop.prevent="preventTouchMove" />
      <view class="modal-panel" @tap.stop>
        <text class="modal-title">个人资料</text>

        <view class="modal-field">
          <text class="field-label">昵称</text>
          <input
            class="field-input"
            type="text"
            :value="profileForm.nickname"
            @input="onProfileNicknameInput"
          />
        </view>
        <view class="modal-field">
          <text class="field-label">身高 (cm)</text>
          <input
            class="field-input"
            type="digit"
            :value="profileForm.height"
            @input="onProfileHeightInput"
          />
        </view>
        <view class="modal-field">
          <text class="field-label">性别</text>
          <view class="gender-select">
            <view
              class="gender-btn"
              :class="{ active: profileForm.gender === '1' }"
              @tap.stop="profileForm.gender = '1'"
            >男</view>
            <view
              class="gender-btn"
              :class="{ active: profileForm.gender === '0' }"
              @tap.stop="profileForm.gender = '0'"
            >女</view>
          </view>
        </view>
        <view class="modal-field">
          <text class="field-label">出生日期（用于计算年龄与体脂估算）</text>
          <picker
            mode="date"
            :value="profileForm.birthday || '1995-01-01'"
            start="1940-01-01"
            :end="todayDateStr"
            @change="onProfileBirthdayChange"
          >
            <view class="field-input picker-text">{{ profileForm.birthday || '点击选择生日' }}</view>
          </picker>
          <text class="field-hint" v-if="profilePreviewAge >= 0">当前约 {{ profilePreviewAge }} 岁</text>
        </view>

        <view class="modal-actions">
          <view class="btn-cancel" hover-class="btn-hover-light" @tap.stop="closeProfileModal">取消</view>
          <view class="btn-confirm" hover-class="btn-hover-primary" @tap.stop="handleSaveProfile">保存</view>
        </view>
      </view>
    </view>

    <!-- ===== 主题选择弹窗 ===== -->
    <view v-if="showThemeModal" class="modal-root">
      <view class="modal-mask" @tap="closeThemeModal" @touchmove.stop.prevent="preventTouchMove" />
      <view class="modal-panel modal-panel--wide" @tap.stop>
        <text class="modal-title">选择主题</text>
        <view
          v-for="(label, key) in themeLabels"
          :key="key"
          class="theme-option"
          :class="{ active: themeMode === key }"
          @tap.stop="handleChangeTheme(key as any)"
        >
          <text class="theme-icon">{{ themeIcons[key] }}</text>
          <text class="theme-label">{{ label }}</text>
          <text class="theme-check" v-if="themeMode === key">✓</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { onUserReady } from '@/composables/useWhenUserReady'
import { useUser } from '@/composables/useUser'
import { useGoals } from '@/composables/useGoals'
import { useWeight } from '@/composables/useWeight'
import { useTraining } from '@/composables/useTraining'
import { useDiet } from '@/composables/useDiet'
import { useTheme } from '@/composables/useTheme'
import { requestSubscribeMessage } from '@/utils/cloud'
import type { ThemeMode } from '@/types'
import ProgressBar from '@/components/ProgressBar.vue'

const { userInfo, age, updateUserInfo } = useUser()
const { goal, weightProgress, trainingProgress, loadGoal, saveGoal } = useGoals()
const { records: weightRecords, loadRecords: loadWeight } = useWeight()
const { records: trainingRecords, loadRecords: loadTraining } = useTraining()
const { records: dietRecords, loadRecords: loadDiet } = useDiet()
const { themeMode, themeVars, isDark, setTheme } = useTheme()

const statusBarHeight = ref(0)
const navHeight = ref(0)
const showGoalModal = ref(false)
const showProfileModal = ref(false)
const showThemeModal = ref(false)
const subscribed = ref(false)

const themeLabels: Record<string, string> = {
  light: '浅色模式',
  dark: '暗黑模式',
  system: '跟随系统',
}
const themeIcons: Record<string, string> = {
  light: '☀️',
  dark: '🌙',
  system: '📱',
}

const avatarLetter = computed(() => {
  return (userInfo.value?.nickname || 'F').charAt(0).toUpperCase()
})

const totalWeightRecords = computed(() => weightRecords.value.length)
const totalTrainingRecords = computed(() => trainingRecords.value.length)

// 目标表单
const goalForm = reactive({
  targetWeight: '',
  weeklyTrainingDays: '',
  dailyCalories: '',
  dailyProtein: '',
})

// 资料表单
const profileForm = reactive({
  nickname: '',
  height: '',
  gender: '1',
  birthday: '',
})

function initGoalForm() {
  if (goal.value) {
    goalForm.targetWeight = String(goal.value.targetWeight || '')
    goalForm.weeklyTrainingDays = String(goal.value.weeklyTrainingDays || '')
    goalForm.dailyCalories = String(goal.value.dailyCalories || '')
    goalForm.dailyProtein = String(goal.value.dailyProtein || '')
  }
}

function initProfileForm() {
  if (userInfo.value) {
    profileForm.nickname = userInfo.value.nickname || ''
    profileForm.height = String(userInfo.value.height ?? '')
    profileForm.gender = String(userInfo.value.gender ?? 1)
    profileForm.birthday = userInfo.value.birthday || ''
  }
}

function closeGoalModal() {
  showGoalModal.value = false
}
function closeProfileModal() {
  showProfileModal.value = false
}
function closeThemeModal() {
  showThemeModal.value = false
}

/** 遮罩上阻止触摸滚动穿透到底层 scroll-view */
function preventTouchMove() {
  /* 空函数即可，配合 touchmove.stop.prevent */
}

/** 延迟打开，避免同一次触摸抬起落在遮罩上导致弹窗立刻关闭 */
function openGoalModal() {
  initGoalForm()
  setTimeout(() => {
    showGoalModal.value = true
  }, 50)
}

/** 打开资料弹窗前同步表单；延迟打开避免误触关闭 */
function openProfileModal() {
  initProfileForm()
  setTimeout(() => {
    showProfileModal.value = true
  }, 50)
}

function openThemeModal() {
  setTimeout(() => {
    showThemeModal.value = true
  }, 50)
}

function onProfileNicknameInput(e: { detail?: { value?: string } }) {
  profileForm.nickname = e.detail?.value ?? ''
}

function onProfileHeightInput(e: { detail?: { value?: string } }) {
  profileForm.height = e.detail?.value ?? ''
}

function onProfileBirthdayChange(e: { detail?: { value?: string } }) {
  profileForm.birthday = e.detail?.value ?? ''
}

/** 日期选择器结束日期（今天） */
const todayDateStr = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

/** 根据表单中的生日预览年龄 */
const profilePreviewAge = computed(() => {
  const birth = profileForm.birthday
  if (!birth) return -1
  const birthDate = new Date(birth.replace(/-/g, '/'))
  if (Number.isNaN(birthDate.getTime())) return -1
  const now = new Date()
  let a = now.getFullYear() - birthDate.getFullYear()
  const m = now.getMonth() - birthDate.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < birthDate.getDate())) a--
  return a
})

async function handleSaveGoal() {
  try {
    await saveGoal({
      targetWeight: parseFloat(goalForm.targetWeight) || 70,
      weeklyTrainingDays: parseInt(goalForm.weeklyTrainingDays) || 4,
      dailyCalories: parseInt(goalForm.dailyCalories) || undefined,
      dailyProtein: parseInt(goalForm.dailyProtein) || undefined,
    })
    closeGoalModal()
    uni.showToast({ title: '目标已更新', icon: 'success' })
  } catch {
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}

async function handleSaveProfile() {
  const nick = (profileForm.nickname || '').trim() || '健身达人'
  let h = parseInt(String(profileForm.height).trim(), 10)
  if (!Number.isFinite(h)) {
    h = userInfo.value?.height ?? 170
  }
  if (h < 90 || h > 250) {
    uni.showToast({ title: '身高请在 90-250cm', icon: 'none' })
    return
  }
  if (!profileForm.birthday) {
    uni.showToast({ title: '请选择出生日期', icon: 'none' })
    return
  }
  try {
    await updateUserInfo({
      nickname: nick,
      height: h,
      gender: parseInt(profileForm.gender, 10) || 1,
      birthday: profileForm.birthday,
    })
    closeProfileModal()
    uni.showToast({ title: '资料已更新', icon: 'success' })
  } catch {
    uni.showToast({ title: '保存失败，请检查网络与云开发', icon: 'none' })
  }
}

function handleChangeTheme(mode: ThemeMode) {
  setTheme(mode)
  closeThemeModal()
}

async function handleSubscribe() {
  // 订阅消息模板 ID 需要在微信公众平台申请后替换
  const tmplId = 'qnPrB6cjFKIh1daFM7JRbYnr7bk6_7EsGq0EqN_6R0M'
  const success = await requestSubscribeMessage(tmplId)
  subscribed.value = success
  uni.showToast({
    title: success ? '订阅成功' : '订阅失败',
    icon: success ? 'success' : 'none',
  })
}

function goFitsbit() {
  uni.navigateTo({ url: '/pages/fitsbit/fitsbit' })
}

function handleExport() {
  const data = {
    exportDate: new Date().toISOString(),
    user: userInfo.value,
    goals: goal.value,
    weightRecords: weightRecords.value,
    trainingRecords: trainingRecords.value,
    dietRecords: dietRecords.value,
  }
  const jsonStr = JSON.stringify(data, null, 2)

  // 小程序中通过剪贴板导出
  uni.setClipboardData({
    data: jsonStr,
    success: () => {
      uni.showToast({ title: '数据已复制到剪贴板', icon: 'success' })
    },
  })
}

function refreshMineData() {
  loadGoal()
  loadWeight('all')
  loadTraining('all')
  loadDiet('all')
}

onUserReady(refreshMineData)

onShow(() => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight || 20
  navHeight.value = statusBarHeight.value + 44

  refreshMineData()

  initGoalForm()
  initProfileForm()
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
  align-items: center;
  height: 44px;
  padding: 0 32rpx;
}
.nav-title {
  font-size: 36rpx;
  font-weight: 800;
  color: var(--ft-text, #1F2937);
}

/* 用户资料卡 */
.profile-card {
  margin: 24rpx 32rpx;
  padding: 32rpx;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  box-shadow: 0 12rpx 32rpx rgba(79, 70, 229, 0.3);
}
.avatar-wrap {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-text {
  font-size: 48rpx;
  font-weight: 800;
  color: #FFFFFF;
}
.profile-name {
  font-size: 34rpx;
  font-weight: 700;
  color: #FFFFFF;
  display: block;
}
.profile-meta {
  font-size: 24rpx;
  color: rgba(255,255,255,0.7);
  margin-top: 8rpx;
  display: block;
}
.profile-info {
  flex: 1;
  min-width: 0;
}
.profile-edit-hint {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 10rpx;
  display: block;
}

/* FitSBIT 入口卡片 */
.fitsbit-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.fitsbit-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  flex: 1;
  min-width: 0;
}
.fitsbit-emoji {
  font-size: 48rpx;
}
.fitsbit-texts {
  flex: 1;
  min-width: 0;
}
.fitsbit-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ft-text, #1f2937);
  display: block;
}
.fitsbit-sub {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6b7280);
  margin-top: 8rpx;
  display: block;
}

/* 通用区块卡 */
.section-card {
  margin: 24rpx 32rpx;
  background: var(--ft-card, #FFFFFF);
  border-radius: 24rpx;
  padding: 28rpx;
  box-shadow: var(--ft-shadow, 0 4rpx 16rpx rgba(0,0,0,0.08));
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}
.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
}
.section-action {
  font-size: 26rpx;
  color: #4F46E5;
  font-weight: 600;
}

/* 目标网格 */
.goal-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.goal-item {
  text-align: center;
  padding: 20rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 16rpx;
}
.goal-value {
  font-size: 36rpx;
  font-weight: 700;
  color: var(--ft-primary, #4F46E5);
  display: block;
}
.goal-label {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 4rpx;
  display: block;
}
.progress-section {
  margin-top: 8rpx;
}

/* 设置项 */
.setting-item {
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid var(--ft-border, #E5E7EB);
  &:last-child { border-bottom: none; }
}
.setting-text-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
/* 非「个人资料」行：标题仍为 flex 主区域 */
.setting-item > .setting-label {
  flex: 1;
  min-width: 0;
}
.setting-label {
  font-size: 28rpx;
  color: var(--ft-text, #1F2937);
}
.setting-sub {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #9CA3AF);
}
.setting-value {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-right: 8rpx;
}
.setting-hint {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #9CA3AF);
  margin-right: 8rpx;
}
.setting-arrow {
  font-size: 32rpx;
  color: var(--ft-text-secondary, #9CA3AF);
}

/* 关于 */
.about-info { text-align: center; padding: 16rpx 0; }
.about-text {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--ft-text, #1F2937);
  display: block;
}
.about-sub {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-top: 8rpx;
  display: block;
}

/* ===== 弹窗（遮罩 + 面板分离，兼容微信小程序触摸与按需注入） ===== */
.modal-root {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000;
}
.modal-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
}
.modal-panel {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 85%;
  max-height: 82vh;
  overflow-y: auto;
  background: var(--ft-card, #FFFFFF);
  border-radius: 28rpx;
  padding: 40rpx;
  box-sizing: border-box;
}
.modal-panel--wide {
  width: 88%;
}
.modal-title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--ft-text, #1F2937);
  display: block;
  margin-bottom: 32rpx;
  text-align: center;
}
.modal-field {
  margin-bottom: 24rpx;
}
.field-hint {
  font-size: 22rpx;
  color: var(--ft-text-secondary, #9CA3AF);
  margin-top: 8rpx;
  display: block;
}
.field-label {
  font-size: 24rpx;
  color: var(--ft-text-secondary, #6B7280);
  margin-bottom: 8rpx;
  display: block;
}
.field-input {
  width: 100%;
  height: 80rpx;
  background: var(--ft-bg, #F3F4F6);
  border-radius: 16rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: var(--ft-text, #1F2937);
}
.picker-text {
  display: flex;
  align-items: center;
  line-height: 80rpx;
}
.gender-select {
  display: flex;
  gap: 16rpx;
}
.gender-btn {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  background: var(--ft-bg, #F3F4F6);
  font-size: 28rpx;
  color: var(--ft-text-secondary, #6B7280);
  &.active {
    background: #4F46E5;
    color: #FFFFFF;
  }
}
.modal-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 32rpx;
}
.btn-cancel, .btn-confirm {
  flex: 1;
  height: 80rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-cancel {
  background: var(--ft-bg, #F3F4F6);
  color: var(--ft-text-secondary, #6B7280);
}
.btn-confirm {
  background: #4F46E5;
  color: #FFFFFF;
}
.btn-hover-light {
  opacity: 0.88;
}
.btn-hover-primary {
  opacity: 0.9;
}

/* 主题选项 */
.theme-option {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-radius: 16rpx;
  margin-bottom: 12rpx;
  &.active {
    background: #EEF2FF;
  }
}
.theme-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
}
.theme-label {
  flex: 1;
  font-size: 28rpx;
  color: var(--ft-text, #1F2937);
}
.theme-check {
  font-size: 28rpx;
  color: #4F46E5;
  font-weight: 700;
}
</style>
