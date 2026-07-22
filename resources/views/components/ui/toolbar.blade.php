@props(['label' => 'Page tools'])

<section {{ $attributes->class(['hims-toolbar']) }} aria-label="{{ $label }}">
  <div class="hims-toolbar__primary">{{ $slot }}</div>
  @isset($filters)<div class="hims-toolbar__filters">{{ $filters }}</div>@endisset
  @isset($actions)<div class="hims-toolbar__actions">{{ $actions }}</div>@endisset
</section>
