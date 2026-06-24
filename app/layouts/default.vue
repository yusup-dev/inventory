<template>
  <div class="erp-container">
    <!-- Sidebar Navigation -->
    <aside :class="['erp-sidebar', { 'mobile-open': isMobileOpen }]">
      <div class="sidebar-logo">
        <div class="logo-icon">LJ</div>
        <div class="logo-text">
          <span class="logo-title">Langkah Jaya</span>
          <span class="logo-subtitle">Bahan Sepatu & ERP</span>
        </div>
        <!-- Close button for mobile menu -->
        <button 
          class="header-btn mobile-nav-toggle" 
          style="margin-left: auto; color: white;" 
          @click="isMobileOpen = false"
        >
          <SvgIcon name="close" />
        </button>
      </div>

      <nav class="sidebar-menu">
        <span class="sidebar-label">Utama</span>
        
        <NuxtLink to="/" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="dashboard" />
          <span>Dashboard</span>
        </NuxtLink>

        <NuxtLink to="/produk" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="product" />
          <span>Produk</span>
        </NuxtLink>

        <span class="sidebar-label">Inventori</span>

        <NuxtLink to="/stok-masuk" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="stock-in" />
          <span>Stok Masuk</span>
        </NuxtLink>

        <NuxtLink to="/stok-keluar" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="stock-out" />
          <span>Stok Keluar</span>
        </NuxtLink>

        <NuxtLink to="/supplier" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="supplier" />
          <span>Supplier</span>
        </NuxtLink>

        <span class="sidebar-label">Analisis & Kontrol</span>

        <NuxtLink to="/laporan" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="report" />
          <span>Laporan</span>
        </NuxtLink>

        <NuxtLink to="/notifikasi-stok" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="alert" />
          <span>Notifikasi Stok</span>
          <span v-if="lowStockCount > 0" class="menu-badge">{{ lowStockCount }}</span>
        </NuxtLink>

        <NuxtLink to="/harga-produk" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="price" />
          <span>Harga Produk</span>
        </NuxtLink>

        <span class="sidebar-label">Sistem</span>

        <NuxtLink to="/pengguna" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="user" />
          <span>Pengguna</span>
        </NuxtLink>

        <NuxtLink to="/pengaturan" class="menu-item" active-class="active" @click="isMobileOpen = false">
          <SvgIcon name="settings" />
          <span>Pengaturan</span>
        </NuxtLink>
      </nav>

      <!-- Sidebar User Profile Footer -->
      <div class="sidebar-footer">
        <div class="user-avatar">BU</div>
        <div class="user-info">
          <span class="user-name">Budi Utomo</span>
          <span class="user-role">Owner & Admin</span>
        </div>
      </div>
    </aside>

    <!-- App Main Frame -->
    <div class="erp-main">
      <!-- Main Top Header -->
      <header class="erp-header">
        <!-- Mobile menu toggle -->
        <button class="mobile-nav-toggle" @click="isMobileOpen = true" style="margin-right: 12px;">
          <SvgIcon name="menu" :width="24" :height="24" />
        </button>

        <!-- Search Bar -->
        <div class="header-search">
          <SvgIcon name="search" :width="16" :height="16" style="color: var(--text-muted)" />
          <input type="text" placeholder="Cari data bahan sepatu, supplier, transaksi..." @keydown.enter="triggerGlobalSearch" />
        </div>

        <!-- Header Controls -->
        <div class="header-actions">
          <!-- Time and Date -->
          <div class="header-shop-info">
            <span class="header-shop-name">{{ storeName }}</span>
            <span class="header-time">{{ currentTimeString }}</span>
          </div>

          <div class="vertical-divider"></div>

          <!-- Alert bell notification (routes to Low Stock page) -->
          <NuxtLink to="/notifikasi-stok" class="header-btn" title="Stok kritis">
            <SvgIcon name="bell" :width="20" :height="20" />
            <span v-if="lowStockCount > 0" class="badge-dot"></span>
          </NuxtLink>

          <!-- Settings route -->
          <NuxtLink to="/pengaturan" class="header-btn" title="Pengaturan ERP">
            <SvgIcon name="settings" :width="20" :height="20" />
          </NuxtLink>
        </div>
      </header>

      <!-- Actual Router View Contents -->
      <main class="erp-content">
        <slot />
      </main>
    </div>

    <!-- Global Realtime Alerts Toast Notification System -->
    <div class="toast-container">
      <div 
        v-for="toast in activeToasts" 
        :key="toast.id" 
        :class="['toast', `toast-${toast.type}`]"
      >
        <div class="toast-content">
          <span class="toast-title">{{ toast.title }}</span>
          <span class="toast-message">{{ toast.message }}</span>
        </div>
        <button class="toast-close" @click="removeToast(toast.id)">
          <SvgIcon name="close" :width="14" :height="14" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from '~/composables/useStore'

const { state, getLowStockProducts } = useStore()
const isMobileOpen = ref(false)

const storeName = computed(() => state.settings.name || 'Toko Langkah Jaya')
const lowStockCount = computed(() => getLowStockProducts().length)

// Time and Clock Logic
const currentTime = ref(new Date())
let timerId: any = null

const currentTimeString = computed(() => {
  return currentTime.value.toLocaleString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
})

onMounted(() => {
  timerId = setInterval(() => {
    currentTime.value = new Date()
  }, 1000)

  // Listen to custom alert events to display nice toasts!
  if (typeof window !== 'undefined') {
    window.addEventListener('erp-alert', handleAlertEvent as EventListener)
  }
})

onUnmounted(() => {
  if (timerId) clearInterval(timerId)
  if (typeof window !== 'undefined') {
    window.removeEventListener('erp-alert', handleAlertEvent as EventListener)
  }
})

// Toast Notification Logic
interface Toast {
  id: number
  title: string
  message: string
  type: 'success' | 'warning' | 'danger' | 'info'
}
const activeToasts = ref<Toast[]>([])
let toastCounter = 0

const triggerToast = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'success') => {
  const id = toastCounter++
  activeToasts.value.push({ id, title, message, type })
  setTimeout(() => {
    removeToast(id)
  }, 4000)
}

const removeToast = (id: number) => {
  activeToasts.value = activeToasts.value.filter(t => t.id !== id)
}

const handleAlertEvent = (e: CustomEvent) => {
  const { title, message, type } = e.detail
  triggerToast(title, message, type)
}

// Search Handler mockup
const triggerGlobalSearch = (e: any) => {
  const query = e.target.value.trim()
  if (!query) return
  triggerToast('Pencarian', `Mencari "${query}" di seluruh modul ERP...`, 'info')
}
</script>
