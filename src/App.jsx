import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import Footer from './components/Footer';
import { MobileNavigation } from './components/Navigation';
import ProtectedRoute from './components/ProtectedRoute';
import { Loading } from './components/Status';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { SettingsProvider } from './context/SettingsContext';
import Home from './pages/Home';

const WordPage = lazy(() => import('./pages/WordPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const Browse = lazy(() => import('./pages/Browse'));
const Library = lazy(() => import('./pages/Library'));
const UserProfile = lazy(() => import('./pages/UserProfile'));
const Login = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.Register })));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const WordManagement = lazy(() => import('./pages/admin/WordManagement'));
const WordEditor = lazy(() => import('./pages/admin/WordEditor'));
const CategoryManagement = lazy(() => import('./pages/admin/CategoryManagement'));
const NotFound = lazy(() => import('./pages/NotFound'));
const info = (name) => lazy(() => import('./pages/InfoPages').then((m) => ({ default: m[name] })));
const About = info('About');
const Contact = info('Contact');
const Privacy = info('Privacy');
const Terms = info('Terms');

// Remounts on navigation so each page fades in; also scrolls to the top or to a #hash.
function Page({ children }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <main id="main" className={`content ${pathname.startsWith('/admin') ? 'is-wide' : ''}`}>
      <div key={pathname} className="page-enter">{children}</div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <LibraryProvider>
            <div className="app">
              <a href="#main" className="skip-link">Skip to content</a>
              <Header />
              <Page>
                <Suspense fallback={<Loading variant="spinner" />}>
                  <Routes>
                    <Route index element={<Home />} />
                    <Route path="words/:slug" element={<WordPage />} />
                    <Route path="search" element={<SearchPage />} />
                    <Route path="browse" element={<Browse />} />
                    <Route path="categories/:slug" element={<Browse />} />
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />
                    <Route path="about" element={<About />} />
                    <Route path="contact" element={<Contact />} />
                    <Route path="privacy" element={<Privacy />} />
                    <Route path="terms" element={<Terms />} />
                    <Route path="favorites" element={<Navigate to="/library?tab=favorites" replace />} />
                    <Route path="settings" element={<Navigate to="/profile#settings" replace />} />
                    <Route element={<ProtectedRoute />}>
                      <Route path="library" element={<Library />} />
                      <Route path="profile" element={<UserProfile />} />
                    </Route>
                    <Route path="admin" element={<ProtectedRoute adminOnly />}>
                      <Route element={<AdminLayout />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="words" element={<WordManagement />} />
                        <Route path="words/new" element={<WordEditor />} />
                        <Route path="words/:id" element={<WordEditor />} />
                        <Route path="categories" element={<CategoryManagement />} />
                      </Route>
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </Page>
              <Footer />
            </div>
            <MobileNavigation />
            <Toaster
              position="top-center"
              gutter={10}
              toastOptions={{
                className: 'toast',
                duration: 3000,
                success: { iconTheme: { primary: '#4f46e5', secondary: '#ffffff' } },
                error: { iconTheme: { primary: '#dc2626', secondary: '#ffffff' } },
              }}
            />
          </LibraryProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
