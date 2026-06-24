<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Stok Masuk / Pembelian Bahan</h1>
        <span class="page-subtitle">Pencatatan material sepatu yang dipasok oleh supplier untuk menambah persediaan gudang.</span>
      </div>
    </div>

    <!-- Layout Grid split -->
    <div class="dashboard-grid" style="grid-template-columns: 1.7fr 1.3fr;">
      <!-- Left side: History Logs -->
      <div class="card-table-container">
        <div class="table-filter-bar">
          <h3 class="section-title">Riwayat Transaksi Masuk</h3>
          <!-- Quick search in logs -->
          <div class="filter-search" style="width: 220px;">
            <SvgIcon name="search" :width="14" :height="14" style="color: var(--text-muted)" />
            <input type="text" placeholder="Cari bahan / supplier..." v-model="searchQuery" />
          </div>
        </div>

        <div style="overflow-x: auto;">
          <table class="erp-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Produk</th>
                <th>Supplier</th>
                <th style="text-align: center;">Jumlah</th>
                <th style="text-align: right;">Harga Beli</th>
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
                <td style="text-align: center; font-weight: 700; color: var(--primary);">
                  +{{ tx.quantity }}
                  <span style="font-size: 0.7rem; font-weight: 500; color: var(--text-muted)">{{ getProductUnit(tx.productId) }}</span>
                </td>
                <td style="text-align: right;">{{ formatRupiah(tx.price) }}</td>
                <td style="text-align: right; font-weight: 700;">{{ formatRupiah(tx.price * tx.quantity) }}</td>
                <td style="font-size: 0.75rem; color: var(--text-secondary); max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" :title="tx.note">
                  {{ tx.note || '-' }}
                </td>
              </tr>

              <tr v-if="filteredTransactions.length === 0">
                <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-muted);">
                  Belum ada catatan barang masuk ditemukan.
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
              <div style="width: 28px; height: 28px; background-color: var(--primary-light); color: var(--primary); border-radius: 6px; display: flex; align-items: center; justify-content: center;">
                <SvgIcon name="stock-in" :width="16" :height="16" />
              </div>
              Pencatatan Bahan Masuk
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
                    {{ p.name }} (Stok: {{ p.stock }} {{ p.unit }})
                  </option>
                </select>
              </div>

              <!-- Select Supplier -->
              <div class="form-group">
                <label class="form-label">Supplier Pengirim *</label>
                <select class="form-control" v-model="form.supplierName" required>
                  <option value="" disabled>-- Pilih Supplier --</option>
                  <option v-for="s in state.suppliers" :key="s.id" :value="s.name">
                    {{ s.name }} (PIC: {{ s.pic }})
                  </option>
                </select>
              </div>

              <!-- Form grid for Qty & Buy Price -->
              <div class="form-grid" style="margin-bottom: 0;">
                <div class="form-group">
                  <label class="form-label">Jumlah Masuk *</label>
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
                </div>

                <div class="form-group">
                  <label class="form-label">Harga Beli Satuan (Rp) *</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    v-model.number="form.buyPrice" 
                    min="0" 
                    required 
                  />
                </div>
              </div>

              <!-- Calculated Total Preview -->
              <div 
                v-if="form.quantity > 0 && form.buyPrice > 0"
                style="background-color: var(--primary-light); padding: 12px; border-radius: var(--radius-md); display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem;"
              >
                <span style="color: var(--primary-dark); font-weight: 600;">Estimasi Total Pembelian:</span>
                <span style="color: var(--primary-dark); font-weight: 800; font-size: 1rem;">
                  {{ formatRupiah(form.quantity * form.buyPrice) }}
                </span>
              </div>

              <!-- Notes -->
              <div class="form-group">
                <label class="form-label">Catatan Transaksi</label>
                <textarea 
                  class="form-control" 
                  rows="3" 
                  v-model="form.note" 
                  placeholder="Contoh: Pengiriman batch B1, bahan kulit Grade A..."
                ></textarea>
              </div>
            </div>

            <button 
              type="submit" 
              class="btn btn-primary" 
              style="width: 100%; margin-top: 20px; padding: 12px;"
              :disabled="!isFormValid"
            >
              <SvgIcon name="check" />
              <span>Simpan & Tambahkan Stok</span>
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

const { state, addStockIn } = useStore()

const searchQuery = ref('')

const form = ref({
  productId: '',
  supplierName: '',
  quantity: 0,
  buyPrice: 0,
  note: ''
})

// Check if form is valid
const isFormValid = computed(() => {
  return form.value.productId !== '' && 
         form.value.supplierName !== '' && 
         form.value.quantity > 0 && 
         form.value.buyPrice > 0
})

// Trigger Alert Toasts
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Prefill form fields when product is selected
const handleProductChange = () => {
  const p = state.products.find(x => x.id === form.value.productId)
  if (p) {
    form.value.buyPrice = p.buyPrice
    form.value.quantity = 10 // default initial guess
  }
}

// Selected product unit label helper
const selectedProductUnit = computed(() => {
  const p = state.products.find(x => x.id === form.value.productId)
  return p ? p.unit : ''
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

// Filtered incoming transaction logs
const filteredTransactions = computed(() => {
  return state.transactions
    .filter(t => t.type === 'masuk')
    .filter(t => {
      const matchSearch = t.productName.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                          t.entityName.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                          t.id.toLowerCase().includes(searchQuery.value.toLowerCase())
      return matchSearch
    })
})

const handleSubmit = () => {
  const tx = addStockIn({
    productId: form.value.productId,
    quantity: form.value.quantity,
    supplierName: form.value.supplierName,
    buyPrice: form.value.buyPrice,
    note: form.value.note
  })

  if (tx) {
    triggerAlert('Stok Masuk Tercatat', `Berhasil menambahkan ${form.value.quantity} ${selectedProductUnit.value} ke produk "${tx.productName}".`, 'success')
    // Reset form
    form.value = {
      productId: '',
      supplierName: '',
      quantity: 0,
      buyPrice: 0,
      note: ''
    }
  }
}
</script>
