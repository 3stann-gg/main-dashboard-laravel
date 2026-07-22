@props(['name', 'size' => 'md', 'label' => null, 'tone' => null])

<span {{ $attributes->class(['hims-icon', 'hims-icon--'.$size, 'hims-icon--'.$tone => $tone]) }} @if($label) role="img" aria-label="{{ $label }}" @else aria-hidden="true" @endif>
  <i class="ph {{ $name }}" aria-hidden="true"></i>
</span>
