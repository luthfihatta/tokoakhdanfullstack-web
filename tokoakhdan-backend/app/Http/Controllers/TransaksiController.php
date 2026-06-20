<?php

namespace App\Http\Controllers;

use App\Models\Barang;
use App\Models\Transaksi;
use App\Models\DetailTransaksi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransaksiController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validasi Input Dasar
        $request->validate([
            'tipe_transaksi' => 'required|in:pos,eceran',
            'jumlah_bayar' => 'required|integer|min:0',
            'catatan' => 'nullable|string',
            
            // Validasi khusus jika tipe pos
            'items' => 'required_if:tipe_transaksi,pos|array',
            'items.*.barang_id' => 'required_with:items|exists:barang,id',
            'items.*.jumlah_beli' => 'required_with:items|integer|min:1',
            
            // Validasi khusus jika tipe eceran
            'total_harga_eceran' => 'required_if:tipe_transaksi,eceran|integer|min:0',
        ]);

        DB::beginTransaction();

        try {
            $no_invoice = 'INV-' . date('YmdHis') . '-' . rand(100, 999);
            $total_harga = 0;

            // Kalkulasi Total Harga & Cek Stok
            if ($request->tipe_transaksi == 'pos') {
                foreach ($request->items as $item) {
                    $barang = Barang::find($item['barang_id']);
                    
                    // jika stok tidak cukup
                    if ($barang->stok < $item['jumlah_beli']) {
                        return response()->json([
                            'message' => 'Stok ' . $barang->nama_barang . ' tidak mencukupi!'
                        ], 400);
                    }
                    $total_harga += ($barang->harga_jual * $item['jumlah_beli']);
                }
            } else {
                // Jika eceran total harga diambil langsung dari inputan frontend
                $total_harga = $request->total_harga_eceran;
            }

            // 3. Cek Uang Bayar
            $kembalian = $request->jumlah_bayar - $total_harga;
            if ($kembalian < 0) {
                return response()->json(['message' => 'Uang pembayaran kurang!'], 400);
            }

            // 4. Simpan ke Tabel Transaksi (Header)
            $transaksi = Transaksi::create([
                'user_id' => $request->user()->id,
                'no_invoice' => $no_invoice,
                'tipe_transaksi' => $request->tipe_transaksi,
                'total_harga' => $total_harga,
                'jumlah_bayar' => $request->jumlah_bayar,
                'kembalian' => $kembalian,
                'catatan' => $request->catatan,
                'tanggal_transaksi' => now(),
            ]);

            // 5. Simpan ke Detail Transaksi & Kurangi Stok (Hanya untuk PoS)
            if ($request->tipe_transaksi == 'pos') {
                foreach ($request->items as $item) {
                    $barang = Barang::find($item['barang_id']);
                    $subtotal = $barang->harga_jual * $item['jumlah_beli'];

                    DetailTransaksi::create([
                        'transaksi_id' => $transaksi->id,
                        'barang_id' => $barang->id,
                        'jumlah_beli' => $item['jumlah_beli'],
                        'harga_satuan' => $barang->harga_jual,
                        'subtotal' => $subtotal,
                    ]);

                    // Fitur Pengurangan Stok Otomatis berjalan di sini
                    $barang->decrement('stok', $item['jumlah_beli']);
                }
            }

            DB::commit();

            return response()->json([
                'message' => 'Transaksi berhasil diproses',
                'no_invoice' => $transaksi->no_invoice,
                'kembalian' => $transaksi->kembalian
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Terjadi kesalahan sistem saat memproses transaksi',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}