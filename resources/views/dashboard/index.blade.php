@extends('layouts.app')

@section('title', 'HIMS Command Center')
@section('module', 'main')
@section('page', 'dashboard')
@section('page-label', 'HIMS Command Center')

@push('styles')
  <link rel="stylesheet" href="{{ asset('assets/css/pages/dashboard-command-center.css') }}">
@endpush

@section('content')
  <div id="command-center"></div>
@endsection

@push('scripts')
  <script src="{{ asset('assets/js/pages/dashboard-data.js') }}"></script>
  <script src="{{ asset('assets/js/pages/dashboard-command-center.js') }}"></script>
@endpush
