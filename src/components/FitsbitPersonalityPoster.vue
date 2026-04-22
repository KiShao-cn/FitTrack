<template>
  <!-- MBTI / SBIT 风格：大字母栅格 + 渐变报告卡 + 维度倾向条 -->
  <view class="mbti-shell" :style="shellGradient">
    <view class="mbti-deco-strip" :style="{ background: theme.accent }" />
    <view class="mbti-panel" :style="{ background: theme.panel, borderColor: 'rgba(255,255,255,0.22)' }">
      <view class="mbti-brand">
        <text class="mbti-logo">FitSBIT</text>
        <text class="mbti-brand-sub" :style="{ color: theme.soft }">PERSONALITY REPORT · 健身人格</text>
      </view>

      <view class="mbti-letters">
        <view
          v-for="(ch, idx) in letters"
          :key="idx"
          class="mbti-cell"
          :style="{
            borderColor: theme.accent,
            boxShadow: `0 0 0 2rpx ${theme.accent}33 inset`,
          }"
        >
          <text class="mbti-cell-char" :style="{ color: theme.ink }">{{ ch }}</text>
        </view>
      </view>

      <text class="mbti-code-line" :style="{ color: theme.soft }">{{ typeCode }} · TYPE CODE</text>
      <text class="mbti-archetype" :style="{ color: theme.ink }">{{ title }}</text>
      <text class="mbti-one-liner" :style="{ color: theme.soft }">{{ tagline }}</text>

      <view class="mbti-dim-block">
        <text class="mbti-dim-cap" :style="{ color: theme.accent }">DIMENSIONS 维度倾向</text>
        <view v-for="(row, i) in bars" :key="i" class="mbti-dim-row">
          <text class="mbti-pole" :style="{ color: theme.soft }">{{ row.left }}</text>
          <view class="mbti-track">
            <view class="mbti-track-bg" />
            <view class="mbti-mid-tick" />
            <view
              class="mbti-track-fill"
              :style="{
                width: row.leanLeftPct + '%',
                background: `linear-gradient(90deg, ${theme.accent}cc, ${theme.accent})`,
              }"
            />
          </view>
          <text class="mbti-pole" :style="{ color: theme.soft }">{{ row.right }}</text>
        </view>
      </view>

      <view class="mbti-match" :style="{ borderColor: 'rgba(255,255,255,0.25)' }">
        <text class="mbti-match-lab" :style="{ color: theme.soft }">DATA FIT 数据契合</text>
        <text class="mbti-match-val" :style="{ color: theme.accent }">{{ matchPercent }}%</text>
        <text class="mbti-match-note" :style="{ color: theme.soft }">近 7 日体重 / 训练 / 饮食 · 娱乐向</text>
      </view>

      <text class="mbti-foot" :style="{ color: theme.soft }">FitTrack · 测完记得真的去练</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getFitsbitPosterTheme, buildFitsbitDimensionBars } from '@/utils/fitsbit-poster-theme'

const props = defineProps<{
  typeCode: string
  title: string
  tagline: string
  matchPercent: number
  scores: [number, number, number, number]
}>()

const theme = computed(() => getFitsbitPosterTheme(props.typeCode))

const shellGradient = computed(() => {
  const t = theme.value
  return {
    background: `linear-gradient(148deg, ${t.gradStart} 0%, ${t.gradMid} 46%, ${t.gradEnd} 100%)`,
  }
})

const letters = computed(() => {
  const raw = (props.typeCode || '????').toUpperCase().replace(/[^A-Z]/g, '')
  const pad = (raw + '????').slice(0, 4)
  return pad.split('')
})

const bars = computed(() => buildFitsbitDimensionBars(props.scores))
</script>

<style lang="scss" scoped>
.mbti-shell {
  position: relative;
  border-radius: 28rpx;
  padding: 28rpx;
  overflow: hidden;
  box-shadow: 0 24rpx 64rpx rgba(15, 23, 42, 0.35);
  animation: mbtiPop 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes mbtiPop {
  from {
    opacity: 0;
    transform: translateY(36rpx) scale(0.94);
    filter: blur(6rpx);
  }
  to {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

.mbti-deco-strip {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 10rpx;
  opacity: 0.95;
}

.mbti-panel {
  margin-left: 14rpx;
  border-radius: 22rpx;
  padding: 32rpx 28rpx 28rpx;
  border-width: 2rpx;
  border-style: solid;
  backdrop-filter: blur(8px);
}

.mbti-brand {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  margin-bottom: 28rpx;
}

.mbti-logo {
  font-size: 36rpx;
  font-weight: 900;
  letter-spacing: 6rpx;
  color: #fff;
}

.mbti-brand-sub {
  font-size: 20rpx;
  letter-spacing: 2rpx;
  text-transform: uppercase;
}

.mbti-letters {
  display: flex;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.mbti-cell {
  flex: 1;
  aspect-ratio: 1;
  max-height: 120rpx;
  border-radius: 20rpx;
  border-width: 4rpx;
  border-style: solid;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.18);
}

.mbti-cell-char {
  font-size: 52rpx;
  font-weight: 900;
  line-height: 1;
}

.mbti-code-line {
  font-size: 22rpx;
  letter-spacing: 4rpx;
  display: block;
  text-align: center;
  margin-bottom: 12rpx;
}

.mbti-archetype {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 1.35;
  margin-bottom: 12rpx;
}

.mbti-one-liner {
  display: block;
  text-align: center;
  font-size: 24rpx;
  line-height: 1.5;
  margin-bottom: 28rpx;
}

.mbti-dim-block {
  padding-top: 8rpx;
  border-top: 2rpx solid rgba(255, 255, 255, 0.12);
}

.mbti-dim-cap {
  display: block;
  font-size: 20rpx;
  font-weight: 800;
  letter-spacing: 2rpx;
  margin-bottom: 20rpx;
}

.mbti-dim-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 18rpx;
}

.mbti-pole {
  width: 88rpx;
  flex-shrink: 0;
  font-size: 20rpx;
  line-height: 1.2;
}

.mbti-pole:first-child {
  text-align: right;
}

.mbti-pole:last-child {
  text-align: left;
}

.mbti-track {
  flex: 1;
  position: relative;
  height: 16rpx;
  border-radius: 999rpx;
  overflow: hidden;
}

.mbti-track-bg {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
}

.mbti-mid-tick {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 4rpx;
  margin-left: -2rpx;
  background: rgba(255, 255, 255, 0.35);
  z-index: 1;
}

.mbti-track-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 999rpx;
  z-index: 0;
}

.mbti-match {
  margin-top: 28rpx;
  padding: 20rpx;
  border-radius: 20rpx;
  border-width: 2rpx;
  border-style: dashed;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(0, 0, 0, 0.12);
}

.mbti-match-lab {
  font-size: 20rpx;
  letter-spacing: 3rpx;
}

.mbti-match-val {
  font-size: 56rpx;
  font-weight: 900;
  margin-top: 4rpx;
  line-height: 1.1;
}

.mbti-match-note {
  font-size: 20rpx;
  margin-top: 8rpx;
  text-align: center;
}

.mbti-foot {
  display: block;
  text-align: center;
  font-size: 20rpx;
  margin-top: 24rpx;
  opacity: 0.9;
}
</style>
