<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClusterInfo extends Model
{
    protected $table = 'cluster_info';
    
    protected $primaryKey = 'cluster_id';
    
    public $incrementing = false;
    
    public $timestamps = false;

    protected $fillable = [
        'cluster_id',
        'nama_cluster',
        'karakteristik',
        'tanaman_cocok'
    ];

    public function hasilPrediksi()
    {
        return $this->hasMany(HasilPrediksi::class, 'cluster_id', 'cluster_id');
    }
}
