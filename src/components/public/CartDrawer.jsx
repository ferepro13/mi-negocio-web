import { useState } from 'react'
import { useCart } from '../../hooks/useCart.js'
import { buildCartMessage, buildWhatsAppLink } from '../../lib/whatsapp.js'

export function CartDrawer({ business }) {
  const [isOpen, setIsOpen] = useState(false)
  const { items, totalItems, totalPrice, isEmpty, increment, decrement, removeItem, clear } = useCart()

  function handleSendOrder() {
    if (isEmpty || !business?.whatsapp) return

    const message = buildCartMessage({
      items,
      businessName: business.name,
    })

    const whatsappLink = buildWhatsAppLink({
      phone: business.whatsapp,
      text: message,
    })

    window.open(whatsappLink, '_blank')
  }

  return (
    <>
      {/* Botón flotante del carrito */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-lg transition hover:scale-105"
        aria-label={`Ver carrito (${totalItems} productos)`}
      >
        <span className="text-xl">🛒</span>
        {!isEmpty && (
          <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
            {totalItems}
          </span>
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Panel del carrito */}
      <div
        className={`fixed bottom-0 right-0 top-0 z-50 w-full max-w-md bg-white shadow-xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
            <h2 className="font-display text-xl">Tu pedido</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-[var(--radius-sm)] p-2 hover:bg-gray-100"
              aria-label="Cerrar carrito"
            >
              ✕
            </button>
          </div>

          {/* Contenido */}
          <div className="flex-1 overflow-y-auto p-4">
            {isEmpty ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="text-4xl">🛒</p>
                <p className="mt-2 text-[var(--muted-foreground)]">Tu carrito está vacío</p>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Agrega productos desde el catálogo para hacer tu pedido.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="rounded-[var(--radius-md)] border border-[var(--border)] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-[var(--muted-foreground)]">
                          {item.price != null ? `$${Number(item.price).toFixed(2)} c/u` : 'Precio a consultar'}
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-sm text-red-500 hover:text-red-700"
                        aria-label="Eliminar producto"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => decrement(item.productId)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-lg"
                          aria-label="Disminuir cantidad"
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => increment(item.productId)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-lg"
                          aria-label="Aumentar cantidad"
                        >
                          +
                        </button>
                      </div>
                      <p className="font-semibold">
                        ${((item.price ?? 0) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}

                <button
                  onClick={clear}
                  className="w-full text-center text-sm text-red-500 hover:text-red-700"
                >
                  Vaciar carrito
                </button>
              </div>
            )}
          </div>

          {/* Footer con total y botón */}
          {!isEmpty && (
            <div className="border-t border-[var(--border)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-semibold">Total</span>
                <span className="text-xl font-bold">${totalPrice.toFixed(2)}</span>
              </div>
              <button
                onClick={handleSendOrder}
                disabled={!business?.whatsapp}
                className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700 disabled:bg-gray-400"
              >
                <span>📱</span>
                Enviar pedido por WhatsApp
              </button>
              {!business?.whatsapp && (
                <p className="mt-2 text-center text-xs text-red-500">
                  Este negocio no tiene WhatsApp configurado.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
