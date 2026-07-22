@props(['title' => null, 'subtitle' => null, 'eyebrow' => null, 'interactive' => false])

<article {{ $attributes->class(['card', 'hims-card', 'hims-card--interactive' => $interactive]) }}>
  @if($title || $subtitle || $eyebrow || isset($actions))
    <header class="card-header hims-card__header">
      <div>
        @if($eyebrow)<p class="hims-card__eyebrow">{{ $eyebrow }}</p>@endif
        @if($title)<h2>{{ $title }}</h2>@endif
        @if($subtitle)<p class="card-subtitle">{{ $subtitle }}</p>@endif
      </div>
      @isset($actions)<div class="hims-card__actions">{{ $actions }}</div>@endisset
    </header>
  @endif
  <div class="hims-card__body">{{ $slot }}</div>
  @isset($footer)<footer class="hims-card__footer">{{ $footer }}</footer>@endisset
</article>
