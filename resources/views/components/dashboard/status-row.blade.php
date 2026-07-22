@props(['title', 'description' => null, 'status', 'tone' => 'muted', 'icon' => 'ph-info'])

<div {{ $attributes->class(['health-row']) }}>
  <span class="health-icon {{ $tone }}"><i class="ph {{ $icon }}" aria-hidden="true"></i></span>
  <div class="health-copy"><strong>{{ $title }}</strong>@if($description)<small>{{ $description }}</small>@endif</div>
  <x-ui.badge :tone="$tone">{{ $status }}</x-ui.badge>
</div>
