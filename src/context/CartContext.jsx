import { useMemo, useReducer, useEffect } from 'react'
import { CartContext } from '../hooks/useCart.js'

// Persistencia por catálogo (scope) en localStorage.
// `scopeKey` recomendado para público: `catalog:${slug}`
const CART_STORAGE_KEY = 'saas_cart_by_scope_v1'
const LEGACY_CART_STORAGE_KEY = 'saas_cart_items'

function safeParseJson(value) {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

const initialState = {
  scopeKey: 'global',
  items: [], // Array de { productId, name, price, quantity }
}

function loadCartMap() {
  const raw = localStorage.getItem(CART_STORAGE_KEY)
  const parsed = raw ? safeParseJson(raw) : null
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
  return parsed
}

function loadLegacyItems() {
  const raw = localStorage.getItem(LEGACY_CART_STORAGE_KEY)
  const parsed = raw ? safeParseJson(raw) : null
  return Array.isArray(parsed) ? parsed : []
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_SCOPE': {
      const nextScopeKey = action.payload.scopeKey || 'global'
      const cartMap = action.payload.cartMap || {}
      const items = Array.isArray(cartMap[nextScopeKey]) ? cartMap[nextScopeKey] : []
      return { ...state, scopeKey: nextScopeKey, items }
    }

    case 'ADD_ITEM': {
      const existing = state.items.find((item) => item.productId === action.payload.productId)
      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.productId === action.payload.productId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }],
      }
    }

    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.payload.productId),
      }
    }

    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.productId !== action.payload.productId),
        }
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.payload.productId
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      }
    }

    case 'INCREMENT': {
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.payload.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      }
    }

    case 'DECREMENT': {
      const item = state.items.find((i) => i.productId === action.payload.productId)
      if (!item) return state
      if (item.quantity <= 1) {
        return {
          ...state,
          items: state.items.filter((i) => i.productId !== action.payload.productId),
        }
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.productId === action.payload.productId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        ),
      }
    }

    case 'CLEAR':
      return initialState

    case 'LOAD_STORAGE':
      return { ...state, items: action.payload }

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  // Inicializar: si hay legacy, guardarlo en `global` (solo una vez) y limpiar legacy.
  useEffect(() => {
    try {
      const cartMap = loadCartMap()
      const legacyItems = loadLegacyItems()

      if (legacyItems.length > 0) {
        const hasAnyNew = Object.keys(cartMap).length > 0
        const alreadyHasGlobal = Array.isArray(cartMap.global) && cartMap.global.length > 0
        if (!hasAnyNew || !alreadyHasGlobal) {
          const nextMap = { ...cartMap, global: legacyItems }
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextMap))
        }
        localStorage.removeItem(LEGACY_CART_STORAGE_KEY)
      }

      const finalMap = loadCartMap()
      dispatch({ type: 'SET_SCOPE', payload: { scopeKey: 'global', cartMap: finalMap } })
    } catch (error) {
      console.error('Error loading cart from localStorage:', error)
    }
  }, [])

  // Persistir por scope actual.
  useEffect(() => {
    try {
      const cartMap = loadCartMap()
      const nextMap = { ...cartMap, [state.scopeKey]: state.items }
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextMap))
    } catch (error) {
      console.error('Error saving cart to localStorage:', error)
    }
  }, [state.items, state.scopeKey])

  const value = useMemo(() => {
    const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = state.items.reduce(
      (sum, item) => sum + (item.price ?? 0) * item.quantity,
      0
    )
    const isEmpty = state.items.length === 0

    function getItemQuantity(productId) {
      const item = state.items.find((i) => i.productId === productId)
      return item?.quantity ?? 0
    }

    function addItem(product) {
      dispatch({ type: 'ADD_ITEM', payload: product })
    }

    function removeItem(productId) {
      dispatch({ type: 'REMOVE_ITEM', payload: { productId } })
    }

    function updateQuantity(productId, quantity) {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } })
    }

    function increment(productId) {
      dispatch({ type: 'INCREMENT', payload: { productId } })
    }

    function decrement(productId) {
      dispatch({ type: 'DECREMENT', payload: { productId } })
    }

    function clear() {
      dispatch({ type: 'CLEAR' })
    }

    function setScope(scopeKey) {
      try {
        const cartMap = loadCartMap()

        // Migración “suave”: si hay carrito en global y el nuevo scope está vacío, moverlo.
        const globalItems = Array.isArray(cartMap.global) ? cartMap.global : []
        const targetItems = Array.isArray(cartMap[scopeKey]) ? cartMap[scopeKey] : []
        if (scopeKey !== 'global' && targetItems.length === 0 && globalItems.length > 0) {
          const nextMap = { ...cartMap, [scopeKey]: globalItems, global: [] }
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextMap))
          dispatch({ type: 'SET_SCOPE', payload: { scopeKey, cartMap: nextMap } })
          return
        }

        dispatch({ type: 'SET_SCOPE', payload: { scopeKey, cartMap } })
      } catch (error) {
        console.error('Error switching cart scope:', error)
      }
    }

    return {
      scopeKey: state.scopeKey,
      items: state.items,
      totalItems,
      totalPrice,
      isEmpty,
      getItemQuantity,
      addItem,
      removeItem,
      updateQuantity,
      increment,
      decrement,
      clear,
      setScope,
    }
  }, [state.items, state.scopeKey])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
