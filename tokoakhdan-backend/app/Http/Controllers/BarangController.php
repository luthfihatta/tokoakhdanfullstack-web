<?php

namespace App\Http\Controllers;

use App\Models\Barang;
use Illuminate\Http\Request;

class BarangController extends Controller
{
    public function index(Request $request)
    {
        $query = Barang::with(['kategori', 'supplier']);

        if ($request->has('supplier_id') && $request->supplier_id != '') {
            $query->where('supplier_id', $request->supplier_id);
        }

        return response()->json([
            'message' => 'Berhasil mengambil data barang',
            'data' => $query->latest()->get()
        ], 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kategori_id' => 'required|exists:kategori,id',
            'supplier_id' => 'required|exists:supplier,id',
            'nama_barang' => 'required|string|unique:barang,nama_barang',
            'harga_modal' => 'required|numeric|min:0',
            'harga_jual' => 'required|numeric|gte:harga_modal',
            'stok' => 'required|integer|min:0',
        ]);

        $barang = Barang::create($validated);

        return response()->json([
            'message' => 'Barang berhasil ditambahkan',
            'data' => $barang
        ], 201);
    }

    public function show($id)
    {
        $barang = Barang::with(['kategori', 'supplier'])->findOrFail($id);
        
        return response()->json([
            'message' => 'Berhasil mengambil detail barang',
            'data' => $barang
        ], 200);
    }

    public function update(Request $request, $id)
    {
        $barang = Barang::findOrFail($id);

        $validated = $request->validate([
            'kategori_id' => 'required|exists:kategori,id',
            'supplier_id' => 'required|exists:supplier,id',
            'nama_barang' => 'required|string|unique:barang,nama_barang,' . $barang->id,
            'harga_modal' => 'required|numeric|min:0',
            'harga_jual' => 'required|numeric|gte:harga_modal',
        ]);

        $barang->update($validated);

        return response()->json([
            'message' => 'Data barang berhasil diperbarui',
            'data' => $barang
        ], 200);
    }

    public function destroy($id)
    {
        $barang = Barang::findOrFail($id);
        $barang->delete();

        return response()->json([
            'message' => 'Barang berhasil dihapus'
        ], 200);
    }

    public function koreksiStok(Request $request, $id)
    {
        $request->validate([
            'stok_baru' => 'required|integer|min:0'
        ]);

        $barang = Barang::findOrFail($id);
        $barang->update([
            'stok' => $request->stok_baru
        ]);

        return response()->json([
            'message' => 'Koreksi stok berhasil disimpan',
            'data' => $barang
        ], 200);
    }
}