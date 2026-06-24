<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Manajemen Pengguna & Hak Akses</h1>
        <span class="page-subtitle">Kelola akun karyawan, tugaskan peran (Role), dan atur izin pembatasan akses modul ERP.</span>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openAddModal">
          <SvgIcon name="plus" />
          <span>Tambah Karyawan</span>
        </button>
      </div>
    </div>

    <!-- User Accounts Grid -->
    <div class="user-grid" style="margin-bottom: 24px;">
      <div 
        v-for="u in state.users" 
        :key="u.id" 
        class="user-card"
        style="justify-content: space-between;"
      >
        <!-- Top Card Info -->
        <div style="width: 100%; display: flex; flex-direction: column; align-items: center;">
          <!-- Active status badge corner -->
          <div style="position: absolute; top: 12px; right: 12px; display: flex; align-items: center; gap: 6px;">
            <span :class="['badge', u.status === 'Aktif' ? 'success' : 'danger']" style="font-size: 0.65rem;">
              {{ u.status }}
            </span>
          </div>

          <div class="user-card-avatar">
            {{ getInitials(u.name) }}
          </div>
          
          <h3 class="user-card-name">{{ u.name }}</h3>
          <span class="user-card-email">{{ u.email }}</span>
          
          <span :class="['badge', getRoleBadgeColor(u.role)]" style="font-weight: 700; margin-bottom: 12px; padding: 6px 12px;">
            {{ u.role }}
          </span>

          <!-- Access Rights List preview -->
          <div style="width: 100%; text-align: left; background-color: var(--bg-app); padding: 12px; border-radius: var(--radius-md); font-size: 0.75rem; border: 1px dashed var(--border-color);">
            <div style="font-weight: 700; margin-bottom: 6px; color: var(--text-secondary);">Izin Modul:</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
              <div v-for="perm in getPermissions(u.role)" :key="perm" style="display: flex; align-items: center; gap: 4px; color: var(--success); font-weight: 600;">
                <span style="color: var(--success); font-weight: bold;">&bull;</span> {{ perm }}
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Actions -->
        <div class="user-card-actions">
          <button class="btn btn-secondary" style="font-size: 0.75rem; padding: 8px;" @click="openEditModal(u)">
            Edit Akun
          </button>
          <button class="btn btn-icon danger" style="padding: 8px;" @click="handleDelete(u)" title="Hapus Akun">
            <SvgIcon name="trash" :width="14" :height="14" />
          </button>
        </div>
      </div>
    </div>

    <!-- User Account Form Modal (Add / Edit) -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">{{ isEditMode ? 'Edit Profil Karyawan' : 'Daftarkan Karyawan Baru' }}</h3>
          <button class="header-btn" @click="closeModal">
            <SvgIcon name="close" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="modal-body">
            <div class="form-grid full" style="gap: 16px;">
              
              <div class="form-group">
                <label class="form-label">Nama Lengkap Karyawan *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="form.name" 
                  placeholder="Contoh: Muhammad Rian" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Alamat Email *</label>
                <input 
                  type="email" 
                  class="form-control" 
                  v-model="form.email" 
                  placeholder="rian@langkahjaya.com" 
                  required 
                />
              </div>

              <div class="form-grid" style="margin-bottom: 0;">
                <div class="form-group">
                  <label class="form-label">Peran Sistem (Role) *</label>
                  <select class="form-control" v-model="form.role" required>
                    <option value="Admin">Admin (Full Access)</option>
                    <option value="Manager">Manager Operasional</option>
                    <option value="Staff Gudang">Staff Gudang</option>
                    <option value="Kasir">Kasir</option>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label">Status Akun *</label>
                  <select class="form-control" v-model="form.status" required>
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <!-- Static Permissions Guide preview inside Modal -->
              <div style="background-color: var(--bg-app); padding: 12px; border-radius: var(--radius-md); font-size: 0.75rem; border: 1px solid var(--border-color);">
                <span style="font-weight: 700; color: var(--text-primary); display: block; margin-bottom: 4px;">
                  Detail Hak Akses Peran:
                </span>
                <span style="color: var(--text-secondary);" v-if="form.role === 'Admin'">
                  Akses penuh ke seluruh halaman, perubahan pengaturan, audit harga produk, ekspor laporan keuangan, dan otorisasi hapus data.
                </span>
                <span style="color: var(--text-secondary);" v-if="form.role === 'Manager'">
                  Dapat mengedit stok barang, melihat dasbor, mencatat supplier, serta mengunduh laporan keuangan. Tidak dapat merubah hak akses pengguna lain.
                </span>
                <span style="color: var(--text-secondary);" v-if="form.role === 'Staff Gudang'">
                  Izin terbatas hanya untuk melihat produk, mencatat stok masuk (pembelian), serta menerima restock. Dilarang melihat harga jual dan mengedit harga pasar.
                </span>
                <span style="color: var(--text-secondary);" v-if="form.role === 'Kasir'">
                  Akses modul penjualan (stok keluar) dan produk. Tidak dapat mengedit daftar supplier atau memanipulasi stok masuk.
                </span>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">
              <SvgIcon name="check" />
              <span>Simpan Profil</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore, type User } from '~/composables/useStore'

const { state, addUser, updateUser, deleteUser } = useStore()

const showModal = ref(false)
const isEditMode = ref(false)
const editUserId = ref('')

const defaultForm = {
  name: '',
  email: '',
  role: 'Staff Gudang' as const,
  status: 'Aktif' as const
}
const form = ref({ ...defaultForm })

const getInitials = (name: string) => {
  if (!name) return 'BU'
  const words = name.split(' ')
  if (words.length > 1) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

// Role color mappings
const getRoleBadgeColor = (role: string) => {
  if (role === 'Admin') return 'danger' // Red
  if (role === 'Manager') return 'warning' // Orange
  if (role === 'Kasir') return 'blue' // Blue
  return 'emerald' // Green for Staff Gudang
}

// Explicit permission checklist mapping
const getPermissions = (role: string) => {
  if (role === 'Admin') return ['Katalog', 'Arus Stok', 'Supplier', 'Harga', 'Laporan', 'Team']
  if (role === 'Manager') return ['Katalog', 'Arus Stok', 'Supplier', 'Laporan']
  if (role === 'Kasir') return ['Katalog', 'Stok Keluar']
  return ['Katalog', 'Stok Masuk'] // Staff Gudang
}

// Alert Toasts
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Modal actions
const openAddModal = () => {
  isEditMode.value = false
  form.value = { ...defaultForm }
  showModal.value = true
}

const openEditModal = (user: User) => {
  isEditMode.value = true
  editUserId.value = user.id
  form.value = {
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const handleSubmit = () => {
  if (isEditMode.value) {
    updateUser({
      id: editUserId.value,
      name: form.value.name,
      email: form.value.email,
      role: form.value.role,
      status: form.value.status
    })
    triggerAlert('Akun Diperbarui', `Profil "${form.value.name}" berhasil disesuaikan.`, 'success')
  } else {
    addUser({
      name: form.value.name,
      email: form.value.email,
      role: form.value.role,
      status: form.value.status
    })
    triggerAlert('Karyawan Baru', `Akun baru "${form.value.name}" berhasil dibuat.`, 'success')
  }
  closeModal()
}

const handleDelete = (user: User) => {
  if (user.role === 'Admin' && state.users.filter(u => u.role === 'Admin').length <= 1) {
    triggerAlert('Gagal Menghapus', 'Tidak dapat menghapus admin terakhir sistem.', 'danger')
    return
  }
  if (confirm(`Apakah Anda yakin ingin menonaktifkan/menghapus karyawan "${user.name}" dari sistem?`)) {
    deleteUser(user.id)
    triggerAlert('Akun Dihapus', `Karyawan "${user.name}" telah dihapus.`, 'danger')
  }
}
</script>
