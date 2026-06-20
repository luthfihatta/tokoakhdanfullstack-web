import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const Sales = () => {
  const [supplierList, setSupplierList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSupplier = async () => {
      try {
        const response = await api.get('/supplier');
        setSupplierList(response.data.data);
      } catch (error) {
        console.error('Gagal memuat supplier:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSupplier();
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Jadwal Kedatangan Sales</h2>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <p className="p-6 text-center text-xs text-gray-400 font-medium">Memetakan data sales...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-bold uppercase border-b border-gray-100">
              <tr>
                <th className="p-4 pl-6">Perusahaan Supplier</th>
                <th className="p-4">Nama Petugas Sales</th>
                <th className="p-4">No. Telepon Kontak</th>
                <th className="p-4">Rencana Kedatangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {supplierList.length > 0 ? (
                supplierList.map((sales) => (
                  <tr key={sales.id} className="hover:bg-gray-50 transition">
                    <td className="p-4 pl-6 font-bold text-gray-800">{sales.nama_perusahaan}</td>
                    <td className="p-4 font-medium">{sales.nama_sales}</td>
                    <td className="p-4 font-mono text-gray-400">{sales.no_telepon || '-'}</td>
                    <td className="p-4 text-orange-500 font-bold">
                      {sales.tanggal_kedatangan ? new Date(sales.tanggal_kedatangan).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Belum Terjadwal'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-gray-400 font-medium">Belum ada agenda kunjungan supplier.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Sales;