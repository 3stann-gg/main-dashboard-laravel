@props(['id', 'title', 'description' => null, 'size' => 'md'])

<div {{ $attributes->class(['hims-modal']) }} id="{{ $id }}" role="dialog" aria-modal="true" aria-labelledby="{{ $id }}-title" @if($description) aria-describedby="{{ $id }}-description" @endif hidden>
  <div class="hims-modal__dialog hims-modal__dialog--{{ $size }}" role="document">
    <header class="hims-modal__header">
      <div>
        <h2 id="{{ $id }}-title">{{ $title }}</h2>
        @if($description)<p id="{{ $id }}-description">{{ $description }}</p>@endif
      </div>
      <button class="hims-icon-button" type="button" data-modal-close aria-label="Close dialog"><i class="ph ph-x" aria-hidden="true"></i></button>
    </header>
    <div class="hims-modal__body">{{ $slot }}</div>
    @isset($footer)<footer class="hims-modal__footer">{{ $footer }}</footer>@endisset
  </div>
</div>
