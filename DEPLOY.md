# Deploy en Render + emails con Resend

## Render (Static Site) 

El archivo [`render.yaml`](./render.yaml) configura el deploy automático.

### 1. Subir el repo a GitHub

```bash
cd c:\webdev\saas
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git branch -M main
git push -u origin main
```

### 2. Crear el servicio en Render

1. [Render Dashboard](https://dashboard.render.com) → **New → Blueprint**
2. Conecta el repositorio de GitHub
3. Render detecta `render.yaml` automáticamente
4. Al crear, pega estas variables de entorno:

| Variable | Valor |
|----------|-------|
| `VITE_SUPABASE_URL` | `https://TU_PROYECTO.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Tu anon key o publishable key de Supabase |

5. Espera el deploy y copia la URL (ej. `https://catalogoya.onrender.com`)

### 3. Configurar Supabase Auth (post-deploy)

Supabase Dashboard → **Authentication → URL Configuration**:

- **Site URL**: `https://TU_APP.onrender.com`
- **Redirect URLs** (añadir):
  - `https://TU_APP.onrender.com/**`
  - `https://TU_APP.onrender.com/dashboard`
  - `https://TU_APP.onrender.com/onboarding`

### Enlaces para owners (landing futura)

- Sign up: `https://TU_APP.onrender.com/signup`
- Login: `https://TU_APP.onrender.com/login`
- Catálogo público: `https://TU_APP.onrender.com/{slug}`

---

## Resend (emails al completar onboarding)

La Edge Function `notify_onboarding_complete` envía:
- Email al **owner** (“Tu catálogo fue creado”)
- Email al **admin** (tú) con datos del nuevo negocio

Si faltan secrets, la función falla pero **el onboarding no se bloquea**.

### Paso 1 — Cuenta y API key en Resend

1. Regístrate en [resend.com](https://resend.com)
2. Dashboard → **API Keys** → **Create API Key**
3. Copia la key (empieza con `re_...`)

### Paso 2 — Remitente (FROM_EMAIL)

Resend exige un remitente verificado.

**Pruebas rápidas:**
- Usa `CatalogoYa <onboarding@resend.dev>`
- En plan free, los envíos de prueba suelen ir solo al email de tu cuenta Resend

**Producción (recomendado):**
1. Resend → **Domains** → Add Domain
2. Agrega los registros DNS (SPF, DKIM) que Resend indica
3. Espera verificación
4. Usa: `CatalogoYa <onboarding@tudominio.com>`

> Si no defines `FROM_EMAIL`, la función usa `CatalogoYa <onboarding@catalogoya.app>` por defecto, que **fallará** si ese dominio no está verificado en Resend.

### Paso 3 — Secrets en Supabase

Supabase Dashboard → tu proyecto → **Edge Functions → Secrets**

| Secret | Descripción | Ejemplo |
|--------|-------------|---------|
| `RESEND_API_KEY` | API key de Resend | `re_xxxxxxxx` |
| `ADMIN_NOTIFY_EMAIL` | Tu correo (avisos de nuevos owners) | `tu@email.com` |
| `FROM_EMAIL` | Remitente verificado | `CatalogoYa <onboarding@resend.dev>` |

**Alternativa con Supabase CLI:**

```bash
supabase secrets set RESEND_API_KEY=re_xxxx ADMIN_NOTIFY_EMAIL=tu@email.com FROM_EMAIL="CatalogoYa <onboarding@resend.dev>"
```

### Paso 4 — Verificar

1. Ve a tu app → `/signup` → crea cuenta → completa onboarding
2. Revisa bandeja del owner y la tuya (`ADMIN_NOTIFY_EMAIL`)
3. Si falla: Supabase → **Edge Functions → notify_onboarding_complete → Logs**

---

## Suspender / reactivar un cliente (Supabase)

Supabase → **Table Editor** → tabla `businesses`:

- **Suspender**: `is_active` = `false` (oculta catálogo + bloquea admin)
- **Reactivar**: `is_active` = `true`
