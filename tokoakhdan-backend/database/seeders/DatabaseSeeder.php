<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use App\Models\Kategori;
use App\Models\Supplier;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Admin',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('password'),
        ]);

        Kategori::firstOrCreate(['nama_kategori' => 'Sembako']);
        Kategori::firstOrCreate(['nama_kategori' => 'Minuman Ringan']);

        // 3. Data Supplier Pancingan
        Supplier::firstOrCreate(
            ['nama_perusahaan' => 'PT Indofood Makmur'],
            [
                'nama_sales' => 'Budi Susanto', 
                'no_telepon' => '08123456789', 
                'tanggal_kedatangan' => '2026-06-25'
            ]
        );
    }
}