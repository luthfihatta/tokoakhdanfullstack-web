import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const TransaksiPoS = () => {
  const [barangList, setBarangList] = useState([]);
  const [keranjang, setKeranjang] = useState([]);
  const [jumlahBayar, setJumlahBayar] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadBarang = async () => {
      try {
        const response = await api.get('/barang');
        setBarangList(response.data.data);
      } catch (error) {
        console.error('Gagal mengambil data barang:', error);
      }
    };
    loadBarang();
  }, []);

  const tambahKeKeranjang = (barang) => {
    const eksis = keranjang.find((item) => item.barang_id === barang.id);
    if (eksis) {
      if (eksis.jumlah_beli >= barang.stok) {
        alert('Stok produk di toko sudah habis / tidak mencukupi!');
        return;
      }
      setKeranjang(keranjang.map((item) =>
        item.barang_id === barang.id ? { ...item, jumlah_beli: item.jumlah_beli + 1 } : item
      ));
    } else {
      if (barang.stok < 1) {
        alert('Stok produk kosong!');
        return;
      }
      setKeranjang([...keranjang, { barang_id: barang.id, nama_barang: barang.nama_barang, harga_satuan: barang.harga_jual, jumlah_beli: 1 }]);
    }
  };

  const totalHarga = keranjang.reduce((sum, item) => sum + (item.harga_satuan * item.jumlah_beli), 0);
  const kembalian = jumlahBayar ? jumlahBayar - totalHarga : 0;

  const handleBayar = async (e) => {
    e.preventDefault();
    if (keranjang.length === 0) return alert('Keranjang belanja masih kosong!');
    if (kembalian < 0) return alert('Uang tunai pembayaran tidak mencukupi!');

    try {
      const response = await api.post('/transaksi', {
        tipe_transaksi: 'pos',
        jumlah_bayar: parseInt(jumlahBayar),
        items: keranjang
      });
      alert(`Transaksi Berhasil!\n\nNo Invoice: ${response.data.no_invoice}\nKembalian: Rp ${response.data.kembalian.toLocaleString('id-ID')}`);
      
      // Reset State
      setKeranjang([]);
      setJumlahBayar('');
      
      // Ambil ulang data barang untuk memperbarui tampilan stok terbaru
      const refresh = await api.get('/barang');
      setBarangList(refresh.data.data);
    } catch (error) {
      alert(error.response?.data?.error || error.response?.data?.message || 'Gagal menyimpan transaksi PoS.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
      {/* Kolom Kiri: Katalog Produk */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="bg-white p-4 border border-gray-200 rounded-2xl shadow-sm">
          <input 
            type="text" 
            placeholder="Cari produk kelontong di sini..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:border-[#283583]"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 overflow-y-auto max-h-[calc(100vh-240px)] pr-1">
          {barangList.filter(b => b.nama_barang.toLowerCase().includes(search.toLowerCase())).map((barang) => (
            <div 
              key={barang.id} 
              onClick={() => tambahKeKeranjang(barang)}
              className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm cursor-pointer hover:border-[#283583] hover:shadow transition flex flex-col justify-between min-h-[120px]"
            >
              <div>
                <h4 className="font-bold text-gray-800 text-xs line-clamp-2 min-h-[32px]">{barang.nama_barang}</h4>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">Sisa Stok: {barang.stok}</p>
              </div>
              <p className="text-indigo-600 font-bold text-sm mt-3">Rp {barang.harga_jual.toLocaleString('id-ID')}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Kolom Kanan: Billing / Kasir */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-[calc(100vh-140px)]">
        <div>
          <h3 className="font-bold text-sm text-gray-800 border-b pb-3 mb-4">Keranjang Penjualan (PoS)</h3>
          <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-420px)] text-xs">
            {keranjang.length > 0 ? (
              keranjang.map((item) => (
                <div key={item.barang_id} className="flex justify-between items-center border-b border-gray-50 pb-2">
                  <div>
                    <p className="font-semibold text-gray-800">{item.nama_barang}</p>
                    <p className="text-[10px] text-gray-400">{item.jumlah_beli} x Rp {item.harga_satuan.toLocaleString('id-ID')}</p>
                  </div>
                  <p className="font-bold text-gray-700">Rp {(item.harga_satuan * item.jumlah_beli).toLocaleString('id-ID')}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-10 font-medium">Belum ada item dipilih</p>
            )}
          </div>
        </div>

        <form onSubmit={handleBayar} className="border-t pt-4 space-y-4">
          <div className="flex justify-between font-bold text-sm text-gray-800">
            <span>Total Tagihan:</span>
            <span className="text-indigo-600 text-base">Rp {totalHarga.toLocaleString('id-ID')}</span>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase tracking-wide">Uang Diterima (Tunai)</label>
            <input 
              type="number" 
              required
              value={jumlahBayar}
              onChange={(e) => setJumlahBayar(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#283583] font-bold"
              placeholder="0"
            />
          </div>
          <div className="flex justify-between text-xs font-semibold text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
            <span>Kembalian:</span>
            <span className={`font-bold ${kembalian < 0 ? 'text-rose-500' : 'text-gray-900'}`}>
              Rp {kembalian.toLocaleString('id-ID')}
            </span>
          </div>
          <button type="submit" className="w-full bg-[#283583] text-white py-3 rounded-xl text-xs font-bold hover:bg-opacity-95 transition-colors shadow">
            Proses Transaksi
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransaksiPoS;