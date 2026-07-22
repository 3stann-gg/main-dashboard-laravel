<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'auth.login')->name('login.root');
Route::view('/login', 'auth.login')->name('login');
Route::view('/dashboard', 'dashboard.index')->name('dashboard');
Route::view('/profile', 'profile.index')->name('profile');
Route::view('/settings', 'settings.index')->name('settings');
Route::view('/reports', 'reports.index')->name('reports');

/*
| Add ->middleware(['auth']) after Laravel authentication replaces the
| frontend-only session adapter. Fleet remains an external frontend with no
| Main HIMS route or backend connection; its registry status stays pending.
*/
