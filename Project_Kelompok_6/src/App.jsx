import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './Layouts/AuthLayout';
import MainLayout from './Layouts/MainLayout';

// Penerapan Lazy Loading untuk performa optimal
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Barang = lazy(() => import('./pages/Barang'));
const TransaksiPoS = lazy(() => import('./pages/TransaksiPoS'));
const TransaksiEceran = lazy(() => import('./pages/TransaksiEceran'));
const Sales = lazy(() => import('./pages/Sales'));
const Laporan = lazy(() => import('./pages/Laporan'));

function App() {
  return (
    <Router>
      {/* Suspense menangani state loading transisi antar halaman */}
      <Suspense fallback={
        <div className="flex h-screen items-center justify-center bg-gray-50">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
        </div>
      }>
        <Routes>
          {/* Rute Otentikasi */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Rute Utama Aplikasi (Memerlukan Login) */}
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/barang" element={<Barang />} />
            <Route path="/transaksi/pos" element={<TransaksiPoS />} />
            <Route path="/transaksi/eceran" element={<TransaksiEceran />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/laporan" element={<Laporan />} />
          </Route>

          {/* Pengalihan Rute Default */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;