<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Daftar Supplier Mitra</h1>
        <span class="page-subtitle">Kelola informasi supplier bahan, kontak person (PIC), dan riwayat pengadaan material.</span>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openAddModal">
          <SvgIcon name="plus" />
          <span>Tambah Supplier</span>
        </button>
      </div>
    </div>

    <!-- Table Directory Container -->
    <div class="card-table-container">
      <div class="table-filter-bar">
        <h3 class="section-title">Direktori Supplier</h3>
        <!-- Search bar -->
        <div class="filter-search" style="width: 280px;">
          <SvgIcon name="search" :width="16" :height="16" style="color: var(--text-muted)" />
          <input type="text" placeholder="Cari nama supplier atau PIC..." v-model="searchQuery" />
        </div>
      </div>

      <div style="overflow-x: auto;">
        <table class="erp-table">
          <thead>
            <tr>
              <th>ID Supplier</th>
              <th>Nama Perusahaan</th>
              <th>Nama PIC (Kontak)</th>
              <th>Nomor Telepon</th>
              <th>Alamat Kantor / Gudang</th>
              <th style="text-align: center;">Total Transaksi</th>
              <th style="text-align: center;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sup in filteredSuppliers" :key="sup.id">
              <td style="font-weight: 700; color: var(--text-secondary);">{{ sup.id }}</td>
              <td>
                <div style="font-weight: 700; color: var(--text-primary);">{{ sup.name }}</div>
              </td>
              <td>
                <div style="font-weight: 500; display: flex; align-items: center; gap: 6px;">
                  <span style="width: 20px; height: 20px; border-radius: 9999px; background-color: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 700;">
                    {{ sup.pic.charAt(0) }}
                  </span>
                  {{ sup.pic }}
                </div>
              </td>
              <td>
                <a :href="`tel:${sup.phone}`" style="color: var(--secondary); font-weight: 600; display: flex; align-items: center; gap: 4px;">
                  <span>{{ sup.phone }}</span>
                </a>
              </td>
              <td style="max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" :title="sup.address">
                {{ sup.address }}
              </td>
              <td style="text-align: center;">
                <button 
                  class="badge emerald" 
                  style="border: none; cursor: pointer; font-weight: 700; font-size: 0.8rem; padding: 6px 12px;"
                  @click="viewPurchaseHistory(sup)"
                  title="Lihat riwayat pembelian bahan dari supplier ini"
                >
                  {{ getSupplierPurchasesCount(sup.name) }} Pasokan
                </button>
              </td>
              <td style="text-align: center;">
                <div style="display: flex; gap: 8px; justify-content: center;">
                  <button class="btn-icon" title="Edit Kontak" @click="openEditModal(sup)">
                    <SvgIcon name="edit" :width="14" :height="14" />
                  </button>
                  <button class="btn-icon danger" title="Hapus Supplier" @click="handleDelete(sup)">
                    <SvgIcon name="trash" :width="14" :height="14" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredSuppliers.length === 0">
              <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-muted);">
                Tidak ada supplier ditemukan.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Supplier Form Modal (Add / Edit) -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">{{ isEditMode ? 'Edit Kontak Supplier' : 'Daftarkan Supplier Baru' }}</h3>
          <button class="header-btn" @click="closeModal">
            <SvgIcon name="close" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="modal-body">
            <div class="form-grid full" style="gap: 16px;">
              <div class="form-group">
                <label class="form-label">Nama Perusahaan / Supplier *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.name" 
                  placeholder="Contoh: PT Sinar Abadi Leather" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Nama Kontak PIC *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.pic" 
                  placeholder="Nama Penanggung Jawab" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Nomor Telepon / WhatsApp *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.phone" 
                  placeholder="Contoh: 0812-3456-7890" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Alamat Kantor / Gudang *</label>
                <textarea 
                  class="form-control" 
                  rows="3" 
                  v-model="form.address" 
                  placeholder="Alamat lengkap supplier..." 
                  required
                ></textarea>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">
              <SvgIcon name="check" />
              <span>Simpan Supplier</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Drilldown Purchase History Modal -->
    <div class="modal-overlay" v-if="showHistoryModal" @click.self="showHistoryModal = false">
      <div class="modal-content" style="max-width: 750px;">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Riwayat Pasokan: {{ activeSupplierName }}</h3>
            <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">Daftar material yang pernah dipasok oleh supplier ini.</p>
          </div>
          <button class="header-btn" @click="showHistoryModal = false">
            <SvgIcon name="close" />
          </button>
        </div>

        <div class="modal-body" style="padding: 0;">
          <div style="max-height: 400px; overflow-y: auto;">
            <table class="erp-table" style="font-size: 0.8rem;">
              <thead style="position: sticky; top: 0; z-index: 10;">
                <tr>
                  <th>Tanggal</th>
                  <th>ID Transaksi</th>
                  <th>Bahan Sepatu</th>
                  <th style="text-align: center;">Jumlah</th>
                  <th style="text-align: right;">Harga Satuan</th>
                  <th style="text-align: right;">Total Nilai</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="h in supplierHistory" :key="h.id">
                  <td>{{ formatDate(h.date) }}</td>
                  <td style="font-weight: 700; color: var(--text-secondary);">{{ h.id }}</td>
                  <td style="font-weight: 600;">{{ h.productName }}</td>
                  <td style="text-align: center; font-weight: 700; color: var(--primary);">+{{ h.quantity }}</td>
                  <td style="text-align: right;">{{ formatRupiah(h.price) }}</td>
                  <td style="text-align: right; font-weight: 700;">{{ formatRupiah(h.price * h.quantity) }}</td>
                  <td style="font-size: 0.7rem; color: var(--text-muted);">{{ h.note || '-' }}</td>
                </tr>
                <tr v-if="supplierHistory.length === 0">
                  <td colspan="7" style="text-align: center; padding: 30px; color: var(--text-muted);">
                    Belum ada riwayat transaksi masuk dari supplier ini.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showHistoryModal = false">Tutup</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore, type Supplier } from '~/composables/useStore'

const { state, addSupplier, updateSupplier, deleteSupplier } = useStore()

const searchQuery = ref('')
const showModal = ref(false)
const isEditMode = ref(false)
const editSupplierId = ref('')

const defaultForm = {
  name: '',
  phone: '',
  address: '',
  pic: ''
}
const form = ref({ ...defaultForm })

// Drilldown variables
const showHistoryModal = ref(false)
const activeSupplierName = ref('')
const supplierHistory = computed(() => {
  return state.transactions
    .filter(t => t.type === 'masuk' && t.entityName === activeSupplierName.value)
})

// Search filtering
const filteredSuppliers = computed(() => {
  return state.suppliers.filter(s => {
    const query = searchQuery.value.toLowerCase()
    return s.name.toLowerCase().includes(query) || 
           s.pic.toLowerCase().includes(query) || 
           s.phone.includes(query) || 
           s.id.toLowerCase().includes(query)
  })
})

// Dynamic real-time count of transactions per supplier
const getSupplierPurchasesCount = (name: string) => {
  return state.transactions.filter(t => t.type === 'masuk' && t.entityName === name).length
}

// Alert Toasts
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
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

// Modal actions
const openAddModal = () => {
  isEditMode.value = false
  form.value = { ...defaultForm }
  showModal.value = true
}

const openEditModal = (supplier: Supplier) => {
  isEditMode.value = true
  editSupplierId.value = supplier.id
  form.value = {
    name: supplier.name,
    phone: supplier.phone,
    address: supplier.address,
    pic: supplier.pic
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const viewPurchaseHistory = (supplier: Supplier) => {
  activeSupplierName.value = supplier.name
  showHistoryModal.value = true
}

const handleSubmit = () => {
  if (isEditMode.value) {
    updateSupplier({
      id: editSupplierId.value,
      name: form.value.name,
      pic: form.value.pic,
      phone: form.value.phone,
      address: form.value.address,
      purchasesCount: getSupplierPurchasesCount(form.value.name)
    })
    triggerAlert('Supplier Diperbarui', `Informasi mitra "${form.value.name}" berhasil diubah.`, 'success')
  } else {
    addSupplier({
      name: form.value.name,
      pic: form.value.pic,
      phone: form.value.phone,
      address: form.value.address
    })
    triggerAlert('Supplier Ditambahkan', `Mitra baru "${form.value.name}" berhasil didaftarkan.`, 'success')
  }
  closeModal()
}

const handleDelete = (supplier: Supplier) => {
  if (confirm(`Apakah Anda yakin ingin menghapus supplier "${supplier.name}"?\nSistem akan tetap menyimpan riwayat pasokan lama.`)) {
    deleteSupplier(supplier.id)
    triggerAlert('Supplier Dihapus', `Mitra "${supplier.name}" telah dihapus dari direktori.`, 'danger')
  }
}
</script>
