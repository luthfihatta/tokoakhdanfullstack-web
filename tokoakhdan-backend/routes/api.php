<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BarangController;
use App\Http\Controllers\KategoriController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\TransaksiController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LaporanController;

// Auth
Route::post('/login', [AuthController::class, 'login']);

// Protected Routes (Wajib Login)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Master Data
    Route::get('/kategori', [KategoriController::class, 'index']);
    Route::get('/supplier', [SupplierController::class, 'index']);

    // Barang
    Route::get('/barang', [BarangController::class, 'index']);
    Route::post('/barang', [BarangController::class, 'store']);
    Route::get('/barang/{id}', [BarangController::class, 'show']);
    Route::put('/barang/{id}', [BarangController::class, 'update']);
    Route::delete('/barang/{id}', [BarangController::class, 'destroy']);
    Route::patch('/barang/{id}/koreksi-stok', [BarangController::class, 'koreksiStok']);

    // Transaksi
    Route::post('/transaksi', [TransaksiController::class, 'store']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Laporan Keuangan
    Route::get('/laporan', [LaporanController::class, 'index']);
    Route::post('/laporan/setoran', [LaporanController::class, 'sisihkanSetoran']);
});