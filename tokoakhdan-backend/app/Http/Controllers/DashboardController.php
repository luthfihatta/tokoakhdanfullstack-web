<?php

namespace App\Http\Controllers;

use App\Models\Barang;
use App\Models\Supplier;
use App\Models\Transaksi;
use Carbon\Carbon;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        $hariIni = Carbon::today();

        // 1. Estimasi Laba Bersih Hari Ini
        $transaksiHariIni = Transaksi::with('detailTransaksi.barang')
                            ->whereDate('tanggal_transaksi', $hariIni)
                            ->get();

        $labaBersih = 0;
        foreach ($transaksiHariIni as $trx) {
            if ($trx->tipe_transaksi == 'pos') {
                foreach ($trx->detailTransaksi as $detail) {
                    $modal = $detail->barang ? $detail->barang->harga_modal : 0;
                    $labaBersih += ($detail->harga_satuan - $modal) * $detail->jumlah_beli;
                }
            } else {
                $labaBersih += $trx->total_harga; // Eceran dihitung sebagai laba bersih penuh
            }
        }

        // 2. Jadwal Kedatangan Supplier (Mendatang)
        $jadwalSales = Supplier::where('tanggal_kedatangan', '>=', $hariIni)
                        ->orderBy('tanggal_kedatangan', 'asc')
                        ->take(5)
                        ->get();

        // 3. Stok Menipis (Asumsi batas minimal = 5)
        $stokMenipis = Barang::where('stok', '<=', 5)
                        ->with('supplier')
                        ->get();

        // 4. Data Transaksi Terakhir (5 Data)
        $transaksiTerakhir = Transaksi::orderBy('tanggal_transaksi', 'desc')
                            ->take(5)
                            ->get();

        // 5. Analisis Pendapatan (Chart 7 Hari Terakhir)
        $pendapatanMingguan = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            $total = Transaksi::whereDate('tanggal_transaksi', $date)->sum('total_harga');
            $pendapatanMingguan[] = [
                'tanggal' => $date->format('Y-m-d'),
                'total_pendapatan' => $total
            ];
        }

        return response()->json([
            'message' => 'Berhasil mengambil data dashboard',
            'data' => [
                'estimasi_laba_bersih_hari_ini' => $labaBersih,
                'jadwal_sales' => $jadwalSales,
                'stok_menipis' => $stokMenipis,
                'transaksi_terakhir' => $transaksiTerakhir,
                'analisis_pendapatan' => $pendapatanMingguan
            ]
        ], 200);
    }
}