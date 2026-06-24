<template>
  <div>
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-title">
        <h1>Pengaturan Sistem ERP</h1>
        <span class="page-subtitle">Sesuaikan profil toko, batas ambang peringatan persediaan, dan lakukan perawatan basis data.</span>
      </div>
    </div>

    <!-- Settings Layout Grid -->
    <div class="settings-grid">
      
      <!-- Left side: Navigation panel -->
      <div class="settings-nav">
        <button 
          v-for="section in sections" 
          :key="section.id"
          :class="['settings-nav-btn', { active: activeSection === section.id }]"
          @click="activeSection = section.id"
        >
          <SvgIcon :name="section.icon" />
          <span>{{ section.name }}</span>
        </button>
      </div>

      <!-- Right side: Section panels details -->
      <div class="section-card">
        
        <!-- Panel 1: Profil Toko Bahan Sepatu -->
        <div v-if="activeSection === 'profil'">
          <div class="section-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 16px;">
            <h3 class="section-title">Informasi Profil Toko</h3>
          </div>

          <form @submit.prevent="saveShopProfile">
            <div class="form-grid full" style="gap: 16px;">
              <div class="form-group">
                <label class="form-label">Nama Toko / Distributor *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="profileForm.name" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Nomor Telepon Toko *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="profileForm.phone" 
                  required 
                />
              </div>

              <div class="form-group">
                <label class="form-label">Alamat Toko Fisik *</label>
                <textarea 
                  class="form-control" 
                  rows="3" 
                  v-model="profileForm.address" 
                  required
                ></textarea>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="margin-top: 24px;">
              <SvgIcon name="check" />
              <span>Simpan Profil Toko</span>
            </button>
          </form>
        </div>

        <!-- Panel 2: Notifikasi & Thresholds -->
        <div v-else-if="activeSection === 'inventori'">
          <div class="section-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 16px;">
            <h3 class="section-title">Konfigurasi Alarm Inventori</h3>
          </div>

          <form @submit.prevent="saveInventoryRules">
            <div class="form-grid full" style="gap: 16px;">
              <div class="form-group">
                <label class="form-label">Default Ambang Batas Kritis Minimum (%) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="inventoryForm.lowStockThreshold" 
                  min="5" 
                  max="50" 
                  required 
                />
                <span style="font-size: 0.7rem; color: var(--text-muted); margin-top: 4px;">
                  Sistem akan mendeteksi barang sebagai "kritis" jika persentase stok dibanding kapasitas/batas awal berada di bawah nilai persen ini.
                </span>
              </div>

              <div class="form-group">
                <label class="form-label">Mata Uang Default</label>
                <select class="form-control" v-model="inventoryForm.currency" disabled>
                  <option value="IDR">Rupiah Indonesia (Rp - IDR)</option>
                  <option value="USD">Dolar Amerika ($ - USD)</option>
                </select>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="margin-top: 24px;">
              <SvgIcon name="check" />
              <span>Simpan Aturan Stok</span>
            </button>
          </form>
        </div>

        <!-- Panel 3: Perawatan Basis Data (Backup/Restore) -->
        <div v-else-if="activeSection === 'database'">
          <div class="section-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 16px;">
            <h3 class="section-title">Pemeliharaan Basis Data LocalStorage</h3>
          </div>

          <div style="display: flex; flex-direction: column; gap: 20px;">
            <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">
              ERP Langkah Jaya menggunakan media penyimpanan aman di peramban (browser) Anda. Untuk menjamin keamanan data dari kehilangan atau pergantian gawai, Anda dapat mengunduh salinan berkas cadangan data secara berkala.
            </p>

            <!-- Action buttons grid -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 8px;">
              <!-- Download JSON Backup -->
              <div style="border: 1px solid var(--border-color); padding: 16px; border-radius: var(--radius-md); display: flex; flex-direction: column; gap: 12px; justify-content: space-between;">
                <div>
                  <h4 style="font-size: 0.9rem; font-weight: 700; color: var(--text-primary);">Cadangkan Database</h4>
                  <span style="font-size: 0.75rem; color: var(--text-muted);">Unduh data produk, transaksi, supplier, harga, dan pengguna ke file JSON.</span>
                </div>
                <button class="btn btn-secondary" style="width: 100%;" @click="downloadBackup">
                  <SvgIcon name="download" />
                  <span>Download Backup JSON</span>
                </button>
              </div>

              <!-- Reset to factory default -->
              <div style="border: 1px solid var(--border-color); padding: 16px; border-radius: var(--radius-md); display: flex; flex-direction: column; gap: 12px; justify-content: space-between;">
                <div>
                  <h4 style="font-size: 0.9rem; font-weight: 700; color: var(--danger);">Reset Data Pabrik</h4>
                  <span style="font-size: 0.75rem; color: var(--text-muted);">Hapus semua data inputan transaksi baru dan kembalikan ke data demonstrasi bawaan.</span>
                </div>
                <button class="btn btn-danger" style="width: 100%;" @click="resetDatabase">
                  <SvgIcon name="refresh" />
                  <span>Reset Database Demo</span>
                </button>
              </div>
            </div>

            <!-- Restore database interface backup mockup -->
            <div style="border: 1px dashed var(--border-color); padding: 16px; border-radius: var(--radius-md); margin-top: 10px;">
              <h4 style="font-size: 0.85rem; font-weight: 700; color: var(--text-primary); margin-bottom: 8px;">Pulihkan Database (Restore)</h4>
              <div style="display: flex; gap: 12px; align-items: center;">
                <input type="file" ref="fileInput" accept=".json" @change="uploadBackup" style="display: none;" />
                <button class="btn btn-secondary" style="font-size: 0.8rem;" @click="$refs.fileInput.click()">
                  <SvgIcon name="plus" :width="12" :height="12" />
                  <span>Unggah Berkas Backup (.json)</span>
                </button>
                <span style="font-size: 0.75rem; color: var(--text-muted);">Mendukung format cadangan resmi ERP Langkah Jaya.</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useStore } from '~/composables/useStore'

const { state, saveSettings, resetToDefault } = useStore()

const activeSection = ref('profil')
const sections = [
  { id: 'profil', name: 'Profil Toko', icon: 'store' },
  { id: 'inventori', name: 'Aturan Stok', icon: 'alert' },
  { id: 'database', name: 'Database & Backup', icon: 'settings' }
]

// Forms mappings
const profileForm = ref({
  name: state.settings.name,
  phone: state.settings.phone,
  address: state.settings.address
})

const inventoryForm = ref({
  lowStockThreshold: state.settings.lowStockThreshold,
  currency: state.settings.currency
})

// Toast Alert dispatcher
const triggerAlert = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('erp-alert', { detail: { title, message, type } }))
  }
}

// Save profile action
const saveShopProfile = () => {
  saveSettings({
    name: profileForm.value.name,
    phone: profileForm.value.phone,
    address: profileForm.value.address,
    currency: state.settings.currency,
    lowStockThreshold: state.settings.lowStockThreshold
  })
  triggerAlert('Profil Toko Disimpan', 'Identitas toko berhasil diperbarui di seluruh slip kop dan laporan keuangan.', 'success')
}

// Save inventory rules
const saveInventoryRules = () => {
  saveSettings({
    name: state.settings.name,
    phone: state.settings.phone,
    address: state.settings.address,
    currency: inventoryForm.value.currency,
    lowStockThreshold: inventoryForm.value.lowStockThreshold
  })
  triggerAlert('Aturan Diubah', 'Aturan deteksi minimum stok kritis telah diperbarui.', 'success')
}

// Download Backup Database as file
const downloadBackup = () => {
  const dbData = {
    products: state.products,
    suppliers: state.suppliers,
    transactions: state.transactions,
    priceHistory: state.priceHistory,
    users: state.users,
    settings: state.settings
  }
  
  const jsonStr = JSON.stringify(dbData, null, 2)
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = `backup_erp_langkah_jaya_${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  
  triggerAlert('Database Dicadangkan', 'Salinan database JSON berhasil dibuat dan diunduh.', 'success')
}

// Restore uploaded database
const fileInput = ref<HTMLInputElement | null>(null)
const uploadBackup = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (evt) => {
    try {
      const parsed = JSON.parse(evt.target?.result as string)
      if (parsed.products && parsed.suppliers && parsed.transactions) {
        state.products = parsed.products
        state.suppliers = parsed.suppliers
        state.transactions = parsed.transactions
        state.priceHistory = parsed.priceHistory || []
        state.users = parsed.users || []
        state.settings = parsed.settings || state.settings
        
        // Save to local storage
        localStorage.setItem('erp_products', JSON.stringify(state.products))
        localStorage.setItem('erp_suppliers', JSON.stringify(state.suppliers))
        localStorage.setItem('erp_transactions', JSON.stringify(state.transactions))
        localStorage.setItem('erp_price_history', JSON.stringify(state.priceHistory))
        localStorage.setItem('erp_users', JSON.stringify(state.users))
        localStorage.setItem('erp_settings', JSON.stringify(state.settings))
        
        // update forms
        profileForm.value.name = state.settings.name
        profileForm.value.phone = state.settings.phone
        profileForm.value.address = state.settings.address
        inventoryForm.value.lowStockThreshold = state.settings.lowStockThreshold
        
        triggerAlert('Database Dipulihkan', 'Basis data berhasil dipulihkan dari file backup.', 'success')
      } else {
        triggerAlert('Gagal Pemulihan', 'Format file JSON tidak sesuai standar ERP.', 'danger')
      }
    } catch (err) {
      triggerAlert('Gagal Pemulihan', 'Terjadi kesalahan sewaktu mengurai berkas JSON.', 'danger')
    }
  }
  reader.readAsText(file)
  target.value = '' // clear input
}

// Reset entire database to defaults
const resetDatabase = () => {
  if (confirm('Apakah Anda yakin ingin melakukan reset pabrik database?\nSemua transaksi baru dan supplier baru yang pernah Anda catat akan DIHAPUS TOTAL.')) {
    resetToDefault()
    
    // reset form states
    profileForm.value.name = state.settings.name
    profileForm.value.phone = state.settings.phone
    profileForm.value.address = state.settings.address
    inventoryForm.value.lowStockThreshold = state.settings.lowStockThreshold
    
    triggerAlert('Reset Berhasil', 'Database dikembalikan ke kondisi demo awal.', 'warning')
  }
}
</script>
