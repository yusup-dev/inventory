<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Stok Keluar / Penjualan Bahan</h1>
        <span class="page-subtitle">Pencatatan pengeluaran material sepatu untuk penjualan pelanggan atau kebutuhan produksi internal.</span>
      </div>
    </div>

    <!-- Layout Grid split -->
    <div class="dashboard-grid" style="grid-template-columns: 1.7fr 1.3fr;">
      <!-- Left side: History Logs -->
      <div class="card-table-container">
        <div class="table-filter-bar">
          <h3 class="section-title">Riwayat Transaksi Keluar</h3>
          <!-- Quick search in logs -->
          <div class="filter-search" style="width: 220px;">
            <SvgIcon name="search" :width="14" :height="14" style="color: var(--text-muted)" />
            <input type="text" placeholder="Cari bahan / pelanggan..." v-model="searchQuery" />
          </div>
        </div>

        <div style="overflow-x: auto;">
          <table class="erp-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Produk</th>
                <th>Pelanggan</th>
                <th style="text-align: center;">Jumlah</th>
                <th style="text-align: right;">Harga Jual</th>
                <th style="text-align: right;">Total</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tx in filteredTransactions" :key="tx.id">
                <td style="font-size: 0.75rem; white-space: nowrap;">
                  <div style="font-weight: 600;">{{ formatDate(tx.date) }}</div>
                  <div style="color: var(--text-muted);">{{ formatTime(tx.date) }}</div>
                </td>
                <td>
                  <div style="font-weight: 600;">{{ tx.productName }}</div>
                  <span class="badge gray" style="font-size: 0.65rem; padding: 2px 6px;">{{ getProductCategory(tx.productId) }}</span>
                </td>
                <td style="font-weight: 500;">{{ tx.entityName }}</td>
                <td style="text-align: center; font-weight: 700; color: var(--secondary);">
                  -{{ tx.quantity }}
                  <span style="font-size: 0.7rem; font-weight: 500; color: var(--text-muted)">{{ getProductUnit(tx.productId) }}</span>
                </td>
                <td style="text-align: right;">{{ formatRupiah(tx.price) }}</td>
                <td style="text-align: right; font-weight: 700; color: var(--text-primary);">{{ formatRupiah(tx.price * tx.quantity) }}</td>
                <td style="font-size: 0.75rem; color: var(--text-secondary); max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" :title="tx.note">
                  {{ tx.note || '-' }}
                </td>
              </tr>

              <tr v-if="filteredTransactions.length === 0">
                <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-muted);">
                  Belum ada catatan barang keluar ditemukan.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right side: Sticky Quick Form -->
      <div style="position: sticky; top: 94px; align-self: start;">
        <div class="section-card">
          <div class="section-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 16px;">
            <h3 class="section-title" style="display: flex; align-items: center; gap: 8px;">
              <div style="width: 28px; height: 28px; background-color: var(--secondary-light); color: var(--secondary); border-radius: 6px; display: flex; align-items: center; justify-content: center;">
                <SvgIcon name="stock-out" :width="16" :height="16" />
              </div>
              Pencatatan Penjualan / Stok Keluar
            </h3>
          </div>

          <form @submit.prevent="handleSubmit">
            <div class="form-grid full" style="gap: 16px;">
              <!-- Select Product -->
              <div class="form-group">
                <label class="form-label">Nama Produk / Material *</label>
                <select class="form-control" v-model="form.productId" @change="handleProductChange" required>
                  <option value="" disabled>-- Pilih Bahan Sepatu --</option>
                  <option v-for="p in state.products" :key="p.id" :value="p.id">
                    {{ p.name }} (Tersedia: {{ p.stock }} {{ p.unit }})
                  </option>
                </select>
              </div>

              <!-- Customer Name -->
              <div class="form-group">
                <label class="form-label">Nama Pelanggan / Invoice *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.customerName" 
                  placeholder="Contoh: Bengkel Sepatu Sukses / Internal Produksi" 
                  required 
                />
              </div>

              <!-- Form grid for Qty & Sell Price -->
              <div class="form-grid" style="margin-bottom: 0;">
                <div class="form-group">
                  <label class="form-label">Jumlah Keluar *</label>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <input 
                      type="number" 
                      class="form-control" 
                      v-model.number="form.quantity" 
                      min="1" 
                      style="flex: 1;" 
                      required 
                    />
                    <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); min-width: 40px;">
                      {{ selectedProductUnit }}
                    </span>
                  </div>
                  <!-- Stock warning text -->
                  <span v-if="stockWarning" style="color: var(--danger); font-size: 0.7rem; font-weight: 600; margin-top: 4px;">
                    {{ stockWarning }}
                  </span>
                </div>

                <div class="form-group">
                  <label class="form-label">Harga Jual Satuan (Rp) *</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="form.sellPrice" 
                    min="0" 
                    required 
                  />
                </div>
              </div>

              <!-- Calculated Total & Margin Preview -->
              <div v-if="form.quantity > 0 && form.productId" style="display: flex; flex-direction: column; gap: 8px;">
                <div 
                  v-if="form.sellPrice > 0"
                  style="background-color: var(--secondary-light); padding: 12px; border-radius: var(--radius-md); display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem;"
                >
                  <span style="color: var(--secondary-hover); font-weight: 600;">Total Tagihan Penjualan:</span>
                  <span style="color: var(--secondary-hover); font-weight: 800; font-size: 1rem;">
                    {{ formatRupiah(form.quantity * form.sellPrice) }}
                  </span>
                </div>
                
                <!-- Margin computation visualizer -->
                <div 
                  v-if="estimatedProfitMargin !== null"
                  style="padding: 6px 12px; font-size: 0.75rem; display: flex; justify-content: space-between;"
                >
                  <span style="color: var(--text-secondary);">Estimasi Profit Margin:</span>
                  <span :class="estimatedProfitMargin >= 15 ? 'stat-trend-up' : 'stat-trend-down'" style="font-weight: 700;">
                    +{{ formatRupiah(estimatedProfitMarginTotal) }} ({{ estimatedProfitMargin.toFixed(1) }}%)
                  </span>
                </div>
              </div>

              <!-- Notes -->
              <div class="form-group">
                <label class="form-label">Catatan Penjualan</label>
                <textarea 
                  class="form-control" 
                  rows="3" 
                  v-model="form.note" 
                  placeholder="Contoh: Pesanan mendesak, lunas COD..."
                ></textarea>
              </div>
            </div>

            <button 
              type="submit" 
              class="btn btn-secondary" 
              style="width: 100%; margin-top: 20px; padding: 12px; background-color: var(--bg-sidebar); color: white;"
              :disabled="!isFormValid"
            >
              <SvgIcon name="check" />
              <span>Simpan & Kurangi Stok</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from '~/composables/useStore'

const { state, addStockOut } = useStore()

const searchQuery = ref('')

const form = ref({
  productId: '',
  customerName: '',
  quantity: 0,
  sellPrice: 0,
  note: ''
})

// Current selected product object
const selectedProduct = computed(() => {
  return state.products.find(x => x.id === form.value.productId)
})

// Stock safety guard warning
const stockWarning = computed(() => {
  if (!form.value.productId || form.value.quantity <= 0) return null
  const p = selectedProduct.value
  if (!p) return null
  if (p.stock < form.value.quantity) {
    return `Stok tidak cukup! Hanya tersedia ${p.stock} ${p.unit}.`
  }
  return null
})

// Check if form is valid and safe to submit
const isFormValid = computed(() => {
  return form.value.productId !== '' && 
         form.value.customerName.trim() !== '' && 
         form.value.quantity > 0 && 
         form.value.sellPrice > 0 && 
         !stockWarning.value
})

// Trigger Alert Toasts
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Prefill forms on product choice
const handleProductChange = () => {
  const p = selectedProduct.value
  if (p) {
    form.value.sellPrice = p.sellPrice
    form.value.quantity = 1 // default safely
  }
}

// Selected product unit label helper
const selectedProductUnit = computed(() => {
  const p = selectedProduct.value
  return p ? p.unit : ''
})

// Estimated Profit Margins percentages
const estimatedProfitMargin = computed(() => {
  const p = selectedProduct.value
  if (!p || form.value.sellPrice <= 0) return null
  const marginPerUnit = form.value.sellPrice - p.buyPrice
  return (marginPerUnit / form.value.sellPrice) * 100
})

const estimatedProfitMarginTotal = computed(() => {
  const p = selectedProduct.value
  if (!p) return 0
  const marginPerUnit = form.value.sellPrice - p.buyPrice
  return marginPerUnit * form.value.quantity
})

// Get details from product id
const getProductCategory = (id: string) => {
  const p = state.products.find(x => x.id === id)
  return p ? p.category : '-'
}

const getProductUnit = (id: string) => {
  const p = state.products.find(x => x.id === id)
  return p ? p.unit : 'Unit'
}

// Formatters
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

// Filtered outgoing logs
const filteredTransactions = computed(() => {
  return state.transactions
    .filter(t => t.type === 'keluar')
    .filter(t => {
      const matchSearch = t.productName.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                          t.entityName.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                          t.id.toLowerCase().includes(searchQuery.value.toLowerCase())
      return matchSearch
    })
})

const handleSubmit = () => {
  try {
    const tx = addStockOut({
      productId: form.value.productId,
      quantity: form.value.quantity,
      customerName: form.value.customerName,
      sellPrice: form.value.sellPrice,
      note: form.value.note
    })

    if (tx) {
      triggerAlert('Transaksi Keluar Berhasil', `Stok berkurang ${form.value.quantity} ${selectedProductUnit.value} untuk penjualan kepada "${tx.entityName}".`, 'success')
      // Reset form
      form.value = {
        productId: '',
        customerName: '',
        quantity: 0,
        sellPrice: 0,
        note: ''
      }
    }
  } catch (error: any) {
    triggerAlert('Gagal Menyimpan', error.message, 'danger')
  }
}
</script>
