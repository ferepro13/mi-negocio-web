function cleanPhone(input = '') {
  return input.replace(/[^\d]/g, '')
}

export function buildWhatsAppLink({ phone, text }) {
  const phoneValue = cleanPhone(phone)
  const encodedText = encodeURIComponent(text ?? '')
  return `https://wa.me/${phoneValue}?text=${encodedText}`
}

export function buildProductInquiryMessage({ productName, price, businessName }) {
  const priceText = price != null ? ` ($${Number(price).toFixed(2)})` : ''
  return `Hola! Me interesa "${productName}"${priceText} del catalogo de ${businessName}.`
}

/**
 * Construye un mensaje de pedido completo desde el carrito.
 * @param {Object} params
 * @param {Array} params.items - Array de { productId, name, price, quantity }
 * @param {string} params.businessName - Nombre del negocio
 * @returns {string} Mensaje formateado del pedido
 */
export function buildCartMessage({ items, businessName }) {
  if (!items || items.length === 0) {
    return `Hola! Me interesa ver el catalogo de ${businessName}.`
  }

  const header = `🛒 *PEDIDO - ${businessName}*\n`
  const divider = '─────────────────────\n'

  let total = 0
  const itemLines = items.map((item, index) => {
    const subtotal = (item.price ?? 0) * item.quantity
    total += subtotal
    const priceText = item.price != null ? `$${Number(item.price).toFixed(2)}` : 'Consultar'
    const subtotalText = `$${subtotal.toFixed(2)}`
    return `${index + 1}. *${item.name}*\n   Cantidad: ${item.quantity} × ${priceText} = ${subtotalText}`
  })

  const totalLine = `\n─────────────────────\n*TOTAL: $${total.toFixed(2)}*\n`
  const footer = `\nQuedo atento. Gracias!`

  return header + divider + itemLines.join('\n\n') + totalLine + footer
}
