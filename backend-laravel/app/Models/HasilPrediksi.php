<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HasilPrediksi extends Model
{
    protected $table = 'hasil_prediksi';

    const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'nitrogen',
        'fosfor',
        'kalium',
        'suhu',
        'kelembaban',
        'ph',
        'curah_hujan',
        'hasil_rf',
        'cluster_id',
    ];

    public function clusterInfo()
    {
        return $this->belongsTo(ClusterInfo::class, 'cluster_id', 'cluster_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
