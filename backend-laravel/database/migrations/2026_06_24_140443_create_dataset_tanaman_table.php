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
        Schema::create('dataset_tanaman', function (Blueprint $table) {
            $table->id();
            $table->float('nitrogen');
            $table->float('fosfor');
            $table->float('kalium');
            $table->float('suhu');
            $table->float('kelembaban');
            $table->float('ph');
            $table->float('curah_hujan');
            $table->string('label_tanaman');
            $table->timestamp('created_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dataset_tanaman');
    }
};
