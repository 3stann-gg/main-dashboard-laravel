@props(['name' => 'search', 'id' => null, 'placeholder' => 'Search records', 'label' => 'Search records', 'value' => null])
@php($searchId = $id ?: 'search-'.$name)

<div {{ $attributes->class(['hims-search']) }}>
  <i class="ph ph-magnifying-glass" aria-hidden="true"></i>
  <label class="visually-hidden" for="{{ $searchId }}">{{ $label }}</label>
  <input id="{{ $searchId }}" name="{{ $name }}" type="search" value="{{ $value }}" placeholder="{{ $placeholder }}" autocomplete="off">
  <button type="button" data-search-clear aria-label="Clear search" @if(!$value) hidden @endif><i class="ph ph-x" aria-hidden="true"></i></button>
</div>
