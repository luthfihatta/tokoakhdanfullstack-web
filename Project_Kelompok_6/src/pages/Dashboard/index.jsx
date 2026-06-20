import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../../utils/api';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/dashboard');
        setDashboardData(response.data.data);
      } catch (error) {
        console.error('Gagal memuat data dashboard', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading) {
    return <div className="text-center py-10 font-medium text-gray-500">Menyinkronkan data toko...</div>;
  }

  // 1. Pemetaan Data Grafik Pendapatan
  const chartData = dashboardData?.analisis_pendapatan?.map(item => {
    const dateObj = new Date(item.tanggal);
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    return {
      name: days[dateObj.getDay()],
      value: item.total_pendapatan
    };
  }).reverse() || []; // Reverse agar berurutan dari lama ke terbaru

  // 2. Pemetaan Riwayat Transaksi Terakhir
  const recentTransactions = dashboardData?.transaksi_terakhir?.map(trx => {
    const dateObj = new Date(trx.tanggal_transaksi);
    return {
      id: trx.id,
      noTransaksi: trx.no_invoice,
      waktu: dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      total: trx.total_harga,
      status: 'Berhasil'
    };
  }) || [];

  // 3. Pemetaan Stok Menipis (Asumsi minimal stok adalah 10 untuk progress bar)
  const lowStock = dashboardData?.stok_menipis?.map(item => {
    const batasMinimal = 10;
    const persentase = item.stok === 0 ? 0 : Math.min((item.stok / batasMinimal) * 100, 100);
    return {
      id: item.id,
      name: item.nama_barang,
      minimal: batasMinimal,
      sisa: item.stok,
      percent: persentase
    };
  }) || [];

  // 4. Mengambil Jadwal Supplier Terdekat
  const closestSupplier = dashboardData?.jadwal_sales?.[0];
  const supplierText = closestSupplier 
    ? `${closestSupplier.nama_perusahaan} - ${new Date(closestSupplier.tanggal_kedatangan).toLocaleDateString('id-ID')}`
    : 'Belum ada jadwal terdekat';

  return (
    <div className="flex flex-col gap-6 pb-10 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Ringkasan Operasional</h2>
      </div>

      {/* --- KARTU ATAS (2 KOLOM) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Kartu Laba Bersih */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-600 mb-4">Estimasi Laba Bersih</p>
          <h3 className="text-3xl font-bold text-emerald-500 mb-1">
            Rp {dashboardData?.estimasi_laba_bersih_hari_ini?.toLocaleString('id-ID') || 0}
          </h3>
          <p className="text-xs text-gray-500">Keuntungan hari ini</p>
        </div>

        {/* Kartu Jadwal Supplier */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-600 mb-4">Jadwal Kedatangan Supplier</p>
          <h3 className="text-2xl font-bold text-orange-500 mb-1">{supplierText}</h3>
          <p className="text-xs text-gray-500">Cek stok dari {closestSupplier?.nama_perusahaan || 'Supplier'}</p>
        </div>
      </div>

      {/* --- KONTEN BAWAH (GRAFIK & STOK) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* KIRI (Analisis & Transaksi Terakhir) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Analisis Pendapatan */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm h-80 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-medium text-gray-800">Analisis Pendapatan</h3>
              <span className="bg-indigo-50 text-indigo-500 text-xs px-3 py-1.5 rounded-lg font-medium">7 Hari Terakhir</span>
            </div>
            <div className="flex-1 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={true} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} stroke="#e5e7eb" />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} tickFormatter={(val) => `Rp${val/1000}k`} width={60} />
                  <Tooltip formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`} />
                  <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Data Transaksi Terakhir */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-medium text-gray-800">Data Transaksi Terakhir</h3>
              <span className="bg-indigo-50 text-indigo-500 text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer hover:bg-indigo-100 transition">Lihat Semua</span>
            </div>
            
            <div className="flex flex-col gap-3">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((trx) => (
                  <div key={trx.id} className="flex justify-between items-center p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-gray-800">{trx.noTransaksi}</span>
                      <span className="text-xs text-gray-500">{trx.waktu}</span>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <span className="text-sm font-bold text-emerald-600">
                        + Rp {trx.total.toLocaleString('id-ID')}
                      </span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded mt-1 font-medium">
                        {trx.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-sm text-gray-400">Belum ada transaksi hari ini</div>
              )}
            </div>
          </div>

        </div>

        {/* KANAN (Stok Menipis) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col h-full">
          <h3 className="text-lg font-bold text-rose-500 mb-6">! Stok Menipis</h3>
          <p className="text-xs text-gray-500 mb-4 border-b border-gray-100 pb-2">Segera restock barang</p>
          
          <div className="flex flex-col gap-4 flex-1">
            {lowStock.length > 0 ? (
              lowStock.map((item) => (
                <div key={item.id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-gray-800 line-clamp-1">{item.name}</span>
                    <span className="bg-rose-50 text-rose-500 text-[10px] px-2 py-0.5 rounded font-bold">{item.sisa} Sisa</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-100 h-1.5 rounded-full mb-2">
                    <div className="bg-rose-500 h-1.5 rounded-full" style={{ width: `${item.percent}%` }}></div>
                  </div>
                  <p className="text-[10px] text-gray-400">Batas minimal: {item.minimal} Item</p>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-sm text-gray-400">Stok barang dalam kondisi aman</div>
            )}
          </div>

          <a href="/barang" className="w-full bg-gray-200 text-rose-500 font-bold py-3 rounded-lg mt-4 text-sm hover:bg-gray-300 transition text-center block">
            Cek Stok Barang
          </a>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;