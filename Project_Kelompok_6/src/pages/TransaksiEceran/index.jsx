import React, { useState } from 'react';
import api from '../../utils/api';

const TransaksiEceran = () => {
  const [totalHarga, setTotalHarga] = useState('');
  const [jumlahBayar, setJumlahBayar] = useState('');
  const [catatan, setCatatan] = useState('');

  const kembalian = jumlahBayar && totalHarga ? jumlahBayar - totalHarga : 0;

  const handleSimpan = async (e) => {
    e.preventDefault();
    if (kembalian < 0) return alert('Uang pembayaran kurang!');

    try {
      const response = await api.post('/transaksi', {
        tipe_transaksi: 'eceran',
        jumlah_bayar: parseInt(jumlahBayar),
        total_harga_eceran: parseInt(totalHarga),
        catatan: catatan
      });
      alert(`Transaksi Eceran Sukses!\nKembalian: Rp ${response.data.kembalian.toLocaleString('id-ID')}`);
      setTotalHarga('');
      setJumlahBayar('');
      setCatatan('');
    } catch (error) {
      alert('Gagal memproses transaksi eceran.');
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 md:p-8 border border-gray-200 rounded-2xl shadow-sm">
      <div className="border-b border-gray-100 pb-4 mb-6">
        <h3 className="text-lg font-bold text-gray-800">Transaksi Eceran (Produk Titipan)</h3>
        <p className="text-xs text-gray-400 mt-0.5">Catat penjualan item titipan non-inventaris tanpa memotong kuantitas stok barang.</p>
      </div>

      <form onSubmit={handleSimpan} className="space-y-4 text-xs">
        <div>
          <label className="font-semibold text-gray-600 block mb-1">Total Belanja (Rp)</label>
          <input 
            type="number" 
            required 
            value={totalHarga}
            onChange={(e) => setTotalHarga(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-[#283583] bg-gray-50/50 font-bold text-gray-800" 
            placeholder="0"
          />
        </div>
        <div>
          <label className="font-semibold text-gray-600 block mb-1">Uang Diterima Kasir (Rp)</label>
          <input 
            type="number" 
            required 
            value={jumlahBayar}
            onChange={(e) => setJumlahBayar(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-[#283583] bg-gray-50/50 font-bold text-gray-800" 
            placeholder="0"
          />
        </div>
        <div>
          <label className="font-semibold text-gray-600 block mb-1">Rincian Barang / Catatan</label>
          <textarea 
            required
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-[#283583] bg-gray-50/50 h-24 resize-none text-gray-700" 
            placeholder="Tulis detail item belanja... (Contoh: Gorengan tempe 4, kue basah 2)"
          />
        </div>
        <div className="bg-gray-50 p-4 rounded-xl flex justify-between font-bold border border-gray-100 text-gray-700">
          <span>Uang Kembalian Kas:</span>
          <span className={kembalian < 0 ? 'text-rose-500' : 'text-emerald-600'}>
            Rp {kembalian.toLocaleString('id-ID')}
          </span>
        </div>
        <button type="submit" className="w-full bg-[#283583] text-white py-3 rounded-xl font-bold text-xs hover:bg-opacity-95 transition-colors">
          Simpan Transaksi Eceran
        </button>
      </form>
    </div>
  );
};

export default TransaksiEceran;