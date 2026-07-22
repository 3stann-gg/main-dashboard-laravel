@props(['variant' => 'primary', 'type' => 'button', 'href' => null, 'disabled' => false, 'size' => null])

@if($href)
  <a {{ $attributes->class(['btn-'.$variant, 'btn-'.$size => $size]) }} href="{{ $href }}" @if($disabled) aria-disabled="true" tabindex="-1" @endif>{{ $slot }}</a>
@else
  <button {{ $attributes->class(['btn-'.$variant, 'btn-'.$size => $size]) }} type="{{ $type }}" @disabled($disabled)>{{ $slot }}</button>
@endif
