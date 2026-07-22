@props(['tone' => 'info', 'title' => null, 'icon' => null, 'variant' => 'inline', 'dismissible' => false])
@php($resolvedIcon = $icon ?: match($tone) { 'success' => 'ph-check-circle', 'warning' => 'ph-warning', 'danger', 'error' => 'ph-warning-circle', default => 'ph-info' })

<x-ui.alert :tone="$tone" :title="$title" :icon="$resolvedIcon" :dismissible="$dismissible" {{ $attributes->class(['hims-notification--'.$variant]) }}>{{ $slot }}</x-ui.alert>
