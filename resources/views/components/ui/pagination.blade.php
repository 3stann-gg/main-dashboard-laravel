@props(['current' => 1, 'last' => 1, 'perPage' => 10, 'perPageOptions' => [10, 25, 50], 'label' => 'Pagination'])

<nav {{ $attributes->class(['hims-pagination']) }} aria-label="{{ $label }}">
  <label class="hims-pagination__size">Rows per page
    <select name="per_page" aria-label="Rows per page">
      @foreach($perPageOptions as $option)<option value="{{ $option }}" @selected((int) $perPage === (int) $option)>{{ $option }}</option>@endforeach
    </select>
  </label>
  <span class="hims-pagination__status" aria-live="polite">Page {{ $current }} of {{ $last }}</span>
  <div class="hims-pagination__controls">
    <button type="button" aria-label="First page" @disabled($current <= 1)><i class="ph ph-caret-double-left" aria-hidden="true"></i></button>
    <button type="button" aria-label="Previous page" @disabled($current <= 1)><i class="ph ph-caret-left" aria-hidden="true"></i></button>
    <button type="button" aria-label="Next page" @disabled($current >= $last)><i class="ph ph-caret-right" aria-hidden="true"></i></button>
    <button type="button" aria-label="Last page" @disabled($current >= $last)><i class="ph ph-caret-double-right" aria-hidden="true"></i></button>
  </div>
</nav>
