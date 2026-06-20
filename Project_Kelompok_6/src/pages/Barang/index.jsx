import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const Barang = () => {
  const [barangList, setBarangList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [supplierList, setSupplierList] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // --- STATE MODAL UTAMA (TAMBAH/EDIT) ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  // State untuk menyimpan harga lama (Untuk fitur Alert Harga Jual Sprint 3)
  const [originalModal, setOriginalModal] = useState(0);

  const [form, setForm] = useState({
    nama_barang: '',
    kategori_id: '',
    supplier_id: '',
    harga_modal: '',
    harga_jual: '',
    stok: '0'
  });

  // --- STATE MODAL KOREKSI STOK (SPRINT 3) ---
  const [isKoreksiOpen, setIsKoreksiOpen] = useState(false);
  const [koreksiData, setKoreksiData] = useState({ id: null, nama: '', stok_baru: '' });

  const fetchData = async () => {
    try {
      const [resBarang, resKategori, resSupplier] = await Promise.all([
        api.get('/barang'),
        api.get('/kategori'),
        api.get('/supplier')
      ]);
      setBarangList(resBarang.data.data);
      setKategoriList(resKategori.data.data);
      setSupplierList(resSupplier.data.data);
    } catch (error) {
      console.error('Gagal memuat data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- HANDLER MODAL UTAMA ---
  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setForm({ nama_barang: '', kategori_id: '', supplier_id: '', harga_modal: '', harga_jual: '', stok: '0' });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (barang) => {
    setIsEditMode(true);
    setCurrentId(barang.id);
    setOriginalModal(barang.harga_modal); // Simpan harga modal lama
    setForm({
      nama_barang: barang.nama_barang,
      kategori_id: barang.kategori_id,
      supplier_id: barang.supplier_id,
      harga_modal: barang.harga_modal,
      harga_jual: barang.harga_jual,
      stok: barang.stok // Stok dikirim ke API, tapi inputnya didisable di UI
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let finalHargaJual = parseInt(form.harga_jual);

    // Validasi dasar
    if (finalHargaJual < parseInt(form.harga_modal)) {
      alert('Harga jual tidak boleh lebih kecil dari harga modal pokok!');
      return;
    }

    // =================================================================
    // FITUR SPRINT 3: ALERT REKOMENDASI HARGA JUAL (US-02)
    // =================================================================
    if (isEditMode && parseInt(form.harga_modal) > originalModal) {
      // Jika harga modal naik, buat rekomendasi (Margin Kak Ica biasanya Rp1.000)
      const rekomendasi = parseInt(form.harga_modal) + 1000;
      
      // Jika user belum menaikkan harga jual melampaui rekomendasi, munculkan alert
      if (finalHargaJual < rekomendasi) {
        const setuju = window.confirm(
          `Harga modal baru lebih tinggi dari sebelumnya.\nSistem merekomendasikan penyesuaian harga jual menjadi Rp ${rekomendasi.toLocaleString('id-ID')} (Sesuai margin ideal Rp 1.000).\n\nKlik 'OK' untuk menerapkan rekomendasi otomatis, atau 'Cancel' untuk tetap menyimpan dengan harga jual Rp ${finalHargaJual.toLocaleString('id-ID')}.`
        );
        
        if (setuju) {
          finalHargaJual = rekomendasi; // Terapkan harga rekomendasi
        }
      }
    }

    const payload = { ...form, harga_jual: finalHargaJual };

    try {
      if (isEditMode) {
        await api.put(`/barang/${currentId}`, payload);
        alert('Data barang sukses diperbarui!');
      } else {
        await api.post('/barang', payload);
        alert('Barang baru sukses ditambahkan!');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Terjadi kesalahan pemrosesan data.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus produk kelontong ini?')) {
      try {
        await api.delete(`/barang/${id}`);
        alert('Produk berhasil dihapus.');
        fetchData();
      } catch (error) {
        alert('Gagal menghapus produk.');
      }
    }
  };

  // =================================================================
  // FITUR SPRINT 3: KOREKSI STOK (US-09)
  // =================================================================
  const handleOpenKoreksi = (barang) => {
    setKoreksiData({ id: barang.id, nama: barang.nama_barang, stok_baru: barang.stok });
    setIsKoreksiOpen(true);
  };

  const handleKoreksiSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/barang/${koreksiData.id}/koreksi-stok`, { stok_baru: parseInt(koreksiData.stok_baru) });
      alert('Koreksi stok berhasil disimpan!');
      setIsKoreksiOpen(false);
      fetchData();
    } catch (error) {
      alert('Gagal melakukan koreksi stok.');
    }
  };

  const filteredBarang = barangList.filter((item) =>
    item.nama_barang.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <div className="text-center py-10 text-sm text-gray-500 font-medium">Sinkronisasi data inventaris...</div>;

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto text-xs">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Manajemen Barang & Persediaan</h2>
        <button 
          onClick={handleOpenAddModal}
          className="bg-[#283583] text-white px-4 py-2.5 rounded-xl font-bold hover:bg-opacity-90 transition shadow-md"
        >
          + Tambah Barang Baru
        </button>
      </div>

      <div className="bg-white p-4 border border-gray-200 rounded-2xl shadow-sm max-w-md">
        <input
          type="text"
          placeholder="Cari produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:border-[#283583]"
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-600 font-bold">
              <tr>
                <th className="p-4 pl-6">Nama Barang</th>
                <th className="p-4">Kategori</th>
                <th className="p-4 text-right">Harga Modal</th>
                <th className="p-4 text-right">Harga Jual</th>
                <th className="p-4 text-center">Stok</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {filteredBarang.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 pl-6 font-semibold text-gray-800">{item.nama_barang}</td>
                  <td className="p-4 text-gray-500">{item.kategori?.nama_kategori || 'Sembako'}</td>
                  <td className="p-4 text-right">Rp {item.harga_modal.toLocaleString('id-ID')}</td>
                  <td className="p-4 text-right text-indigo-600 font-bold">Rp {item.harga_jual.toLocaleString('id-ID')}</td>
                  <td className="p-4 text-center">
                    <span className={`px-2 py-0.5 font-bold rounded ${item.stok <= 5 ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-600'}`}>
                      {item.stok} Pcs
                    </span>
                  </td>
                  <td className="p-4 text-center space-x-3">
                    {/* Tombol Koreksi Stok Sprint 3 */}
                    <button onClick={() => handleOpenKoreksi(item)} className="text-orange-500 font-bold hover:underline">Koreksi Stok</button>
                    <button onClick={() => handleOpenEditModal(item)} className="text-blue-600 font-bold hover:underline">Ubah</button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-500 font-bold hover:underline">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODAL UTAMA (TAMBAH/EDIT) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-800 border-b pb-3 mb-4">
              {isEditMode ? 'Form Perbarui Produk' : 'Form Registrasi Produk Baru'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-500 font-semibold mb-1">Nama Barang / Produk</label>
                <input 
                  type="text" required
                  value={form.nama_barang}
                  onChange={(e) => setForm({...form, nama_barang: e.target.value})}
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#283583]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">Kategori</label>
                  <select 
                    required
                    value={form.kategori_id}
                    onChange={(e) => setForm({...form, kategori_id: e.target.value})}
                    className="w-full px-3 py-2 border rounded-xl focus:outline-none bg-white"
                  >
                    <option value="">Pilih--</option>
                    {kategoriList.map(k => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">Supplier Utama</label>
                  <select 
                    required
                    value={form.supplier_id}
                    onChange={(e) => setForm({...form, supplier_id: e.target.value})}
                    className="w-full px-3 py-2 border rounded-xl focus:outline-none bg-white"
                  >
                    <option value="">Pilih--</option>
                    {supplierList.map(s => <option key={s.id} value={s.id}>{s.nama_perusahaan}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">Harga Modal Pokok (Rp)</label>
                  <input 
                    type="number" required
                    value={form.harga_modal}
                    onChange={(e) => setForm({...form, harga_modal: e.target.value})}
                    className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#283583]"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">Harga Jual Toko (Rp)</label>
                  <input 
                    type="number" required
                    value={form.harga_jual}
                    onChange={(e) => setForm({...form, harga_jual: e.target.value})}
                    className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#283583]"
                  />
                </div>
              </div>
              
              {/* Stok input dimatikan saat edit, karena harus lewat fitur Koreksi Stok */}
              <div>
                <label className="block text-gray-500 font-semibold mb-1">Jumlah Stok {isEditMode && '(Gunakan Koreksi Stok untuk ubah)'}</label>
                <input 
                  type="number" required disabled={isEditMode}
                  value={form.stok}
                  onChange={(e) => setForm({...form, stok: e.target.value})}
                  className={`w-full px-3 py-2 border rounded-xl focus:outline-none ${isEditMode ? 'bg-gray-100 cursor-not-allowed' : 'focus:border-[#283583]'}`}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-xl font-bold">
                  Batal
                </button>
                <button type="submit" className="px-5 py-2 bg-[#283583] text-white rounded-xl font-bold hover:bg-opacity-95">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL KOREKSI STOK (SPRINT 3) --- */}
      {isKoreksiOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-sm p-6 rounded-2xl shadow-xl">
            <h3 className="text-base font-bold text-gray-800 border-b pb-3 mb-4">Koreksi Stok Aktual</h3>
            <form onSubmit={handleKoreksiSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-500 font-semibold mb-1">Nama Produk</label>
                <p className="font-bold text-gray-800 text-sm bg-gray-50 p-2 rounded-lg border">{koreksiData.nama}</p>
              </div>
              <div>
                <label className="block text-gray-500 font-semibold mb-1">Sesuaikan Angka Stok Baru</label>
                <input 
                  type="number" required
                  value={koreksiData.stok_baru}
                  onChange={(e) => setKoreksiData({...koreksiData, stok_baru: e.target.value})}
                  className="w-full px-3 py-3 border border-orange-300 rounded-xl focus:outline-none focus:border-orange-500 text-lg font-bold text-center"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 mt-2 border-t">
                <button type="button" onClick={() => setIsKoreksiOpen(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-xl font-bold">
                  Batal
                </button>
                <button type="submit" className="px-5 py-2 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600">
                  Perbarui Stok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Barang;