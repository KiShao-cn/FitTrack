<template>
  <view class="page" :style="themeVars">
    <!-- 介绍 -->
    <view v-if="phase === 'intro'" class="intro-wrap">
      <view class="hero-card">
        <text class="hero-emoji">🧬</text>
        <text class="hero-title">FitSBIT</text>
        <text class="hero-sub">健身傻大个人格测试</text>
        <text class="hero-desc">
          30 道选择题，测出你的「自律 / 强度 / 饮食 / 社交」四维人格，并结合你近 7 天在 FitTrack 里的记录算一个娱乐向「数据匹配度」。
        </text>
        <view class="primary-btn" hover-class="btn-hover" @tap="startQuiz">
          <text class="primary-btn-text">开始测试</text>
        </view>
        <text v-if="lastResultHint" class="last-hint">{{ lastResultHint }}</text>
      </view>
    </view>

    <!-- 答题 -->
    <view v-else-if="phase === 'quiz'" class="quiz-wrap">
      <view class="quiz-top">
        <text class="quiz-progress">第 {{ choices.length + 1 }} / {{ totalQ }} 题</text>
        <view class="bar-bg">
          <view class="bar-fill" :style="{ width: progressPercent + '%' }" />
        </view>
      </view>
      <scroll-view scroll-y class="quiz-scroll">
        <text class="q-text">{{ currentQuestion?.prompt }}</text>
        <view
          v-for="(opt, idx) in currentQuestion?.options"
          :key="idx"
          class="opt-card"
          hover-class="opt-hover"
          @tap="pick(idx)"
        >
          <text class="opt-label">{{ optionLetters[idx] }}</text>
          <text class="opt-text">{{ opt.text }}</text>
        </view>
        <view v-if="choices.length > 0" class="ghost-btn" hover-class="btn-hover" @tap="undoLast">
          <text>上一题</text>
        </view>
        <view style="height: 120rpx" />
      </scroll-view>
    </view>

    <!-- 结果：先展示 MBTI/SBIT 风人格海报，再展示解读与操作 -->
    <view v-else class="result-wrap">
      <scroll-view scroll-y class="result-scroll" :scroll-top="resultScrollTop">
        <view class="poster-slot">
          <FitsbitPersonalityPoster
            v-if="choices.length === totalQ"
            :key="resultKey"
            :type-code="resultKey"
            :title="personality.title"
            :tagline="personality.tagline"
            :match-percent="matchPercent"
            :scores="scores"
          />
        </view>

        <view class="result-card">
          <text class="result-mini-cap">解读详情</text>
          <text class="match-tip">{{ matchTip }}</text>

          <view class="block">
            <text class="block-title">🤪 沙雕点评</text>
            <text class="block-body">{{ personality.silly }}</text>
          </view>
          <view class="block">
            <text class="block-title">✅ 实用建议</text>
            <text v-for="(tip, i) in personality.tips" :key="i" class="tip-line">· {{ tip }}</text>
          </view>
        </view>

        <view class="btn-row">
          <view class="secondary-btn" hover-class="btn-hover" @tap="restart">
            <text>一键重新测试</text>
          </view>
          <view class="primary-btn wide" hover-class="btn-hover" @tap="openPoster">
            <text class="primary-btn-text">保存高清分享图</text>
          </view>
        </view>
        <view style="height: 160rpx" />
      </scroll-view>
    </view>

    <FitsbitPosterCanvas
      :visible="posterVisible"
      :title-line="personality.title"
      :type-code="resultKey"
      :tagline="personality.tagline"
      :match-percent="matchPercent"
      :scores="scores"
      @close="posterVisible = false"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
import { onUserReady } from '@/composables/useWhenUserReady'
import { useTheme } from '@/composables/useTheme'
import { useWeight } from '@/composables/useWeight'
import { useTraining } from '@/composables/useTraining'
import { useDiet } from '@/composables/useDiet'
import { useFitsbit } from '@/composables/useFitsbit'
import { FITSBIT_QUESTIONS } from '@/utils/fitsbit-questions'
import {
  scoreFitsbitAnswers,
  encodeFitsbitKey,
  getFitsbitPersonality,
  computeDataMatchPercent,
} from '@/utils/fitsbit-engine'
import { getRecentDates } from '@/utils/calculations'
import FitsbitPosterCanvas from '@/components/FitsbitPosterCanvas.vue'
import FitsbitPersonalityPoster from '@/components/FitsbitPersonalityPoster.vue'

type Phase = 'intro' | 'quiz' | 'result'

const { themeVars } = useTheme()
const { records: weightRecords, loadRecords: loadWeight } = useWeight()
const { records: trainingRecords, loadRecords: loadTraining } = useTraining()
const { records: dietRecords, loadRecords: loadDiet } = useDiet()
const { saveResult, fetchLatest } = useFitsbit()

const phase = ref<Phase>('intro')
const choices = ref<number[]>([])
const posterVisible = ref(false)
const savedOnce = ref(false)
const lastResultHint = ref('')
/** 进入结果页时滚回顶部，确保先看到人格海报 */
const resultScrollTop = ref(0)

const totalQ = FITSBIT_QUESTIONS.length
const optionLetters = ['A', 'B', 'C', 'D']

const currentQuestion = computed(() => FITSBIT_QUESTIONS[choices.value.length] || null)

const progressPercent = computed(() =>
  Math.round((choices.value.length / totalQ) * 100)
)

const scores = computed(() => {
  if (choices.value.length !== totalQ) return [0, 0, 0, 0] as [number, number, number, number]
  return scoreFitsbitAnswers(choices.value)
})

const resultKey = computed(() => {
  if (choices.value.length !== totalQ) return '----'
  return encodeFitsbitKey(scores.value)
})

const personality = computed(() => getFitsbitPersonality(resultKey.value))

const matchPercent = computed(() => {
  if (choices.value.length !== totalQ) return 0
  return computeDataMatchPercent(resultKey.value, scores.value, statHits.value)
})

const statHits = computed(() => {
  const dates = getRecentDates(7)
  let weightHit = 0
  let trainHit = 0
  let dietHit = 0
  for (const d of dates) {
    if (weightRecords.value.some((r) => r.date === d)) weightHit++
    if (trainingRecords.value.some((r) => r.date === d)) trainHit++
    if (dietRecords.value.some((r) => r.date === d)) dietHit++
  }
  return { weightHit, trainHit, dietHit }
})

const matchTip = computed(() => {
  const s = statHits.value
  return `近 7 日：体重记录 ${s.weightHit} 天 · 训练 ${s.trainHit} 天 · 饮食 ${s.dietHit} 天（用于娱乐向匹配度，非医学结论）`
})

function refreshRecords() {
  loadWeight('7d')
  loadTraining('7d')
  loadDiet('7d')
}

onUserReady(refreshRecords)
onShow(refreshRecords)

async function loadLastHint() {
  const last = await fetchLatest()
  if (last?.typeCode) {
    lastResultHint.value = `上次测得：${last.typeCode}（${last.matchPercent}% 匹配度）`
  } else {
    lastResultHint.value = ''
  }
}

watch(phase, (p) => {
  if (p === 'intro') void loadLastHint()
})

void loadLastHint()

function startQuiz() {
  savedOnce.value = false
  choices.value = []
  phase.value = 'quiz'
}

function pick(idx: number) {
  choices.value = [...choices.value, idx]
  if (choices.value.length >= totalQ) {
    resultScrollTop.value = 0
    phase.value = 'result'
    // 触发 scroll-view 滚到顶部（部分端需微调数值才生效）
    setTimeout(() => {
      resultScrollTop.value = 0.01
      setTimeout(() => {
        resultScrollTop.value = 0
      }, 50)
    }, 80)
  }
}

function undoLast() {
  if (choices.value.length === 0) return
  choices.value = choices.value.slice(0, -1)
}

function restart() {
  posterVisible.value = false
  savedOnce.value = false
  choices.value = []
  phase.value = 'intro'
  void loadLastHint()
}

function openPoster() {
  posterVisible.value = true
}

watch(
  () => phase.value,
  async (p) => {
    if (p !== 'result' || savedOnce.value) return
    if (choices.value.length !== totalQ) return
    savedOnce.value = true
    try {
      await saveResult({
        typeCode: resultKey.value,
        scores: scores.value,
        choices: [...choices.value],
        matchPercent: matchPercent.value,
      })
    } catch {
      uni.showToast({ title: '结果同步失败，可稍后重试', icon: 'none' })
    }
  }
)

onShareAppMessage(() => ({
  title: `我在 FitTrack 测出「${personality.value.title}」，你呢？`,
  path: '/pages/fitsbit/fitsbit',
}))
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: var(--ft-bg, #f3f4f6);
}

.intro-wrap {
  padding: 48rpx 32rpx;
}

.hero-card {
  background: var(--ft-card, #fff);
  border-radius: 24rpx;
  padding: 48rpx 36rpx;
  box-shadow: 0 8rpx 32rpx rgba(79, 70, 229, 0.12);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hero-emoji {
  font-size: 72rpx;
  margin-bottom: 16rpx;
}

.hero-title {
  font-size: 56rpx;
  font-weight: 900;
  color: var(--ft-text, #1f2937);
  letter-spacing: 4rpx;
}

.hero-sub {
  margin-top: 8rpx;
  font-size: 28rpx;
  color: var(--ft-text-secondary, #6b7280);
}

.hero-desc {
  margin-top: 32rpx;
  font-size: 26rpx;
  line-height: 1.65;
  color: var(--ft-text-secondary, #4b5563);
  text-align: center;
}

.primary-btn {
  margin-top: 40rpx;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  padding: 24rpx 72rpx;
  border-radius: 999rpx;
}
.primary-btn.wide {
  flex: 1;
  text-align: center;
}
.primary-btn-text {
  color: #fff;
  font-size: 30rpx;
  font-weight: 700;
}

.last-hint {
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--ft-text-secondary, #9ca3af);
  text-align: center;
}

.quiz-wrap {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.quiz-top {
  padding: 24rpx 32rpx 16rpx;
  background: var(--ft-card, #fff);
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
}

.quiz-progress {
  font-size: 26rpx;
  color: var(--ft-text-secondary, #6b7280);
}

.bar-bg {
  margin-top: 16rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background: #e5e7eb;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #4f46e5, #10b981);
  transition: width 0.25s ease;
}

.quiz-scroll {
  flex: 1;
  padding: 32rpx;
  box-sizing: border-box;
}

.q-text {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: var(--ft-text, #111827);
  line-height: 1.55;
  margin-bottom: 32rpx;
}

.opt-card {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 20rpx;
  border-radius: 20rpx;
  background: var(--ft-card, #fff);
  border: 2rpx solid rgba(79, 70, 229, 0.12);
}

.opt-hover {
  opacity: 0.92;
  transform: scale(0.99);
}

.opt-label {
  flex-shrink: 0;
  width: 44rpx;
  height: 44rpx;
  border-radius: 12rpx;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 24rpx;
  font-weight: 800;
  text-align: center;
  line-height: 44rpx;
}

.opt-text {
  flex: 1;
  font-size: 28rpx;
  color: var(--ft-text, #374151);
  line-height: 1.5;
}

.ghost-btn {
  margin-top: 24rpx;
  text-align: center;
  font-size: 26rpx;
  color: #6b7280;
  padding: 16rpx;
}

.result-wrap {
  height: 100vh;
}

.result-scroll {
  height: 100%;
  padding: 32rpx;
  box-sizing: border-box;
}

.poster-slot {
  margin-bottom: 28rpx;
}

.result-card {
  background: var(--ft-card, #fff);
  border-radius: 24rpx;
  padding: 36rpx 28rpx;
  box-shadow: 0 8rpx 28rpx rgba(0, 0, 0, 0.06);
}

.result-mini-cap {
  display: block;
  text-align: center;
  font-size: 28rpx;
  font-weight: 800;
  color: var(--ft-text, #1f2937);
  margin-bottom: 12rpx;
}

.match-tip {
  display: block;
  margin-top: 0;
  font-size: 22rpx;
  color: #9ca3af;
  line-height: 1.45;
  text-align: center;
}

.block {
  margin-top: 32rpx;
  padding-top: 28rpx;
  border-top: 1rpx solid #f3f4f6;
}

.block-title {
  font-size: 28rpx;
  font-weight: 800;
  color: var(--ft-text, #1f2937);
}

.block-body,
.tip-line {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #4b5563;
  line-height: 1.55;
}

.btn-row {
  margin-top: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.secondary-btn {
  text-align: center;
  padding: 22rpx;
  border-radius: 999rpx;
  border: 2rpx solid #e5e7eb;
  color: var(--ft-text, #374151);
  font-size: 28rpx;
  font-weight: 600;
  background: var(--ft-card, #fff);
}

.btn-hover {
  opacity: 0.9;
}
</style>
