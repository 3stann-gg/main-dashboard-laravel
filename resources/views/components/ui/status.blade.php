@props(['label', 'icon' => null, 'dot' => true])
@php
  $statusKey = strtolower(trim($label));
  $statusMap = [
    'active' => ['success', 'ph-check-circle'],
    'inactive' => ['muted', 'ph-minus-circle'],
    'available' => ['success', 'ph-check-circle'],
    'occupied' => ['info', 'ph-user'],
    'pending' => ['warning', 'ph-clock'],
    'critical' => ['danger', 'ph-warning-circle'],
    'healthy' => ['success', 'ph-heartbeat'],
    'maintenance' => ['warning', 'ph-wrench'],
    'completed' => ['success', 'ph-check-circle'],
    'cancelled' => ['danger', 'ph-x-circle'],
    'approved' => ['success', 'ph-seal-check'],
    'rejected' => ['danger', 'ph-x-circle'],
  ];
  [$tone, $defaultIcon] = $statusMap[$statusKey] ?? ['muted', 'ph-info'];
@endphp

<x-ui.badge :tone="$tone" :icon="$icon ?: $defaultIcon" :dot="$dot" {{ $attributes }}>{{ $label }}</x-ui.badge>
