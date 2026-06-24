<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Daftar Produk</h1>
        <span class="page-subtitle">Katalog bahan pembuatan sepatu, kelola detail item, harga, dan persediaan.</span>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openAddModal">
          <SvgIcon name="plus" />
          <span>Tambah Produk</span>
        </button>
      </div>
    </div>

    <!-- Table Card Container -->
    <div class="card-table-container">
      <!-- Search & Category Filters -->
      <div class="table-filter-bar">
        <div class="filter-search">
          <SvgIcon name="search" :width="16" :height="16" style="color: var(--text-muted)" />
          <input 
            type="text" 
            placeholder="Cari nama produk atau warna..." 
            v-model="searchQuery" 
          />
        </div>

        <div class="filter-groups">
          <button 
            v-for="cat in categories" 
            :key="cat"
            :class="['filter-btn', { active: selectedCategory === cat }]"
            @click="selectedCategory = cat"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Inventory Table -->
      <div style="overflow-x: auto;">
        <table class="erp-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Produk</th>
              <th>Kategori</th>
              <th>Spesifikasi</th>
              <th style="text-align: right;">Harga Beli</th>
              <th style="text-align: right;">Harga Jual</th>
              <th style="text-align: center;">Stok</th>
              <th style="text-align: center;">Status</th>
              <th style="text-align: center;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="prod in filteredProducts" :key="prod.id">
              <td style="font-weight: 700; color: var(--text-secondary);">{{ prod.id }}</td>
              <td>
                <div style="font-weight: 600; color: var(--text-primary);">{{ prod.name }}</div>
              </td>
              <td>
                <span class="badge gray">{{ prod.category }}</span>
              </td>
              <td>
                <div style="font-size: 0.75rem; color: var(--text-secondary);">
                  <div>Warna: <span style="font-weight: 600;">{{ prod.color || '-' }}</span></div>
                  <div>Satuan: <span style="font-weight: 600;">{{ prod.unit }}</span></div>
                </div>
              </td>
              <td style="text-align: right; font-weight: 600;">{{ formatRupiah(prod.buyPrice) }}</td>
              <td style="text-align: right; font-weight: 600; color: var(--secondary);">{{ formatRupiah(prod.sellPrice) }}</td>
              <td style="text-align: center; font-weight: 700;">{{ prod.stock }} <span style="font-size: 0.7rem; font-weight: 500; color: var(--text-muted)">{{ prod.unit }}</span></td>
              <td style="text-align: center;">
                <span v-if="prod.stock === 0" class="badge danger">Habis</span>
                <span v-else-if="prod.stock <= prod.minStock" class="badge warning">Kritis</span>
                <span v-else class="badge success">Aman</span>
              </td>
              <td style="text-align: center;">
                <div style="display: flex; gap: 8px; justify-content: center;">
                  <button class="btn-icon" title="Edit Produk" @click="openEditModal(prod)">
                    <SvgIcon name="edit" :width="14" :height="14" />
                  </button>
                  <button class="btn-icon danger" title="Hapus Produk" @click="handleDelete(prod)">
                    <SvgIcon name="trash" :width="14" :height="14" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredProducts.length === 0">
              <td colspan="9" style="text-align: center; padding: 40px; color: var(--text-muted);">
                Tidak ada produk ditemukan dengan pencarian ini.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Product Form Modal (Add / Edit) -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">{{ isEditMode ? 'Edit Informasi Produk' : 'Tambah Produk Baru' }}</h3>
          <button class="header-btn" @click="closeModal">
            <SvgIcon name="close" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-group form-group.full-width" style="grid-column: span 2;">
                <label class="form-label">Nama Produk *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.name" 
                  placeholder="Contoh: Kulit Sapi Napa" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Kategori *</label>
                <select class="form-control" v-model="form.category" required>
                  <option value="Kulit">Kulit</option>
                  <option value="Sol">Sol</option>
                  <option value="Lem & Kimia">Lem & Kimia</option>
                  <option value="Benang">Benang</option>
                  <option value="Aksesoris">Aksesoris</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Satuan *</label>
                <select class="form-control" v-model="form.unit" required>
                  <option value="Feet">Feet (Kulit)</option>
                  <option value="Meter">Meter</option>
                  <option value="Pasang">Pasang (Sol)</option>
                  <option value="Kaleng">Kaleng</option>
                  <option value="Roll">Roll</option>
                  <option value="Box">Box</option>
                  <option value="Pcs">Pcs</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Pilihan Warna / Spesifikasi</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.color" 
                  placeholder="Contoh: Hitam Matte / Silver" 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Batas Stok Kritis (Min) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="form.minStock" 
                  min="0" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Harga Beli Awal (Rp) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="form.buyPrice" 
                  min="0" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Harga Jual Saat Ini (Rp) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="form.sellPrice" 
                  min="0" 
                  required 
                />
              </div>

              <!-- Only show initial stock on Add Product. In edit, stock is modified by Stock transactions only! -->
              <div class="form-group" v-if="!isEditMode">
                <label class="form-label">Jumlah Stok Awal *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="form.stock" 
                  min="0" 
                  required 
                />
              </div>
            </div>
            
            <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 10px;">
              * Kolom wajib diisi. Data harga beli dan harga jual akan tercatat di histori perubahan harga.
            </p>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">
              <SvgIcon name="check" />
              <span>{{ isEditMode ? 'Simpan Perubahan' : 'Simpan Produk' }}</span>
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

const { state, addProduct, updateProduct, deleteProduct } = useStore()

const searchQuery = ref('')
const selectedCategory = ref('Semua')

const categories = ['Semua', 'Kulit', 'Sol', 'Lem & Kimia', 'Benang', 'Aksesoris']

// Form state
const showModal = ref(false)
const isEditMode = ref(false)
const editProductId = ref('')

const defaultForm = {
  name: '',
  category: 'Kulit',
  color: '',
  unit: 'Feet',
  buyPrice: 0,
  sellPrice: 0,
  stock: 0,
  minStock: 20
}

const form = ref({ ...defaultForm })

// Filters list of products
const filteredProducts = computed(() => {
  return state.products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                        p.color.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                        p.id.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchCategory = selectedCategory.value === 'Semua' || p.category === selectedCategory.value
    
    return matchSearch && matchCategory
  })
})

const formatRupiah = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

// Alert Toast trigger
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Modal Handlers
const openAddModal = () => {
  isEditMode.value = false
  form.value = { ...defaultForm }
  showModal.value = true
}

const openEditModal = (product: Product) => {
  isEditMode.value = true
  editProductId.value = product.id
  form.value = {
    name: product.name,
    category: product.category,
    color: product.color,
    unit: product.unit,
    buyPrice: product.buyPrice,
    sellPrice: product.sellPrice,
    stock: product.stock,
    minStock: product.minStock
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const handleSubmit = () => {
  if (isEditMode.value) {
    const updated: Product = {
      id: editProductId.value,
      name: form.value.name,
      category: form.value.category,
      color: form.value.color,
      unit: form.value.unit,
      buyPrice: form.value.buyPrice,
      sellPrice: form.value.sellPrice,
      stock: form.value.stock,
      minStock: form.value.minStock
    }
    updateProduct(updated)
    triggerAlert('Produk Diperbarui', `Informasi bahan "${updated.name}" berhasil diubah.`, 'success')
  } else {
    const created = addProduct({
      name: form.value.name,
      category: form.value.category,
      color: form.value.color,
      unit: form.value.unit,
      buyPrice: form.value.buyPrice,
      sellPrice: form.value.sellPrice,
      stock: form.value.stock,
      minStock: form.value.minStock
    })
    triggerAlert('Produk Baru', `Bahan "${created.name}" berhasil ditambahkan ke inventori.`, 'success')
  }
  closeModal()
}

const handleDelete = (product: Product) => {
  if (confirm(`Apakah Anda yakin ingin menghapus produk "${product.name}"?\nData transaksi lama yang berkaitan tetap akan tersimpan.`)) {
    deleteProduct(product.id)
    triggerAlert('Produk Dihapus', `Bahan "${product.name}" telah dihapus dari sistem.`, 'danger')
  }
}
</script>
