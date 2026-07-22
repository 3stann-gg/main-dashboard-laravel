@props(['tone' => 'info', 'title' => null, 'icon' => 'ph-info', 'dismissible' => false])
@php($resolvedTone = $tone === 'error' ? 'danger' : $tone)

<div {{ $attributes->class(['hims-notification', 'hims-notification--'.$resolvedTone]) }} role="{{ $resolvedTone === 'danger' ? 'alert' : 'status' }}">
  <span class="hims-notification__icon"><i class="ph {{ $icon }}" aria-hidden="true"></i></span>
  <div class="hims-notification__content">
    @if($title)<strong>{{ $title }}</strong>@endif
    <div>{{ $slot }}</div>
  </div>
  @if($dismissible)<button class="hims-notification__dismiss" type="button" data-notification-dismiss aria-label="Dismiss notification"><i class="ph ph-x" aria-hidden="true"></i></button>@endif
</div>
