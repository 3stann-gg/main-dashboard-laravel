@props(['label', 'for', 'helper' => null, 'error' => null, 'success' => null, 'required' => false])

<div {{ $attributes->class(['hims-form-field', 'hims-form-field--error' => $error, 'hims-form-field--success' => $success]) }}>
  <label for="{{ $for }}">{{ $label }}@if($required)<span class="hims-required" aria-hidden="true">*</span><span class="visually-hidden"> required</span>@endif</label>
  {{ $slot }}
  @if($error)<p class="hims-field-message hims-field-message--error" id="{{ $for }}-error"><i class="ph ph-warning-circle" aria-hidden="true"></i>{{ $error }}</p>
  @elseif($success)<p class="hims-field-message hims-field-message--success" id="{{ $for }}-success"><i class="ph ph-check-circle" aria-hidden="true"></i>{{ $success }}</p>
  @elseif($helper)<p class="hims-field-message" id="{{ $for }}-help">{{ $helper }}</p>@endif
</div>
