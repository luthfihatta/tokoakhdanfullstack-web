<?php

namespace App\Http\Controllers;

use App\Models\Setoran;
use App\Models\Transaksi;
use Illuminate\Http\Request;

class LaporanController extends Controller
{
    // Mengambil rekap keuangan
    public function index()
    {
        $transaksi = Transaksi::with('detailTransaksi.barang')->get();

        $totalPendapatan = 0;
        $estimasiKasModal = 0;
        $keuntunganBersih = 0;

        // Kalkulasi pemisahan uang otomatis
        foreach ($transaksi as $trx) {
            $totalPendapatan += $trx->total_harga;

            if ($trx->tipe_transaksi == 'pos') {
                foreach ($trx->detailTransaksi as $detail) {
                    $modal = $detail->barang ? $detail->barang->harga_modal : 0;
                    $estimasiKasModal += ($modal * $detail->jumlah_beli);
                    $keuntunganBersih += ($detail->harga_satuan - $modal) * $detail->jumlah_beli;
                }
            } else {
                $keuntunganBersih += $trx->total_harga;
            }
        }

        // Kurangi keuntungan bersih dengan dana yang sudah disetorkan
        $totalSetoran = Setoran::sum('jumlah');
        $keuntunganBersihAktual = $keuntunganBersih - $totalSetoran;

        return response()->json([
            'message' => 'Berhasil mengambil data laporan keuangan',
            'data' => [
                'total_pendapatan' => $totalPendapatan,
                'estimasi_kas_modal' => $estimasiKasModal,
                'keuntungan_bersih' => $keuntunganBersihAktual,
                'dana_tabungan_setoran' => $totalSetoran
            ]
        ], 200);
    }

    // Aksi untuk menyisihkan uang ke setoran aman
    public function sisihkanSetoran(Request $request)
    {
        $request->validate([
            'jumlah' => 'required|integer|min:1'
        ]);

        $setoran = Setoran::create([
            'jumlah' => $request->jumlah
        ]);

        return response()->json([
            'message' => 'Berhasil menyisihkan uang ke setoran',
            'data' => $setoran
        ], 201);
    }
}