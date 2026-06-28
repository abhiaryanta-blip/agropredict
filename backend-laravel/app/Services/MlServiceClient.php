<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MlServiceClient
{
    protected $url;

    public function __construct()
    {
        $this->url = config('services.ml.url', 'http://localhost:5000');
    }

    /**
     * Send prediction request to ML service.
     *
     * @param array $data
     * @return array|null
     */
    public function predict(array $data)
    {
        try {
            $response = Http::timeout(10)->post("{$this->url}/predict", [
                'nitrogen' => $data['nitrogen'],
                'fosfor' => $data['fosfor'],
                'kalium' => $data['kalium'],
                'suhu' => $data['suhu'],
                'kelembaban' => $data['kelembaban'],
                'ph' => $data['ph'],
                'curah_hujan' => $data['curah_hujan'],
            ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('ML Service Error response: ' . $response->status() . ' - ' . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error('ML Service connection failed: ' . $e->getMessage());
            return null;
        }
    }
}
