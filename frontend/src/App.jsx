import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { SettingsProvider } from './hooks/useSettings';
import { isAdminSubdomain, isPublicOnlyBuild } from './utils/adminRouting';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ServicesPage from './pages/ServicesPage';
import IndustriesPage from './pages/IndustriesPage';
import ProjectsPage from './pages/ProjectsPage';
import ClientsPage from './pages/ClientsPage';
import QualityPage from './pages/QualityPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminMarketingPage from './pages/admin/AdminMarketingPage';
import AdminEnquiriesPage from './pages/admin/AdminEnquiriesPage';
import AdminContentPage from './pages/admin/AdminContentPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  const adminSubdomain = isAdminSubdomain();
  const publicOnly = isPublicOnlyBuild();

  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <Routes>
            {adminSubdomain ? (
              <>
                <Route path="/login" element={<AdminLoginPage />} />
                <Route path="/admin/login" element={<Navigate to="/login" replace />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="marketing" element={<AdminMarketingPage />} />
                  <Route path="enquiries" element={<AdminEnquiriesPage />} />
                  <Route path="content" element={<AdminContentPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
                <Route path="/admin/*" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            ) : (
              <>
                {/* Public Corporate Website Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/industries" element={<IndustriesPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/clients" element={<ClientsPage />} />
                  <Route path="/quality" element={<QualityPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {!publicOnly && (
                  <>
                    {/* Separate Admin Login */}
                    <Route path="/admin/login" element={<AdminLoginPage />} />

                    {/* Protected Admin Dashboard Routes */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute>
                          <AdminLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<AdminDashboardPage />} />
                      <Route path="products" element={<AdminProductsPage />} />
                      <Route path="categories" element={<AdminCategoriesPage />} />
                      <Route path="marketing" element={<AdminMarketingPage />} />
                      <Route path="enquiries" element={<AdminEnquiriesPage />} />
                      <Route path="content" element={<AdminContentPage />} />
                      <Route path="settings" element={<AdminSettingsPage />} />
                      <Route path="*" element={<Navigate to="/admin" replace />} />
                    </Route>
                  </>
                )}
              </>
            )}
          </Routes>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
