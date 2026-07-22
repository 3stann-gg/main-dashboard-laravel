@props(['id', 'title', 'description', 'confirmLabel' => 'Confirm', 'cancelLabel' => 'Cancel', 'tone' => 'danger'])

<x-ui.modal :id="$id" :title="$title" :description="$description" size="sm" {{ $attributes }}>
  <div class="hims-confirmation">
    <span class="hims-confirmation__icon hims-confirmation__icon--{{ $tone }}"><i class="ph ph-warning" aria-hidden="true"></i></span>
    <p>{{ $slot }}</p>
  </div>
  <x-slot:footer>
    <x-ui.button variant="outline" data-modal-close>{{ $cancelLabel }}</x-ui.button>
    <x-ui.button :variant="$tone === 'danger' ? 'danger' : 'primary'" data-confirm-action>{{ $confirmLabel }}</x-ui.button>
  </x-slot:footer>
</x-ui.modal>
