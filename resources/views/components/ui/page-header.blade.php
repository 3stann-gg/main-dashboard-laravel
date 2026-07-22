@props(['title', 'description' => null, 'status' => null, 'statusTone' => 'muted', 'lastUpdated' => null])

<header {{ $attributes->class(['hims-page-header']) }}>
  <div class="hims-page-header__main">
    @isset($breadcrumb)<nav class="hims-breadcrumb" aria-label="Breadcrumb">{{ $breadcrumb }}</nav>@endisset
    <div class="hims-page-header__title-row">
      <h1>{{ $title }}</h1>
      @if($status)<x-ui.badge :tone="$statusTone" dot>{{ $status }}</x-ui.badge>@endif
    </div>
    @if($description)<p>{{ $description }}</p>@endif
    @if($lastUpdated)<small class="hims-page-header__updated">Last updated {{ $lastUpdated }}</small>@endif
  </div>
  @isset($actions)<div class="hims-page-header__actions">{{ $actions }}</div>@endisset
</header>
