<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ClusterInfoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('cluster_info')->insert([
            [
                'cluster_id' => 1,
                'nama_cluster' => 'Lahan Kering Rendah Hara',
                'karakteristik' => 'Tanah cenderung kering dengan kandungan unsur hara utama (Nitrogen, Fosfor, Kalium) yang rendah, serta tingkat kelembaban udara yang relatif rendah. Biasanya ditemui di daerah dengan curah hujan rendah.',
                'tanaman_cocok' => 'Kacang tanah, jagung, sorgum, milet, singkong',
            ],
            [
                'cluster_id' => 2,
                'nama_cluster' => 'Lahan Subur Lembab',
                'karakteristik' => 'Tanah yang sangat kaya akan nutrisi makro (N, P, K), kelembaban tinggi, dan didukung curah hujan yang melimpah sepanjang tahun. Sangat ideal untuk tanaman yang membutuhkan pasokan air melimpah.',
                'tanaman_cocok' => 'Padi, pisang, pepaya, kelapa, tebu',
            ],
            [
                'cluster_id' => 3,
                'nama_cluster' => 'Lahan Netral Sedang',
                'karakteristik' => 'Kondisi tanah dengan keasaman (pH) netral, tingkat kelembaban sedang, dan kandungan nutrisi yang cukup berimbang. Sangat cocok untuk hortikultura dan tanaman industri.',
                'tanaman_cocok' => 'Kapas, kopi, mangga, melon, cabai',
            ]
        ]);
    }
}
