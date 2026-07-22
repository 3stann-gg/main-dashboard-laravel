@props(['title', 'subtitle' => null, 'eyebrow' => null])

<article {{ $attributes->class(['card', 'dashboard-widget']) }}>
  <header class="card-header">
    <div>
      @if($eyebrow)<p class="widget-eyebrow">{{ $eyebrow }}</p>@endif
      <h2>{{ $title }}</h2>
      @if($subtitle)<p class="card-subtitle">{{ $subtitle }}</p>@endif
    </div>
    {{ $actions ?? '' }}
  </header>
  {{ $slot }}
</article>
