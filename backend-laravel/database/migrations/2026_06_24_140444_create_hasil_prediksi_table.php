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
        Schema::create('hasil_prediksi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->float('nitrogen');
            $table->float('fosfor');
            $table->float('kalium');
            $table->float('suhu');
            $table->float('kelembaban');
            $table->float('ph');
            $table->float('curah_hujan');
            $table->string('hasil_rf');
            $table->unsignedInteger('cluster_id');
            $table->timestamp('created_at')->nullable();

            $table->foreign('cluster_id')->references('cluster_id')->on('cluster_info')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hasil_prediksi');
    }
};
