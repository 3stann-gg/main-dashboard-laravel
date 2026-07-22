@props(['label' => 'Filters'])

<fieldset {{ $attributes->class(['hims-filter-group']) }}>
  <legend class="visually-hidden">{{ $label }}</legend>
  {{ $slot }}
  @isset($reset)<div class="hims-filter-group__reset">{{ $reset }}</div>@endisset
</fieldset>
