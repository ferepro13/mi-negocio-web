// se importa SettingsPage de 'routes/admin/SettingsPage.jsx'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute.jsx'
import { AdminLayout } from '../layouts/AdminLayout.jsx'
import { AuthLayout } from '../layouts/AuthLayout.jsx'
import { PublicLayout } from '../layouts/PublicLayout.jsx'
import { CategoriesPage } from '../routes/admin/CategoriesPage.jsx'
import { DashboardPage } from '../routes/admin/DashboardPage.jsx'
import { OnboardingPage } from '../routes/admin/OnboardingPage.jsx'
import { ProductsPage } from '../routes/admin/ProductsPage.jsx'
import { SettingsPage } from '../routes/admin/SettingsPage.jsx'
import { CatalogPage } from '../routes/public/CatalogPage.jsx'
import { LoginPage } from '../routes/public/LoginPage.jsx'
import { ProductDetailPage } from '../routes/public/ProductDetailPage.jsx'
import { SignupPage } from '../routes/public/SignupPage.jsx'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="/:slug" element={<CatalogPage />} />
          <Route path="/:slug/p/:id" element={<ProductDetailPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/categories" element={<CategoriesPage />} />
          <Route path="/dashboard/products" element={<ProductsPage />} />
          {/* se agrega ruta de configuración del negocio */}
          <Route path="/dashboard/settings" element={<SettingsPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
