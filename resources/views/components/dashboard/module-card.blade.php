@props(['title', 'description', 'icon', 'status', 'tone' => 'muted', 'href' => null])

<article {{ $attributes->class(['module-card']) }}>
  <header class="module-card-header"><span class="module-icon {{ $tone }}"><i class="ph-fill {{ $icon }}" aria-hidden="true"></i></span><x-ui.badge :tone="$tone">{{ $status }}</x-ui.badge></header>
  <h3>{{ $title }}</h3>
  <p>{{ $description }}</p>
  @if($href)<footer class="module-card-footer"><a href="{{ $href }}">Open module</a></footer>@endif
</article>
