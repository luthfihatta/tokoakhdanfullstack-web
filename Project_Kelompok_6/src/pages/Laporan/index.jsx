import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const Laporan = () => {
  const [laporanData, setLaporanData] = useState(null);
  const [jumlahSetoran, setJumlahSetoran] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchLaporan = async () => {
    try {
      const response = await api.get('/laporan');
      setLaporanData(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLaporan();
  }, []);

  const handleSetoran = async (e) => {
    e.preventDefault();
    if (parseInt(jumlahSetoran) > laporanData?.keuntungan_bersih) {
      return alert('Jumlah dana setoran melebihi sisa laba bersih aktif!');
    }

    try {
      await api.post('/laporan/setoran', { jumlah: parseInt(jumlahSetoran) });
      alert('Dana setoran berhasil dialokasikan ke brankas simpanan aman!');
      setJumlahSetoran('');
      fetchLaporan();
    } catch (error) {
      alert('Gagal mengamankan dana setoran harian.');
    }
  };

  if (isLoading) return <div className="text-center py-12 text-xs text-gray-400 font-medium">Menghitung pembukuan...</div>;

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto text-xs">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Laporan Keuangan</h2>
      </div>
      
      {/* Kartu Finansial */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <span className="font-bold text-gray-400 uppercase tracking-wide block mb-1">Total Pendapatan</span>
          <h2 className="text-2xl font-black text-gray-800">Rp {laporanData?.total_pendapatan?.toLocaleString('id-ID') || 0}</h2>
        </div>
        <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <span className="font-bold text-gray-400 uppercase tracking-wide block mb-1">Alokasi Kas Pokok Modal</span>
          <h2 className="text-2xl font-black text-orange-500">Rp {laporanData?.estimasi_kas_modal?.toLocaleString('id-ID') || 0}</h2>
        </div>
        <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <span className="font-bold text-gray-400 uppercase tracking-wide block mb-1">Sisa Keuntungan Bersih</span>
          <h2 className="text-2xl font-black text-emerald-500">Rp {laporanData?.keuntungan_bersih?.toLocaleString('id-ID') || 0}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Aksi Brankas */}
        <div className="bg-white p-6 border border-gray-200 rounded-2xl shadow-sm lg:col-span-1">
          <h3 className="font-bold text-gray-800 text-sm mb-1">Sisihkan Setoran</h3>
          <p className="text-[11px] text-gray-400 mb-4 leading-relaxed">Amankan laba bersih toko untuk dipindahkan langsung ke dana simpanan tabungan pribadi.</p>
          <form onSubmit={handleSetoran} className="space-y-3">
            <input 
              type="number" 
              required
              value={jumlahSetoran}
              onChange={(e) => setJumlahSetoran(e.target.value)}
              placeholder="Nominal Rp..." 
              className="w-full px-4 py-2.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-[#283583] bg-gray-50/50 font-bold"
            />
            <button type="submit" className="w-full bg-[#283583] text-white text-xs py-2.5 rounded-xl font-bold hover:bg-opacity-95 transition-colors">
              Pindahkan Ke Brankas
            </button>
          </form>
        </div>

        {/* Status Tabungan */}
        <div className="bg-[#283583] p-6 rounded-2xl text-white lg:col-span-2 flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div>
            <h3 className="font-bold text-base text-cyan-400">Brankas Utama Toko Akhdan</h3>
            <p className="text-[11px] text-gray-200 opacity-80 mt-1">Akumulasi dana bersih yang berhasil diamankan dari potongan operasional.</p>
          </div>
          <div className="mt-6 lg:mt-0">
            <span className="text-[10px] text-gray-300 uppercase tracking-wide block">Total Simpanan Aman Sekarang:</span>
            <h2 className="text-4xl font-black text-white mt-1">Rp {laporanData?.dana_tabungan_setoran?.toLocaleString('id-ID') || 0}</h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Laporan;