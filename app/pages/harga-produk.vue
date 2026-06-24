<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Manajemen & Analisis Harga Produk</h1>
        <span class="page-subtitle">Pantau margin keuntungan produk, audit riwayat kenaikan harga, dan sesuaikan harga beli/jual secara real-time.</span>
      </div>
    </div>

    <!-- Pricing Summary Stats -->
    <div class="stats-grid">
      <StatCard 
        title="Rata-rata Margin Toko" 
        :value="`${averageMarginPercent.toFixed(1)}%`" 
        icon="trending-up" 
        color-class="success"
      />
      <StatCard 
        title="Margin Terendah" 
        :value="lowestMarginText" 
        icon="trending-down" 
        color-class="danger"
      />
      <StatCard 
        title="Peringatan Margin Rendah" 
        :value="lowMarginAlertsCount" 
        icon="alert" 
        :color-class="lowMarginAlertsCount > 0 ? 'warning' : 'success'"
      />
      <StatCard 
        title="Frekuensi Update Harga" 
        :value="`${state.priceHistory.length} kali`" 
        icon="settings" 
        color-class="secondary"
      />
    </div>

    <!-- Main Auditor Grid -->
    <div class="dashboard-grid" style="grid-template-columns: 2fr 1fr;">
      
      <!-- Left: Prices & Margins Table -->
      <div class="card-table-container">
        <div class="table-filter-bar">
          <h3 class="section-title">Audit Margin Keuntungan</h3>
        </div>

        <div style="overflow-x: auto;">
          <table class="erp-table">
            <thead>
              <tr>
                <th>Produk</th>
                <th style="text-align: right;">Harga Beli Terakhir</th>
                <th style="text-align: right;">Harga Jual Saat Ini</th>
                <th style="text-align: right;">Margin (Rp)</th>
                <th style="text-align: center;">Markup (%)</th>
                <th style="text-align: center;">Kesehatan Margin</th>
                <th style="text-align: center;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in productMargins" :key="p.id">
                <td>
                  <div style="font-weight: 700; color: var(--text-primary);">{{ p.name }}</div>
                  <span class="badge gray" style="font-size: 0.65rem;">{{ p.category }}</span>
                </td>
                <td style="text-align: right; font-weight: 600;">{{ formatRupiah(p.buyPrice) }}</td>
                <td style="text-align: right; font-weight: 600; color: var(--secondary);">{{ formatRupiah(p.sellPrice) }}</td>
                <td style="text-align: right; font-weight: 700;" :style="{ color: p.marginRp <= 0 ? 'var(--danger)' : 'var(--text-primary)' }">
                  {{ formatRupiah(p.marginRp) }}
                </td>
                <td style="text-align: center; font-weight: 800;">
                  <span :class="p.marginPercent >= 15 ? 'stat-trend-up' : 'stat-trend-down'">
                    {{ p.marginPercent.toFixed(1) }}%
                  </span>
                </td>
                <td style="text-align: center;">
                  <span v-if="p.marginPercent <= 0" class="badge danger">Rugi</span>
                  <span v-else-if="p.marginPercent < 15" class="badge warning">Rendah (&lt;15%)</span>
                  <span v-else class="badge success">Sehat</span>
                </td>
                <td style="text-align: center;">
                  <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.75rem;" @click="openPriceModal(p)">
                    Sesuaikan Harga
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Price History Audit Logs -->
      <div class="section-card" style="align-self: start;">
        <div class="section-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 16px;">
          <h3 class="section-title">Log Perubahan Harga</h3>
        </div>

        <div style="display: flex; flex-direction: column; gap: 14px; max-height: 420px; overflow-y: auto; padding-right: 4px;">
          <div 
            v-for="h in state.priceHistory.slice().reverse()" 
            :key="h.id"
            style="border-bottom: 1px solid var(--border-color); padding-bottom: 10px; font-size: 0.8rem;"
          >
            <div style="font-weight: 700; color: var(--text-primary);">{{ h.productName }}</div>
            <div style="color: var(--text-muted); font-size: 0.7rem; margin-top: 2px;">
              {{ formatDate(h.date) }}
            </div>
            <!-- Old vs New Prices details -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px; font-size: 0.75rem; background-color: var(--bg-app); padding: 6px; border-radius: 4px;">
              <div>
                <span style="color: var(--text-secondary);">Harga Beli:</span>
                <div style="font-weight: 600;">
                  {{ formatRupiah(h.oldBuyPrice) }} &rarr; 
                  <span style="color: var(--primary);">{{ formatRupiah(h.newBuyPrice) }}</span>
                </div>
              </div>
              <div>
                <span style="color: var(--text-secondary);">Harga Jual:</span>
                <div style="font-weight: 600;">
                  {{ formatRupiah(h.oldSellPrice) }} &rarr; 
                  <span style="color: var(--secondary);">{{ formatRupiah(h.newSellPrice) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="state.priceHistory.length === 0" style="text-align: center; padding: 24px; color: var(--text-muted);">
            Belum ada catatan perubahan harga.
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Price Modal Dialog -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Sesuaikan Harga Bahan</h3>
            <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">{{ activeProduct?.name }}</p>
          </div>
          <button class="header-btn" @click="closeModal">
            <SvgIcon name="close" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="modal-body">
            <div class="form-grid" style="gap: 16px;">
              <div class="form-group">
                <label class="form-label">Harga Beli Baru (Rp) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="form.buyPrice" 
                  min="0" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Harga Jual Baru (Rp) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="form.sellPrice" 
                  min="0" 
                  required 
                />
              </div>
            </div>

            <!-- Markup margin preview inside modal -->
            <div 
              v-if="form.buyPrice > 0 && form.sellPrice > 0"
              style="margin-top: 20px; padding: 12px; border-radius: var(--radius-md); font-size: 0.8rem; border: 1px solid var(--border-color);"
              :style="{
                backgroundColor: newMarginPercent >= 15 ? 'var(--primary-light)' : 'var(--danger-light)'
              }"
            >
              <div style="display: flex; justify-content: space-between; font-weight: 700; color: var(--text-primary);">
                <span>Margin Keuntungan Baru:</span>
                <span>{{ formatRupiah(form.sellPrice - form.buyPrice) }} ({{ newMarginPercent.toFixed(1) }}%)</span>
              </div>
              <p style="font-size: 0.7rem; color: var(--text-secondary); margin-top: 4px;">
                {{ newMarginPercent >= 15 ? 'Margin berada di zona aman (di atas target 15%).' : 'Perhatian: Margin berada di bawah target minimal 15%!' }}
              </p>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">
              <SvgIcon name="check" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore, type Product } from '~/composables/useStore'

const { state, updateProduct } = useStore()

const showModal = ref(false)
const activeProduct = ref<Product | null>(null)

const form = ref({
  buyPrice: 0,
  sellPrice: 0
})

// Calculate product margins
const productMargins = computed(() => {
  return state.products.map(p => {
    const marginRp = p.sellPrice - p.buyPrice
    const marginPercent = p.sellPrice > 0 ? (marginRp / p.sellPrice) * 100 : 0
    return {
      ...p,
      marginRp,
      marginPercent
    }
  })
})

// Stats calculations
const averageMarginPercent = computed(() => {
  if (productMargins.value.length === 0) return 0
  const sum = productMargins.value.reduce((acc, p) => acc + p.marginPercent, 0)
  return sum / productMargins.value.length
})

const lowestMarginText = computed(() => {
  if (productMargins.value.length === 0) return '-'
  const sorted = [...productMargins.value].sort((a, b) => a.marginPercent - b.marginPercent)
  const lowest = sorted[0]
  return `${lowest.marginPercent.toFixed(1)}% (${lowest.name.slice(0, 10)}...)`
})

const lowMarginAlertsCount = computed(() => {
  return productMargins.value.filter(p => p.marginPercent < 15).length
})

const newMarginPercent = computed(() => {
  if (form.value.sellPrice <= 0) return 0
  return ((form.value.sellPrice - form.value.buyPrice) / form.value.sellPrice) * 100
})

// Formatters
const formatRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('id-ID', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Toast Alert dispatcher
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Modal actions
const openPriceModal = (product: Product) => {
  activeProduct.value = product
  form.value = {
    buyPrice: product.buyPrice,
    sellPrice: product.sellPrice
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  activeProduct.value = null
}

const handleSubmit = () => {
  if (!activeProduct.value) return
  
  const updated: Product = {
    ...activeProduct.value,
    buyPrice: form.value.buyPrice,
    sellPrice: form.value.sellPrice
  }
  
  updateProduct(updated)
  triggerAlert('Harga Berhasil Diubah', `Penyesuaian harga bahan "${updated.name}" tersimpan & tercatat di log audit.`, 'success')
  closeModal()
}
</script>
