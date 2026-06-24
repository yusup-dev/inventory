<template>
  <div class="stat-card">
    <div class="stat-card-header">
      <span class="stat-card-title">{{ title }}</span>
      <div :class="['stat-card-icon', colorClass]">
        <SvgIcon :name="icon" :width="20" :height="20" />
      </div>
    </div>
    <div class="stat-card-value">{{ value }}</div>
    <div v-if="trendText" class="stat-card-footer">
      <span :class="trendClass">
        <SvgIcon :name="trendIcon" :width="12" :height="12" :stroke-width="3" />
        {{ trendValue }}
      </span>
      <span style="color: var(--text-muted)">{{ trendText }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  title: string
  value: string | number
  icon: string
  colorClass?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  trendDirection?: 'up' | 'down' | 'neutral'
  trendValue?: string
  trendText?: string
}>(), {
  colorClass: 'primary',
  trendDirection: 'neutral',
  trendValue: '0%',
  trendText: ''
})

const trendClass = computed(() => {
  if (props.trendDirection === 'up') return 'stat-trend-up'
  if (props.trendDirection === 'down') return 'stat-trend-down'
  return 'stat-trend-neutral'
})

const trendIcon = computed(() => {
  if (props.trendDirection === 'up') return 'trending-up'
  if (props.trendDirection === 'down') return 'trending-down'
  return 'info'
})
</script>
