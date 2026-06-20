<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaksi', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id'); 
            $table->string('no_invoice')->unique();
            $table->enum('tipe_transaksi', ['pos', 'eceran']);
            $table->integer('total_harga');
            $table->integer('jumlah_bayar');
            $table->integer('kembalian');
            $table->text('catatan')->nullable();
            $table->timestamp('tanggal_transaksi');
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('user')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaksi');
    }
};