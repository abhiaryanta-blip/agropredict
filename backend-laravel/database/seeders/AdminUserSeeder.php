<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin account
        User::create([
            'name'     => 'Administrator',
            'email'    => 'admin@smartfarming.id',
            'password' => Hash::make('admin123'),
            'role'     => 'admin',
        ]);

        // Create a sample petani account
        User::create([
            'name'     => 'Budi Petani',
            'email'    => 'petani@smartfarming.id',
            'password' => Hash::make('petani123'),
            'role'     => 'user',
        ]);
    }
}
