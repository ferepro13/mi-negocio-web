/// <reference path="../deno.d.ts" />
import "jsr:@supabase/functions-js/edge-runtime.d.ts"

interface OnboardingNotifyPayload {
  owner_email?: string
  owner_phone?: string
  business_name?: string
  business_slug?: string
  business_whatsapp?: string
  origin?: string
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      Connection: "keep-alive",
    },
  })
}

async function sendResendEmail(params: { 
  apiKey: string
  from: string
  to: string
  subject: string
  html: string
}) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Resend error (${res.status}): ${text || res.statusText}`)
  }

  return await res.json().catch(() => ({}))
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405)
  }

  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || ""
  const ADMIN_NOTIFY_EMAIL = Deno.env.get("ADMIN_NOTIFY_EMAIL") || ""
  const FROM_EMAIL =
    Deno.env.get("FROM_EMAIL") || "CatalogoYa <onboarding@resend.dev>"

  if (!RESEND_API_KEY) return jsonResponse({ error: "Missing RESEND_API_KEY" }, 500)
  if (!ADMIN_NOTIFY_EMAIL) return jsonResponse({ error: "Missing ADMIN_NOTIFY_EMAIL" }, 500)

  let payload: OnboardingNotifyPayload
  try {
    payload = await req.json()
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400)
  }

  const ownerEmail = String(payload.owner_email || "").trim()
  const ownerPhone = String(payload.owner_phone || "").trim()
  const businessName = String(payload.business_name || "").trim()
  const businessSlug = String(payload.business_slug || "").trim()
  const businessWhatsapp = String(payload.business_whatsapp || "").trim()

  if (!ownerEmail || !businessName || !businessSlug) {
    return jsonResponse({ error: "Missing required fields" }, 400)
  }

  const publicUrl = `${payload.origin || "https://example.com"}/${businessSlug}`.replace(/\/+$/, "")

  const ownerHtml = `
    <div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial">
      <h2>Tu catálogo ya está listo</h2>
      <p>Negocio: <strong>${businessName}</strong></p>
      <p>URL pública: <a href="${publicUrl}">${publicUrl}</a></p>
      <p>Ya puedes entrar al panel para agregar productos y categorías.</p>
      <hr />
      <p style="color:#666;font-size:12px">Si no solicitaste esta cuenta, ignora este email.</p>
    </div>
  `

  const adminHtml = `
    <div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial">
      <h2>Nuevo onboarding completado</h2>
      <p>Negocio: <strong>${businessName}</strong></p>
      <p>Slug: <strong>/${businessSlug}</strong></p>
      <p>Email owner: <strong>${ownerEmail}</strong></p>
      <p>Teléfono owner: <strong>${ownerPhone || "-"}</strong></p>
      <p>WhatsApp negocio: <strong>${businessWhatsapp || "-"}</strong></p>
      <p>URL pública: <a href="${publicUrl}">${publicUrl}</a></p>
    </div>
  `

  try {
    await Promise.all([
      sendResendEmail({
        apiKey: RESEND_API_KEY,
        from: FROM_EMAIL,
        to: ownerEmail,
        subject: "Tu catálogo fue creado",
        html: ownerHtml,
      }),
      sendResendEmail({
        apiKey: RESEND_API_KEY,
        from: FROM_EMAIL,
        to: ADMIN_NOTIFY_EMAIL,
        subject: `Nuevo negocio: ${businessName}`,
        html: adminHtml,
      }),
    ])

    return jsonResponse({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send email"
    return jsonResponse({ error: message }, 500)
  }
})
