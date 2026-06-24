<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Pusat Peringatan & Notifikasi Stok</h1>
        <span class="page-subtitle">Daftar material sepatu yang telah menembus batas minimum persediaan (stok kritis) atau habis sama sekali.</span>
      </div>
    </div>

    <!-- Alert Summary card banner -->
    <div 
      :class="['section-card', criticalCount > 0 ? 'alert-danger-banner' : 'alert-success-banner']"
      style="padding: 20px; margin-bottom: 24px; border-radius: var(--radius-lg); flex-direction: row; align-items: center; gap: 16px;"
    >
      <div 
        style="width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;"
        :style="{
          backgroundColor: criticalCount > 0 ? 'var(--danger-light)' : 'var(--success-light)',
          color: criticalCount > 0 ? 'var(--danger)' : 'var(--success)'
        }"
      >
        <SvgIcon :name="criticalCount > 0 ? 'alert' : 'check'" :width="24" :height="24" />
      </div>
      <div>
        <h3 style="font-weight: 700; font-size: 1.1rem; color: var(--text-primary);">
          {{ criticalCount > 0 ? `Perhatian! Ada ${criticalCount} Item Bahan Sepatu yang Kritis` : 'Semua Persediaan Bahan Sepatu Aman' }}
        </h3>
        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 2px;">
          {{ criticalCount > 0 ? 'Segera lakukan restock ke supplier terkait agar proses produksi sepatu tidak terhambat.' : 'Stok semua material saat ini masih berada di atas batas minimum pengaman.' }}
        </p>
      </div>
    </div>

    <!-- Tables of Low Stock Items -->
    <div class="card-table-container">
      <div class="table-filter-bar">
        <h3 class="section-title">Item Stok Kritis / Habis</h3>
      </div>

      <div style="overflow-x: auto;">
        <table class="erp-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama Produk</th>
              <th>Kategori</th>
              <th>Batas Minimum (Threshold)</th>
              <th style="text-align: center;">Stok Saat Ini</th>
              <th style="text-align: center;">Status Peringatan</th>
              <th style="text-align: center;">Aksi Restock</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in lowStockProducts" :key="p.id">
              <td style="font-weight: 700; color: var(--text-secondary);">{{ p.id }}</td>
              <td style="font-weight: 600;">{{ p.name }}</td>
              <td><span class="badge gray">{{ p.category }}</span></td>
              <td style="font-weight: 600; color: var(--text-secondary);">
                {{ p.minStock }} {{ p.unit }}
              </td>
              <td style="text-align: center; font-weight: 800;">
                <span :style="{ color: p.stock === 0 ? 'var(--danger)' : 'var(--warning)' }">
                  {{ p.stock }} {{ p.unit }}
                </span>
              </td>
              <td style="text-align: center;">
                <span v-if="p.stock === 0" class="badge danger" style="padding: 6px 12px; font-weight: 700;">Habis Total</span>
                <span v-else class="badge warning" style="padding: 6px 12px; font-weight: 700;">Stok Menipis</span>
              </td>
              <td style="text-align: center;">
                <button 
                  class="btn btn-primary" 
                  style="padding: 6px 14px; font-size: 0.75rem;" 
                  @click="openRestockModal(p)"
                >
                  <SvgIcon name="plus" :width="12" :height="12" />
                  <span>Restock Instan</span>
                </button>
              </td>
            </tr>

            <tr v-if="lowStockProducts.length === 0">
              <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-muted); font-size: 0.85rem;">
                Hebat! Tidak ada bahan pembuatan sepatu yang kritis saat ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Restock Modal dialog form -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Restock Instan Bahan</h3>
            <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">{{ activeProduct?.name }}</p>
          </div>
          <button class="header-btn" @click="closeModal">
            <SvgIcon name="close" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="modal-body">
            <div class="form-grid full" style="gap: 16px;">
              <!-- Target product info static -->
              <div style="background-color: var(--bg-app); padding: 14px; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.8rem;">
                <div>Kategori: <span style="font-weight: 700;">{{ activeProduct?.category }}</span></div>
                <div>Stok Saat Ini: <span style="font-weight: 700; color: var(--danger);">{{ activeProduct?.stock }} {{ activeProduct?.unit }}</span></div>
                <div>Batas Pengaman: <span style="font-weight: 700;">{{ activeProduct?.minStock }} {{ activeProduct?.unit }}</span></div>
                <div>Satuan Pembelian: <span style="font-weight: 700;">{{ activeProduct?.unit }}</span></div>
              </div>

              <!-- Select Supplier -->
              <div class="form-group">
                <label class="form-label">Pilih Supplier Pengirim *</label>
                <select class="form-control" v-model="form.supplierName" required>
                  <option value="" disabled>-- Pilih Supplier --</option>
                  <option v-for="s in filteredSuppliers" :key="s.id" :value="s.name">
                    {{ s.name }} (PIC: {{ s.pic }})
                  </option>
                </select>
              </div>

              <!-- Quantity and Purchase price -->
              <div class="form-grid" style="margin-bottom: 0;">
                <div class="form-group">
                  <label class="form-label">Jumlah Restock *</label>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <input 
                      type="number" 
                      class="form-control" 
                      v-model.number="form.quantity" 
                      min="1" 
                      style="flex: 1;" 
                      required 
                    />
                    <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">
                      {{ activeProduct?.unit }}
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

              <!-- Value Preview -->
              <div 
                v-if="form.quantity > 0 && form.buyPrice > 0"
                style="background-color: var(--primary-light); padding: 12px; border-radius: var(--radius-md); display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem;"
              >
                <span style="color: var(--primary-dark); font-weight: 600;">Total Belanja Restock:</span>
                <span style="color: var(--primary-dark); font-weight: 800; font-size: 1rem;">
                  {{ formatRupiah(form.quantity * form.buyPrice) }}
                </span>
              </div>

              <!-- Notes -->
              <div class="form-group">
                <label class="form-label">Catatan</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.note" 
                  placeholder="Contoh: Restock darurat karena stok habis..." 
                />
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">
              <SvgIcon name="check" />
              <span>Simpan & Masukkan Stok</span>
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

const { state, getLowStockProducts, addStockIn } = useStore()

const showModal = ref(false)
const activeProduct = ref<Product | null>(null)

const form = ref({
  supplierName: '',
  quantity: 50, // default restock size
  buyPrice: 0,
  note: 'Pemesanan restock instan'
})

const lowStockProducts = computed(() => getLowStockProducts())
const criticalCount = computed(() => lowStockProducts.value.length)

// Match suitable suppliers (in real world, matches categories. Here lists all)
const filteredSuppliers = computed(() => state.suppliers)

const formatRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

// Toast Alert dispatcher
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Modal actions
const openRestockModal = (product: Product) => {
  activeProduct.value = product
  form.value = {
    supplierName: '',
    quantity: product.minStock * 2 || 50, // guess double minimum
    buyPrice: product.buyPrice,
    note: 'Restock bahan kritis'
  }
  
  // Pre-guess supplier if one exists
  if (state.suppliers.length > 0) {
    // If Lem & Kimia, pick Toko Lem Kimia. If Kulit, PT Sinar Kulit.
    if (product.category === 'Kulit') form.value.supplierName = 'PT Sinar Kulit Abadi'
    else if (product.category === 'Sol') form.value.supplierName = 'CV Karet Jaya Utama'
    else if (product.category === 'Lem & Kimia') form.value.supplierName = 'Toko Lem Kimia Sakti'
    else if (product.category === 'Benang') form.value.supplierName = 'Indo Thread & Textile'
    else form.value.supplierName = state.suppliers[0].name
  }
  
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  activeProduct.value = null
}

const handleSubmit = () => {
  if (!activeProduct.value) return

  const tx = addStockIn({
    productId: activeProduct.value.id,
    quantity: form.value.quantity,
    supplierName: form.value.supplierName,
    buyPrice: form.value.buyPrice,
    note: form.value.note
  })

  if (tx) {
    triggerAlert('Bahan Berhasil Direstock', `Berhasil memasukkan ${form.value.quantity} ${activeProduct.value.unit} untuk "${activeProduct.value.name}".`, 'success')
    closeModal()
  }
}
</script>

<style scoped>
.alert-danger-banner {
  background: linear-gradient(135deg, #fee2e2, #fecaca) !important;
  border: 1px solid #fca5a5 !important;
}

.alert-success-banner {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0) !important;
  border: 1px solid #6ee7b7 !important;
}
</style>
