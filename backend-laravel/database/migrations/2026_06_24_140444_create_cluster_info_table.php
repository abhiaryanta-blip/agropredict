<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cluster_info', function (Blueprint $table) {
            $table->unsignedInteger('cluster_id')->primary();
            $table->string('nama_cluster');
            $table->text('karakteristik');
            $table->text('tanaman_cocok');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cluster_info');
    }
};
