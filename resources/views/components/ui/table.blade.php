@props(['label', 'loading' => false, 'empty' => false, 'emptyTitle' => 'No records found', 'emptyDescription' => 'Try adjusting your search or filters.', 'sticky' => false])

<div class="hims-table-shell">
  <div class="hims-table-responsive" tabindex="0" role="region" aria-label="{{ $label }} table" @if($loading) aria-busy="true" @endif>
    <table {{ $attributes->class(['hims-table', 'hims-table--sticky' => $sticky]) }} aria-label="{{ $label }}">
      @isset($head)<thead>{{ $head }}</thead>@endisset
      <tbody>
        @if($loading)
          <tr><td colspan="100"><x-ui.loading-state variant="table" :rows="4" label="Loading {{ $label }}" /></td></tr>
        @elseif($empty)
          <tr><td colspan="100"><x-ui.empty-state :title="$emptyTitle" :description="$emptyDescription" /></td></tr>
        @else
          {{ $slot }}
        @endif
      </tbody>
    </table>
  </div>
  @isset($pagination)<div class="hims-table-shell__footer">{{ $pagination }}</div>@endisset
</div>
