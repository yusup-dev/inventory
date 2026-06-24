<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Dashboard Analisis</h1>
        <span class="page-subtitle">Ringkasan kondisi stok, penjualan, dan operasional toko saat ini.</span>
      </div>
      <div class="page-actions">
        <NuxtLink to="/stok-masuk" class="btn btn-primary">
          <SvgIcon name="plus" />
          <span>Catat Bahan Masuk</span>
        </NuxtLink>
        <NuxtLink to="/stok-keluar" class="btn btn-secondary">
          <SvgIcon name="stock-out" />
          <span>Catat Penjualan</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Statistics Grid -->
    <div class="stats-grid">
      <StatCard 
        title="Total Jenis Produk" 
        :value="state.products.length" 
        icon="product" 
        color-class="secondary"
        trend-direction="up" 
        trend-value="+2" 
        trend-text="minggu ini"
      />
      <StatCard 
        title="Total Supplier" 
        :value="state.suppliers.length" 
        icon="supplier" 
        color-class="primary"
        trend-direction="neutral"
        trend-value="Tetap" 
        trend-text="bulan ini"
      />
      <StatCard 
        title="Nilai Persediaan" 
        :value="formatRupiah(inventoryValue)" 
        icon="dollar" 
        color-class="success"
        trend-direction="up" 
        trend-value="+4.8%" 
        trend-text="vs bulan lalu"
      />
      <StatCard 
        title="Stok Menipis / Habis" 
        :value="lowStockCount" 
        icon="alert" 
        :color-class="lowStockCount > 0 ? 'danger' : 'success'"
        :trend-direction="lowStockCount > 0 ? 'down' : 'neutral'"
        :trend-value="lowStockCount > 0 ? `${lowStockCount} Item` : 'Aman'"
        trend-text="perlu restock"
      />
    </div>

    <!-- Charts & Tables Grid -->
    <div class="dashboard-grid">
      <!-- Left side: Charts -->
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <ChartWidget 
          title="Tren Omset Penjualan (6 Bulan Terakhir)" 
          type="area" 
          :labels="['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']"
          :data-values="[48, 62, 78, 65, 89, monthlyRevenueSales]"
        />

        <ChartWidget 
          title="Volume Arus Stok Masuk vs Stok Keluar" 
          type="bar" 
          :bar-labels="['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']"
          :bar-data="stockFlowData"
        />
      </div>

      <!-- Right side: Best Sellers & Recent Activity -->
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <!-- Best Sellers -->
        <div class="section-card">
          <div class="section-header">
            <h3 class="section-title">Bahan Terlaris</h3>
            <span class="badge emerald">Bulan Ini</span>
          </div>
          
          <div class="detail-list" style="margin-top: 8px;">
            <div 
              v-for="prod in bestSellers" 
              :key="prod.id" 
              style="display: flex; flex-direction: column; gap: 6px; padding-bottom: 12px; border-bottom: 1px solid var(--border-color);"
            >
              <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
                <span style="font-weight: 600;">{{ prod.name }}</span>
                <span style="color: var(--text-secondary); font-weight: 700;">{{ prod.sold }} {{ prod.unit }}</span>
              </div>
              <div style="width: 100%; height: 6px; background-color: #f1f5f9; border-radius: 99px; overflow: hidden;">
                <div 
                  style="height: 100%; background: linear-gradient(90deg, var(--primary), var(--secondary)); border-radius: 99px;"
                  :style="{ width: `${prod.percentage}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activities Log -->
        <div class="section-card" style="flex: 1;">
          <div class="section-header">
            <h3 class="section-title">Aktivitas Transaksi</h3>
            <NuxtLink to="/laporan" style="font-size: 0.75rem; color: var(--secondary); font-weight: 600; hover: underline;">
              Lihat Semua
            </NuxtLink>
          </div>

          <div style="display: flex; flex-direction: column; gap: 16px; margin-top: 8px;">
            <div 
              v-for="tx in recentTransactions" 
              :key="tx.id" 
              style="display: flex; gap: 12px; font-size: 0.8rem; align-items: flex-start;"
            >
              <!-- Icon Indicator -->
              <div 
                style="width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; shrink: 0;"
                :style="{
                  backgroundColor: tx.type === 'masuk' ? 'var(--primary-light)' : 'var(--secondary-light)',
                  color: tx.type === 'masuk' ? 'var(--primary)' : 'var(--secondary)'
                }"
              >
                <SvgIcon :name="tx.type === 'masuk' ? 'stock-in' : 'stock-out'" :width="14" :height="14" />
              </div>
              <!-- Content -->
              <div style="display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0;">
                <span style="font-weight: 600; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
                  {{ tx.type === 'masuk' ? 'Bahan Masuk' : 'Bahan Keluar' }}: {{ tx.productName }}
                </span>
                <span style="color: var(--text-secondary); font-size: 0.75rem;">
                  {{ tx.type === 'masuk' ? `Dari ${tx.entityName}` : `Pelanggan: ${tx.entityName}` }} ({{ tx.quantity }} {{ getProductUnit(tx.productId) }})
                </span>
                <span style="color: var(--text-muted); font-size: 0.7rem;">
                  {{ formatTimeAgo(tx.date) }}
                </span>
              </div>
            </div>
            
            <div 
              v-if="recentTransactions.length === 0" 
              style="text-align: center; padding: 24px 0; color: var(--text-muted); font-size: 0.85rem;"
            >
              Belum ada aktivitas pencatatan transaksi.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStore } from '~/composables/useStore'

const { state, getInventoryValue, getLowStockProducts } = useStore()

const inventoryValue = computed(() => getInventoryValue())
const lowStockCount = computed(() => getLowStockProducts().length)

// Format Rupiah
const formatRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

// Get product unit helper
const getProductUnit = (productId: string) => {
  const p = state.products.find(x => x.id === productId)
  return p ? p.unit : 'Unit'
}

// Calculate June revenue in millions for display (e.g. 108M or dynamic)
const monthlyRevenueSales = computed(() => {
  // Let's calculate total sales value in the current month (or general total)
  const total = state.transactions
    .filter(t => t.type === 'keluar')
    .reduce((acc, t) => acc + (t.quantity * t.price), 0)
  
  // Base static chart value (100 million) + dynamic sales in millions
  const dynamicSalesMillions = Math.round(total / 1000000)
  return 100 + dynamicSalesMillions
})

// Top Selling Products Calculation (Mock percentage based on transactions)
const bestSellers = computed(() => {
  // Count outgoing quantities per product
  const counts: Record<string, number> = {}
  state.transactions
    .filter(t => t.type === 'keluar')
    .forEach(t => {
      counts[t.productName] = (counts[t.productName] || 0) + t.quantity
    })
  
  // Sort products
  const list = Object.entries(counts).map(([name, qty]) => {
    // Find unit
    const prod = state.products.find(p => p.name === name)
    const unit = prod ? prod.unit : 'Unit'
    return { name, sold: qty, unit }
  })
  
  list.sort((a, b) => b.sold - a.sold)
  
  // Fallbacks if no sales yet
  if (list.length === 0) {
    return [
      { name: 'Kulit Sapi Asli (Pull Up)', sold: 45, unit: 'Feet', percentage: 85 },
      { name: 'Lem Prima D-3 (Super Strong)', sold: 30, unit: 'Kaleng', percentage: 60 },
      { name: 'Kulit Suede Sintetis', sold: 25, unit: 'Meter', percentage: 45 },
      { name: 'Sol Karet TPR (Model Sneakers)', sold: 15, unit: 'Pasang', percentage: 30 }
    ]
  }

  // Get max sold
  const max = Math.max(...list.map(x => x.sold), 1)
  return list.slice(0, 4).map(x => ({
    ...x,
    percentage: Math.min(Math.round((x.sold / max) * 100), 100)
  }))
})

// Stock Flow Volume Data (Incoming vs Outgoing) over the week
const stockFlowData = computed(() => {
  // Mock data representing stock flow
  // We can calculate daily transactions
  // Mon, Tue, Wed, Thu, Fri, Sat
  const flow = [
    { masuk: 120, keluar: 80 },
    { masuk: 45, keluar: 95 },
    { masuk: 160, keluar: 120 },
    { masuk: 80, keluar: 65 },
    { masuk: 110, keluar: 90 },
    { masuk: 190, keluar: 140 }
  ]
  
  // Add some real transaction weights
  state.transactions.forEach(t => {
    const day = new Date(t.date).getDay() // 0=Sun, 1=Mon, etc.
    const flowIdx = day === 0 ? 5 : day - 1 // put Sun on Sat for display, or simple mapping
    if (flowIdx >= 0 && flowIdx < 6) {
      if (t.type === 'masuk') {
        flow[flowIdx].masuk += t.quantity
      } else {
        flow[flowIdx].keluar += t.quantity
      }
    }
  })

  return flow
})

// Recent 5 transactions
const recentTransactions = computed(() => {
  return state.transactions.slice(0, 5)
})

// Simple time ago formatter
const formatTimeAgo = (dateStr: string) => {
  const now = new Date()
  const date = new Date(dateStr)
  const diffMs = now.getTime() - date.getTime()
  
  const diffMin = Math.floor(diffMs / 60000)
  const diffHrs = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMin < 1) return 'Baru saja'
  if (diffMin < 60) return `${diffMin} menit yang lalu`
  if (diffHrs < 24) return `${diffHrs} jam yang lalu`
  if (diffDays === 1) return 'Kemarin'
  
  return date.toLocaleDateString('id-ID', {
    month: 'short',
    day: 'numeric'
  })
}
</script>

<style scoped>
.chart-point-group:hover circle {
  r: 7 !important;
}
</style>
