@props(['title', 'description' => null, 'icon' => 'ph-inbox'])

<div {{ $attributes->class(['hims-empty-state']) }}>
  <span class="hims-empty-state__icon"><i class="ph {{ $icon }}" aria-hidden="true"></i></span>
  <h3>{{ $title }}</h3>
  @if($description)<p>{{ $description }}</p>@endif
  @if(trim((string) $slot) !== '')<div class="hims-empty-state__actions">{{ $slot }}</div>@endif
</div>
