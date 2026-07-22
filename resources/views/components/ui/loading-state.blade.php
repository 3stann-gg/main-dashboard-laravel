@props(['label' => 'Loading', 'variant' => 'cards', 'rows' => 3])

<div {{ $attributes->class(['hims-loading', 'hims-loading--'.$variant]) }} role="status" aria-live="polite">
  <span class="visually-hidden">{{ $label }}</span>
  @for($index = 0; $index < $rows; $index++)
    <div class="hims-skeleton-group" aria-hidden="true">
      @if($variant === 'statistics')<span class="skeleton hims-skeleton--icon"></span>@endif
      <span class="skeleton hims-skeleton--title"></span>
      <span class="skeleton hims-skeleton--line"></span>
      @if(in_array($variant, ['table', 'form']))<span class="skeleton hims-skeleton--line hims-skeleton--short"></span>@endif
    </div>
  @endfor
</div>
