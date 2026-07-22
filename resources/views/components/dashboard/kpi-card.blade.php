@props(['label', 'value', 'icon', 'tone' => 'primary', 'description' => null, 'trend' => null])

<article {{ $attributes->class(['stat-card']) }}>
  <div class="stat-card-main">
    <span class="stat-icon {{ $tone }}"><i class="ph-fill {{ $icon }}" aria-hidden="true"></i></span>
    <div class="stat-content"><span class="kpi-label">{{ $label }}</span><h2 class="kpi-value">{{ $value }}</h2></div>
  </div>
  @if($description || $trend)
    <div class="stat-card-insight"><div>@if($description)<span class="kpi-support">{{ $description }}</span>@endif @if($trend)<span class="kpi-trend">{{ $trend }}</span>@endif</div></div>
  @endif
</article>
