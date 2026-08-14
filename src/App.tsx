import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import InvoiceForm from './components/Invoice/InvoiceForm';
import InvoiceHistory from './components/History/InvoiceHistory';
import SettingsPage from './components/Settings/SettingsPage';
import LoginPage from './components/Auth/LoginPage';
import ManageAccountPage from './components/Auth/ManageAccountPage';

function ProtectedRoutes() {
  const { session } = useAuth();
  
  if (!session) {
    return <LoginPage />;
  }
  
  return <Layout />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '14px',
                  borderRadius: '12px',
                  padding: '12px 16px',
                },
                success: {
                  iconTheme: {
                    primary: '#10b981',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
            <Routes>
              <Route element={<ProtectedRoutes />}>
                <Route path="/" element={<InvoiceForm />} />
                <Route path="/invoice/:id" element={<InvoiceForm />} />
                <Route path="/history" element={<InvoiceHistory />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/manage-account" element={<ManageAccountPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
