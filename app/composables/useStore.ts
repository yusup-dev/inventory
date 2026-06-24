import { reactive, watch, onMounted } from 'vue'

export interface Product {
  id: string
  name: string
  category: string
  color: string
  unit: string
  buyPrice: number
  sellPrice: number
  stock: number
  minStock: number
}

export interface Supplier {
  id: string
  name: string
  phone: string
  address: string
  pic: string
  purchasesCount: number
}

export interface Transaction {
  id: string
  date: string
  type: 'masuk' | 'keluar'
  productId: string
  productName: string
  quantity: number
  price: number // buyPrice for masuk, sellPrice for keluar
  entityName: string // supplier name for masuk, customer name for keluar
  note: string
}

export interface PriceHistory {
  id: string
  productId: string
  productName: string
  date: string
  oldBuyPrice: number
  newBuyPrice: number
  oldSellPrice: number
  newSellPrice: number
}

export interface User {
  id: string
  name: string
  email: string
  role: 'Admin' | 'Manager' | 'Kasir' | 'Staff Gudang'
  status: 'Aktif' | 'Nonaktif'
}

export interface ShopSettings {
  name: string
  address: string
  phone: string
  currency: string
  lowStockThreshold: number
}

// Initial Data
const initialProducts: Product[] = [
  { id: 'PRD-001', name: 'Kulit Sapi Asli (Pull Up)', category: 'Kulit', color: 'Coklat Tua', unit: 'Feet', buyPrice: 18000, sellPrice: 24000, stock: 350, minStock: 100 },
  { id: 'PRD-002', name: 'Kulit Suede Sintetis', category: 'Kulit', color: 'Hitam', unit: 'Meter', buyPrice: 45000, sellPrice: 60000, stock: 120, minStock: 50 },
  { id: 'PRD-003', name: 'Sol Karet TPR (Model Sneakers)', category: 'Sol', color: 'Putih', unit: 'Pasang', buyPrice: 25000, sellPrice: 35000, stock: 8, minStock: 20 },
  { id: 'PRD-004', name: 'Lem Prima D-3 (Super Strong)', category: 'Lem & Kimia', color: 'Bening', unit: 'Kaleng', buyPrice: 85000, sellPrice: 110000, stock: 15, minStock: 20 },
  { id: 'PRD-005', name: 'Benang Nylon Jahit Sol', category: 'Benang', color: 'Hitam', unit: 'Roll', buyPrice: 12000, sellPrice: 18000, stock: 85, minStock: 15 },
  { id: 'PRD-006', name: 'Mata Ayam Besi (Eyelets 8mm)', category: 'Aksesoris', color: 'Silver', unit: 'Box', buyPrice: 35000, sellPrice: 50000, stock: 40, minStock: 10 },
  { id: 'PRD-007', name: 'Busa Insole Latex', category: 'Aksesoris', color: 'Putih', unit: 'Pasang', buyPrice: 15000, sellPrice: 22000, stock: 0, minStock: 30 },
]

const initialSuppliers: Supplier[] = [
  { id: 'SPL-001', name: 'PT Sinar Kulit Abadi', phone: '0812-3456-7890', address: 'Jl. Kulit Indah No. 12, Garut', pic: 'Budi Santoso', purchasesCount: 12 },
  { id: 'SPL-002', name: 'CV Karet Jaya Utama', phone: '0821-9876-5432', address: 'Kawasan Industri Laksana, Bandung', pic: 'Rian Hidayat', purchasesCount: 8 },
  { id: 'SPL-003', name: 'Toko Lem Kimia Sakti', phone: '0813-5555-1234', address: 'Jl. Kimia Industri No. 99, Surabaya', pic: 'Lanny Wijaya', purchasesCount: 15 },
  { id: 'SPL-004', name: 'Indo Thread & Textile', phone: '0857-4444-8888', address: 'Kawasan Industri Candi, Semarang', pic: 'Eko Wahyudi', purchasesCount: 5 }
]

const initialTransactions: Transaction[] = [
  { id: 'TRX-001', date: '2026-06-18T10:30:00+07:00', type: 'masuk', productId: 'PRD-001', productName: 'Kulit Sapi Asli (Pull Up)', quantity: 100, price: 18000, entityName: 'PT Sinar Kulit Abadi', note: 'Restock bulanan' },
  { id: 'TRX-002', date: '2026-06-19T14:15:00+07:00', type: 'keluar', productId: 'PRD-001', productName: 'Kulit Sapi Asli (Pull Up)', quantity: 20, price: 24000, entityName: 'CV Sepatu Bandung', note: 'Pesanan pembuatan sampel sepatu boot' },
  { id: 'TRX-003', date: '2026-06-20T11:00:00+07:00', type: 'masuk', productId: 'PRD-004', productName: 'Lem Prima D-3 (Super Strong)', quantity: 10, price: 85000, entityName: 'Toko Lem Kimia Sakti', note: 'Stok darurat' },
  { id: 'TRX-004', date: '2026-06-21T09:45:00+07:00', type: 'keluar', productId: 'PRD-003', productName: 'Sol Karet TPR (Model Sneakers)', quantity: 15, price: 35000, entityName: 'Toko Langkah Baru', note: 'Penjualan eceran sol' },
  { id: 'TRX-005', date: '2026-06-22T16:00:00+07:00', type: 'keluar', productId: 'PRD-002', productName: 'Kulit Suede Sintetis', quantity: 10, price: 60000, entityName: 'Bengkel Sepatu Sukses', note: 'Bahan suede hitam' },
  { id: 'TRX-006', date: '2026-06-23T13:20:00+07:00', type: 'masuk', productId: 'PRD-005', productName: 'Benang Nylon Jahit Sol', quantity: 30, price: 12000, entityName: 'Indo Thread & Textile', note: 'Restock benang hitam' },
  { id: 'TRX-007', date: '2026-06-24T08:10:00+07:00', type: 'keluar', productId: 'PRD-007', productName: 'Busa Insole Latex', quantity: 10, price: 22000, entityName: 'PT Langkah Mandiri', note: 'Penjualan insole latex putih' }
]

const initialPriceHistory: PriceHistory[] = [
  { id: 'PRH-001', productId: 'PRD-001', productName: 'Kulit Sapi Asli (Pull Up)', date: '2026-05-10T09:00:00', oldBuyPrice: 17500, newBuyPrice: 18000, oldSellPrice: 23000, newSellPrice: 24000 },
  { id: 'PRH-002', productId: 'PRD-004', productName: 'Lem Prima D-3 (Super Strong)', date: '2026-06-01T10:00:00', oldBuyPrice: 80000, newBuyPrice: 85000, oldSellPrice: 105000, newSellPrice: 110000 },
  { id: 'PRH-003', productId: 'PRD-003', productName: 'Sol Karet TPR (Model Sneakers)', date: '2026-06-15T11:30:00', oldBuyPrice: 24000, newBuyPrice: 25000, oldSellPrice: 32000, newSellPrice: 35000 }
]

const initialUsers: User[] = [
  { id: 'USR-001', name: 'Budi Utomo', email: 'budi@langkahjaya.com', role: 'Admin', status: 'Aktif' },
  { id: 'USR-002', name: 'Siti Rahma', email: 'siti@langkahjaya.com', role: 'Staff Gudang', status: 'Aktif' },
  { id: 'USR-003', name: 'Dedi Hermawan', email: 'dedi@langkahjaya.com', role: 'Kasir', status: 'Aktif' }
]

const initialSettings: ShopSettings = {
  name: 'Toko Langkah Jaya',
  address: 'Jl. Cibaduyut Raya No. 45, Bandung, Jawa Barat',
  phone: '0812-9988-7766',
  currency: 'IDR',
  lowStockThreshold: 20
}

// Global Single reactive instance (holds the actual runtime state)
const state = reactive({
  products: [] as Product[],
  suppliers: [] as Supplier[],
  transactions: [] as Transaction[],
  priceHistory: [] as PriceHistory[],
  users: [] as User[],
  settings: { ...initialSettings } as ShopSettings,
  isInitialized: false
})

// Load and save functions
function loadStateFromStorage() {
  if (typeof window === 'undefined') return
  try {
    const savedProducts = localStorage.getItem('erp_products')
    const savedSuppliers = localStorage.getItem('erp_suppliers')
    const savedTransactions = localStorage.getItem('erp_transactions')
    const savedPriceHistory = localStorage.getItem('erp_price_history')
    const savedUsers = localStorage.getItem('erp_users')
    const savedSettings = localStorage.getItem('erp_settings')

    state.products = savedProducts ? JSON.parse(savedProducts) : [...initialProducts]
    state.suppliers = savedSuppliers ? JSON.parse(savedSuppliers) : [...initialSuppliers]
    state.transactions = savedTransactions ? JSON.parse(savedTransactions) : [...initialTransactions]
    state.priceHistory = savedPriceHistory ? JSON.parse(savedPriceHistory) : [...initialPriceHistory]
    state.users = savedUsers ? JSON.parse(savedUsers) : [...initialUsers]
    state.settings = savedSettings ? JSON.parse(savedSettings) : { ...initialSettings }
  } catch (e) {
    console.error('Failed to load store state from localStorage:', e)
    // fallback
    state.products = [...initialProducts]
    state.suppliers = [...initialSuppliers]
    state.transactions = [...initialTransactions]
    state.priceHistory = [...initialPriceHistory]
    state.users = [...initialUsers]
    state.settings = { ...initialSettings }
  }
  state.isInitialized = true
}

function saveStateToStorage() {
  if (typeof window === 'undefined' || !state.isInitialized) return
  try {
    localStorage.setItem('erp_products', JSON.stringify(state.products))
    localStorage.setItem('erp_suppliers', JSON.stringify(state.suppliers))
    localStorage.setItem('erp_transactions', JSON.stringify(state.transactions))
    localStorage.setItem('erp_price_history', JSON.stringify(state.priceHistory))
    localStorage.setItem('erp_users', JSON.stringify(state.users))
    localStorage.setItem('erp_settings', JSON.stringify(state.settings))
  } catch (e) {
    console.error('Failed to save store state to localStorage:', e)
  }
}

export function useStore() {
  // Trigger loading on client side once
  if (typeof window !== 'undefined' && !state.isInitialized) {
    loadStateFromStorage()
  }

  // Watchers to auto-save updates
  if (typeof window !== 'undefined') {
    watch(() => state.products, saveStateToStorage, { deep: true })
    watch(() => state.suppliers, saveStateToStorage, { deep: true })
    watch(() => state.transactions, saveStateToStorage, { deep: true })
    watch(() => state.priceHistory, saveStateToStorage, { deep: true })
    watch(() => state.users, saveStateToStorage, { deep: true })
    watch(() => state.settings, saveStateToStorage, { deep: true })
  }

  // Actions
  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = `PRD-${String(state.products.length + 1).padStart(3, '0')}`
    const newProduct: Product = { ...product, id: newId }
    state.products.push(newProduct)
    return newProduct
  }

  const updateProduct = (updated: Product) => {
    const idx = state.products.findIndex(p => p.id === updated.id)
    if (idx !== -1) {
      // Check if price changed
      const oldProd = state.products[idx]
      if (oldProd.buyPrice !== updated.buyPrice || oldProd.sellPrice !== updated.sellPrice) {
        state.priceHistory.push({
          id: `PRH-${String(state.priceHistory.length + 1).padStart(3, '0')}`,
          productId: updated.id,
          productName: updated.name,
          date: new Date().toISOString(),
          oldBuyPrice: oldProd.buyPrice,
          newBuyPrice: updated.buyPrice,
          oldSellPrice: oldProd.sellPrice,
          newSellPrice: updated.sellPrice
        })
      }
      state.products[idx] = { ...updated }
    }
  }

  const deleteProduct = (id: string) => {
    state.products = state.products.filter(p => p.id !== id)
  }

  const addSupplier = (supplier: Omit<Supplier, 'id' | 'purchasesCount'>) => {
    const newId = `SPL-${String(state.suppliers.length + 1).padStart(3, '0')}`
    const newSupplier: Supplier = { ...supplier, id: newId, purchasesCount: 0 }
    state.suppliers.push(newSupplier)
    return newSupplier
  }

  const updateSupplier = (updated: Supplier) => {
    const idx = state.suppliers.findIndex(s => s.id === updated.id)
    if (idx !== -1) {
      state.suppliers[idx] = { ...updated }
    }
  }

  const deleteSupplier = (id: string) => {
    state.suppliers = state.suppliers.filter(s => s.id !== id)
  }

  const addStockIn = (data: { productId: string; quantity: number; supplierName: string; buyPrice: number; note: string }) => {
    const product = state.products.find(p => p.id === data.productId)
    if (!product) return null

    // Create transaction
    const newTx: Transaction = {
      id: `TRX-${String(state.transactions.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
      type: 'masuk',
      productId: data.productId,
      productName: product.name,
      quantity: data.quantity,
      price: data.buyPrice,
      entityName: data.supplierName,
      note: data.note
    }

    // Adjust product stock
    product.stock += data.quantity
    
    // Adjust product buyPrice if it is different
    if (product.buyPrice !== data.buyPrice) {
      // Record price history
      state.priceHistory.push({
        id: `PRH-${String(state.priceHistory.length + 1).padStart(3, '0')}`,
        productId: product.id,
        productName: product.name,
        date: new Date().toISOString(),
        oldBuyPrice: product.buyPrice,
        newBuyPrice: data.buyPrice,
        oldSellPrice: product.sellPrice,
        newSellPrice: product.sellPrice // sell price stays same in basic stock in
      })
      product.buyPrice = data.buyPrice
    }

    // Increment supplier purchase count
    const supplier = state.suppliers.find(s => s.name === data.supplierName)
    if (supplier) {
      supplier.purchasesCount += 1
    }

    state.transactions.unshift(newTx)
    return newTx
  }

  const addStockOut = (data: { productId: string; quantity: number; customerName: string; sellPrice: number; note: string }) => {
    const product = state.products.find(p => p.id === data.productId)
    if (!product) return null
    if (product.stock < data.quantity) {
      throw new Error(`Stok tidak mencukupi! Stok saat ini: ${product.stock} ${product.unit}`)
    }

    // Create transaction
    const newTx: Transaction = {
      id: `TRX-${String(state.transactions.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString(),
      type: 'keluar',
      productId: data.productId,
      productName: product.name,
      quantity: data.quantity,
      price: data.sellPrice,
      entityName: data.customerName,
      note: data.note
    }

    // Adjust product stock
    product.stock -= data.quantity

    // Adjust sellPrice if changed
    if (product.sellPrice !== data.sellPrice) {
      state.priceHistory.push({
        id: `PRH-${String(state.priceHistory.length + 1).padStart(3, '0')}`,
        productId: product.id,
        productName: product.name,
        date: new Date().toISOString(),
        oldBuyPrice: product.buyPrice,
        newBuyPrice: product.buyPrice,
        oldSellPrice: product.sellPrice,
        newSellPrice: data.sellPrice
      })
      product.sellPrice = data.sellPrice
    }

    state.transactions.unshift(newTx)
    return newTx
  }

  const addUser = (user: Omit<User, 'id'>) => {
    const newId = `USR-${String(state.users.length + 1).padStart(3, '0')}`
    const newUser: User = { ...user, id: newId }
    state.users.push(newUser)
    return newUser
  }

  const updateUser = (updated: User) => {
    const idx = state.users.findIndex(u => u.id === updated.id)
    if (idx !== -1) {
      state.users[idx] = { ...updated }
    }
  }

  const deleteUser = (id: string) => {
    state.users = state.users.filter(u => u.id !== id)
  }

  const saveSettings = (newSettings: ShopSettings) => {
    state.settings = { ...newSettings }
  }

  const resetToDefault = () => {
    state.products = [...initialProducts]
    state.suppliers = [...initialSuppliers]
    state.transactions = [...initialTransactions]
    state.priceHistory = [...initialPriceHistory]
    state.users = [...initialUsers]
    state.settings = { ...initialSettings }
    saveStateToStorage()
  }

  // Helper Computations
  const getLowStockProducts = () => {
    return state.products.filter(p => p.stock <= p.minStock)
  }

  const getInventoryValue = () => {
    return state.products.reduce((acc, p) => acc + (p.stock * p.buyPrice), 0)
  }

  const getTotalSales = () => {
    return state.transactions
      .filter(t => t.type === 'keluar')
      .reduce((acc, t) => acc + (t.quantity * t.price), 0)
  }

  const getTotalPurchases = () => {
    return state.transactions
      .filter(t => t.type === 'masuk')
      .reduce((acc, t) => acc + (t.quantity * t.price), 0)
  }

  return {
    state,
    addProduct,
    updateProduct,
    deleteProduct,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addStockIn,
    addStockOut,
    addUser,
    updateUser,
    deleteUser,
    saveSettings,
    resetToDefault,
    getLowStockProducts,
    getInventoryValue,
    getTotalSales,
    getTotalPurchases
  }
}
