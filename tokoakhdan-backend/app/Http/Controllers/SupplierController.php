<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    public function index()
    {
        return response()->json([
            'message' => 'Berhasil mengambil data supplier',
            'data' => Supplier::all()
        ], 200);
    }
}