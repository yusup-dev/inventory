<template>
  <div class="section-card">
    <div class="section-header">
      <h3 class="section-title">{{ title }}</h3>
      <div class="filter-groups" v-if="showFilters">
        <button 
          v-for="opt in filterOptions" 
          :key="opt"
          :class="['filter-btn', { active: activeFilter === opt }]"
          @click="activeFilter = opt"
        >
          {{ opt }}
        </button>
      </div>
    </div>

    <div class="chart-container">
      <!-- Area Chart: Monthly Sales -->
      <svg v-if="type === 'area'" viewBox="0 0 500 220" class="chart-svg">
        <!-- Gradients -->
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--secondary)" stop-opacity="0.3" />
            <stop offset="100%" stop-color="var(--secondary)" stop-opacity="0.0" />
          </linearGradient>
        </defs>

        <!-- Grid Lines -->
        <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" stroke-width="1" />
        <line x1="40" y1="70" x2="480" y2="70" stroke="#f1f5f9" stroke-width="1" />
        <line x1="40" y1="120" x2="480" y2="120" stroke="#f1f5f9" stroke-width="1" />
        <line x1="40" y1="170" x2="480" y2="170" stroke="#cbd5e1" stroke-width="1" />

        <!-- Y Axis Labels -->
        <text x="30" y="24" font-size="8" fill="var(--text-muted)" text-anchor="end">120M</text>
        <text x="30" y="74" font-size="8" fill="var(--text-muted)" text-anchor="end">80M</text>
        <text x="30" y="124" font-size="8" fill="var(--text-muted)" text-anchor="end">40M</text>
        <text x="30" y="174" font-size="8" fill="var(--text-muted)" text-anchor="end">0</text>

        <!-- Area Fill -->
        <path :d="areaPath" fill="url(#areaGrad)" />

        <!-- Line Path -->
        <path :d="linePath" fill="none" stroke="var(--secondary)" stroke-width="3" stroke-linecap="round" />

        <!-- Data Points Circles -->
        <g v-for="(p, index) in coordinates" :key="index" class="chart-point-group">
          <circle 
            :cx="p.x" 
            :cy="p.y" 
            r="5" 
            fill="white" 
            stroke="var(--secondary)" 
            stroke-width="2.5" 
            style="transition: all 0.2s ease; cursor: pointer;"
            @mouseenter="hoveredIndex = index"
            @mouseleave="hoveredIndex = null"
          />
          <!-- Tooltip on hover -->
          <g v-if="hoveredIndex === index" transform="translate(0, -15)">
            <rect :x="p.x - 30" :y="p.y - 20" width="60" height="16" rx="4" fill="var(--bg-sidebar)" />
            <text :x="p.x" :y="p.y - 9" font-size="8" fill="white" text-anchor="middle" font-weight="600">
              Rp {{ dataValues[index] }}M
            </text>
          </g>
        </g>

        <!-- X Axis Labels -->
        <text 
          v-for="(label, idx) in labels" 
          :key="idx" 
          :x="40 + idx * (440 / (labels.length - 1))" 
          y="192" 
          font-size="9" 
          fill="var(--text-secondary)" 
          text-anchor="middle"
          font-weight="500"
        >
          {{ label }}
        </text>
      </svg>

      <!-- Bar Chart: Barang Masuk vs Keluar -->
      <svg v-else-if="type === 'bar'" viewBox="0 0 500 220" class="chart-svg">
        <!-- Grid Lines -->
        <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" stroke-width="1" />
        <line x1="40" y1="70" x2="480" y2="70" stroke="#f1f5f9" stroke-width="1" />
        <line x1="40" y1="120" x2="480" y2="120" stroke="#f1f5f9" stroke-width="1" />
        <line x1="40" y1="170" x2="480" y2="170" stroke="#cbd5e1" stroke-width="1" />

        <!-- Y Axis Labels -->
        <text x="30" y="24" font-size="8" fill="var(--text-muted)" text-anchor="end">200</text>
        <text x="30" y="74" font-size="8" fill="var(--text-muted)" text-anchor="end">100</text>
        <text x="30" y="124" font-size="8" fill="var(--text-muted)" text-anchor="end">50</text>
        <text x="30" y="174" font-size="8" fill="var(--text-muted)" text-anchor="end">0</text>

        <!-- Bars -->
        <g v-for="(item, idx) in barData" :key="idx">
          <!-- Incoming Bar (Green) -->
          <rect 
            :x="55 + idx * 75" 
            :y="getYCoord(item.masuk)" 
            width="18" 
            :height="170 - getYCoord(item.masuk)" 
            rx="3" 
            fill="var(--primary)" 
            style="transition: height 0.3s ease, y 0.3s ease; cursor: pointer;"
            @mouseenter="hoveredBar = { idx, type: 'masuk' }"
            @mouseleave="hoveredBar = null"
          />
          <!-- Outgoing Bar (Blue) -->
          <rect 
            :x="76 + idx * 75" 
            :y="getYCoord(item.keluar)" 
            width="18" 
            :height="170 - getYCoord(item.keluar)" 
            rx="3" 
            fill="var(--secondary)" 
            style="transition: height 0.3s ease, y 0.3s ease; cursor: pointer;"
            @mouseenter="hoveredBar = { idx, type: 'keluar' }"
            @mouseleave="hoveredBar = null"
          />

          <!-- Bar Tooltip -->
          <g v-if="hoveredBar && hoveredBar.idx === idx" transform="translate(0, -10)">
            <rect 
              :x="hoveredBar.type === 'masuk' ? 44 + idx * 75 : 65 + idx * 75" 
              :y="getYCoord(hoveredBar.type === 'masuk' ? item.masuk : item.keluar) - 20" 
              width="40" 
              height="16" 
              rx="4" 
              fill="var(--bg-sidebar)" 
            />
            <text 
              :x="hoveredBar.type === 'masuk' ? 64 + idx * 75 : 85 + idx * 75" 
              :y="getYCoord(hoveredBar.type === 'masuk' ? item.masuk : item.keluar) - 9" 
              font-size="8" 
              fill="white" 
              text-anchor="middle" 
              font-weight="600"
            >
              {{ hoveredBar.type === 'masuk' ? item.masuk : item.keluar }} unit
            </text>
          </g>
        </g>

        <!-- X Axis Labels -->
        <text 
          v-for="(label, idx) in barLabels" 
          :key="idx" 
          :x="74 + idx * 75" 
          y="192" 
          font-size="9" 
          fill="var(--text-secondary)" 
          text-anchor="middle"
          font-weight="600"
        >
          {{ label }}
        </text>
      </svg>
    </div>

    <!-- Chart Legend -->
    <div class="chart-legend">
      <div v-for="leg in legends" :key="leg.name" class="legend-item">
        <div class="legend-color" :style="{ backgroundColor: leg.color }"></div>
        <span>{{ leg.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{
  title: string
  type?: 'area' | 'bar'
  showFilters?: boolean
  filterOptions?: string[]
  labels?: string[]
  dataValues?: number[]
  barLabels?: string[]
  barData?: Array<{ masuk: number; keluar: number }>
}>(), {
  type: 'area',
  showFilters: false,
  filterOptions: () => ['7 Hari', '30 Hari', 'Tahun ini'],
  labels: () => ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
  dataValues: () => [45, 58, 72, 60, 85, 108],
  barLabels: () => ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
  barData: () => [
    { masuk: 120, keluar: 80 },
    { masuk: 45, keluar: 95 },
    { masuk: 160, keluar: 120 },
    { masuk: 80, keluar: 65 },
    { masuk: 110, keluar: 90 },
    { masuk: 190, keluar: 140 }
  ]
})

const activeFilter = ref(props.filterOptions ? props.filterOptions[0] : '')
const hoveredIndex = ref<number | null>(null)
const hoveredBar = ref<{ idx: number; type: 'masuk' | 'keluar' } | null>(null)

// Y Coordinate calculators for area
const scaleY = (val: number) => {
  const max = 120
  const chartHeight = 150 // y from 20 to 170
  return 170 - (val / max) * chartHeight
}

const coordinates = computed(() => {
  return props.dataValues.map((val, idx) => {
    const x = 40 + idx * (440 / (props.dataValues.length - 1))
    const y = scaleY(val)
    return { x, y }
  })
})

const linePath = computed(() => {
  if (coordinates.value.length === 0) return ''
  return coordinates.value.reduce((path, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`
  }, '')
})

const areaPath = computed(() => {
  if (coordinates.value.length === 0) return ''
  const first = coordinates.value[0]
  const last = coordinates.value[coordinates.value.length - 1]
  return `M ${first.x} 170 L ${linePath.value.substring(2)} L ${last.x} 170 Z`
})

// Y coordinates for bars
const getYCoord = (val: number) => {
  const max = 200
  const chartHeight = 150
  return 170 - (val / max) * chartHeight
}

const legends = computed(() => {
  if (props.type === 'area') {
    return [{ name: 'Penjualan Bulanan (Rp Juta)', color: 'var(--secondary)' }]
  } else {
    return [
      { name: 'Bahan Masuk', color: 'var(--primary)' },
      { name: 'Bahan Keluar', color: 'var(--secondary)' }
    ]
  }
})
</script>
