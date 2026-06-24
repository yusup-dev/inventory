<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Laporan Operasional & Keuangan</h1>
        <span class="page-subtitle">Analisis menyeluruh untuk omset penjualan, biaya belanja bahan, profit margin, dan laporan aset.</span>
      </div>
      <div class="page-actions">
        <!-- Print / Save PDF -->
        <button class="btn btn-secondary" @click="exportPDF">
          <SvgIcon name="print" />
          <span>Cetak PDF / Laporan</span>
        </button>
        <!-- Excel Download -->
        <button class="btn btn-primary" @click="exportExcel">
          <SvgIcon name="download" />
          <span>Unduh Excel (.xls)</span>
        </button>
      </div>
    </div>

    <!-- Financial Performance Cards -->
    <div class="stats-grid">
      <StatCard 
        title="Total Penjualan (Revenue)" 
        :value="formatRupiah(totalSales)" 
        icon="trending-up" 
        color-class="success"
      />
      <StatCard 
        title="Belanja Stok (COGS)" 
        :value="formatRupiah(totalPurchases)" 
        icon="stock-in" 
        color-class="warning"
      />
      <StatCard 
        title="Estimasi Laba Kotor" 
        :value="formatRupiah(grossProfit)" 
        icon="dollar" 
        :color-class="grossProfit >= 0 ? 'primary' : 'danger'"
      />
      <StatCard 
        title="Nilai Aset Gudang" 
        :value="formatRupiah(inventoryValue)" 
        icon="product" 
        color-class="secondary"
      />
    </div>

    <!-- Tabs for Report Types -->
    <div class="section-card" style="margin-bottom: 24px;">
      <div class="section-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 20px;">
        <div class="filter-groups">
          <button 
            v-for="tab in tabs" 
            :key="tab.id"
            :class="['filter-btn', { active: activeTab === tab.id }]"
            @click="activeTab = tab.id"
          >
            {{ tab.name }}
          </button>
        </div>
        <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 500;">
          Periode: <span style="font-weight: 700; color: var(--text-secondary);">Semua Waktu</span>
        </span>
      </div>

      <!-- Tab 1: Penjualan Bulanan -->
      <div v-if="activeTab === 'penjualan'">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
          <!-- Custom SVG Sales Area Chart -->
          <ChartWidget 
            title="Kurva Tren Omset Penjualan" 
            type="area" 
            :labels="['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']"
            :data-values="[48, 62, 78, 65, 89, monthlySalesMillions]"
          />

          <!-- Monthly breakdown table -->
          <div class="card-table-container" style="box-shadow: none;">
            <table class="erp-table" id="report-sales-table">
              <thead>
                <tr>
                  <th>Bulan</th>
                  <th style="text-align: right;">Penjualan</th>
                  <th style="text-align: right;">Belanja Bahan</th>
                  <th style="text-align: right;">Net Profit</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in monthlyBreakdown" :key="row.month">
                  <td style="font-weight: 700;">{{ row.month }}</td>
                  <td style="text-align: right;">{{ formatRupiah(row.sales) }}</td>
                  <td style="text-align: right;">{{ formatRupiah(row.purchases) }}</td>
                  <td style="text-align: right; font-weight: 700; color: var(--primary);">
                    {{ formatRupiah(row.sales - row.purchases) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Tab 2: Arus Barang -->
      <div v-else-if="activeTab === 'arus-barang'">
        <div class="card-table-container" style="box-shadow: none;">
          <table class="erp-table" id="report-flow-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Tanggal & Waktu</th>
                <th>Tipe</th>
                <th>Nama Produk</th>
                <th>Entitas</th>
                <th style="text-align: center;">Jumlah</th>
                <th style="text-align: right;">Harga Satuan</th>
                <th style="text-align: right;">Total Nilai</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(tx, idx) in state.transactions" :key="tx.id">
                <td>{{ idx + 1 }}</td>
                <td style="font-size: 0.75rem;">{{ formatDate(tx.date) }} {{ formatTime(tx.date) }}</td>
                <td>
                  <span :class="['badge', tx.type === 'masuk' ? 'emerald' : 'blue']">
                    {{ tx.type === 'masuk' ? 'Masuk (Beli)' : 'Keluar (Jual)' }}
                  </span>
                </td>
                <td style="font-weight: 600;">{{ tx.productName }}</td>
                <td>{{ tx.entityName }}</td>
                <td style="text-align: center; font-weight: 700;">
                  {{ tx.type === 'masuk' ? '+' : '-' }}{{ tx.quantity }}
                </td>
                <td style="text-align: right;">{{ formatRupiah(tx.price) }}</td>
                <td style="text-align: right; font-weight: 700;">{{ formatRupiah(tx.price * tx.quantity) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab 3: Produk Terlaris & Aset -->
      <div v-else-if="activeTab === 'terlaris'">
        <div class="card-table-container" style="box-shadow: none;">
          <table class="erp-table" id="report-items-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Bahan Pembuatan Sepatu</th>
                <th>Kategori</th>
                <th style="text-align: center;">Unit Terjual</th>
                <th style="text-align: right;">Harga Jual Rata-rata</th>
                <th style="text-align: right;">Total Nilai Penjualan</th>
                <th style="text-align: center;">Stok Gudang</th>
                <th style="text-align: right;">Total Nilai Aset</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in productPerformance" :key="p.id">
                <td style="font-weight: 700;">{{ p.id }}</td>
                <td style="font-weight: 600;">{{ p.name }}</td>
                <td><span class="badge gray">{{ p.category }}</span></td>
                <td style="text-align: center; font-weight: 700; color: var(--secondary);">{{ p.soldQty }} {{ p.unit }}</td>
                <td style="text-align: right;">{{ formatRupiah(p.sellPrice) }}</td>
                <td style="text-align: right; font-weight: 700;">{{ formatRupiah(p.revenue) }}</td>
                <td style="text-align: center;">{{ p.stock }} {{ p.unit }}</td>
                <td style="text-align: right; font-weight: 700; color: var(--primary);">{{ formatRupiah(p.stockValue) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from '~/composables/useStore'

const { state, getInventoryValue, getTotalSales, getTotalPurchases } = useStore()

const activeTab = ref('penjualan')
const tabs = [
  { id: 'penjualan', name: 'Ringkasan Laba Rugi' },
  { id: 'arus-barang', name: 'Jurnal Arus Stok' },
  { id: 'terlaris', name: 'Performansi Produk & Aset' }
]

// Computed Metrics
const totalSales = computed(() => getTotalSales())
const totalPurchases = computed(() => getTotalPurchases())
const grossProfit = computed(() => totalSales.value - totalPurchases.value)
const inventoryValue = computed(() => getInventoryValue())

const monthlySalesMillions = computed(() => {
  return 100 + Math.round(totalSales.value / 1000000)
})

// Format Rupiah helper
const formatRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Trigger Alert Toast
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Generate table details for monthly breakdowns
const monthlyBreakdown = computed(() => {
  // Let's divide transactions into static months + current live actions
  return [
    { month: 'Januari 2026', sales: 48000000, purchases: 35000000 },
    { month: 'Februari 2026', sales: 62000000, purchases: 45000000 },
    { month: 'Maret 2026', sales: 78000000, purchases: 52000000 },
    { month: 'April 2026', sales: 65000000, purchases: 48000000 },
    { month: 'Mei 2026', sales: 89000000, purchases: 60000000 },
    { month: 'Juni 2026 (Berjalan)', sales: 100000000 + totalSales.value, purchases: 72000000 + totalPurchases.value }
  ]
})

// Calculations for product ranking
const productPerformance = computed(() => {
  return state.products.map(p => {
    // calculate actual sales qty
    const soldQty = state.transactions
      .filter(t => t.type === 'keluar' && t.productId === p.id)
      .reduce((acc, t) => acc + t.quantity, 0)
    
    const revenue = soldQty * p.sellPrice
    const stockValue = p.stock * p.buyPrice
    
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      unit: p.unit,
      soldQty,
      sellPrice: p.sellPrice,
      revenue,
      stock: p.stock,
      stockValue
    }
  }).sort((a, b) => b.revenue - a.revenue)
})

// Trigger browser Print window for PDF export
const exportPDF = () => {
  triggerAlert('Ekspor PDF', 'Membuka lembar cetak dokumen...', 'info')
  setTimeout(() => {
    if (typeof window !== 'undefined') {
      window.print()
    }
  }, 500)
}

// Excel Export generator using pure HTML Table encoding
const exportExcel = () => {
  let tableId = 'report-sales-table'
  let reportName = 'Laba_Rugi_Toko_Langkah_Jaya'
  
  if (activeTab.value === 'arus-barang') {
    tableId = 'report-flow-table'
    reportName = 'Jurnal_Arus_Stok'
  } else if (activeTab.value === 'terlaris') {
    tableId = 'report-items-table'
    reportName = 'Aset_Produk_Terlaris'
  }

  const table = document.getElementById(tableId)
  if (!table) {
    triggerAlert('Ekspor Gagal', 'Data tabel tidak ditemukan.', 'danger')
    return
  }

  // Create XML elements representing Excel sheet
  const html = table.outerHTML
  const url = 'data:application/vnd.ms-excel,' + encodeURIComponent(html)
  
  // Trigger virtual click to download
  const link = document.createElement('a')
  link.download = `${reportName}_${new Date().toISOString().slice(0,10)}.xls`
  link.href = url
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  triggerAlert('Ekspor Berhasil', `File "${link.download}" berhasil diunduh.`, 'success')
}
</script>
