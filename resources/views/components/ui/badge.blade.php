@props(['tone' => 'muted', 'icon' => null, 'dot' => false])

<span {{ $attributes->class(['status-chip', 'status-chip--'.$tone, 'hims-status', 'hims-status--'.$tone]) }}>
  @if($dot)<span class="hims-status__dot" aria-hidden="true"></span>@endif
  @if($icon)<i class="ph {{ $icon }}" aria-hidden="true"></i>@endif
  {{ $slot }}
</span>
