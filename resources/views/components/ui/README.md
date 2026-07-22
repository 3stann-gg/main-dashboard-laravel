# HIMS Enterprise Component System

These anonymous Blade components are the shared UI foundation for future HIMS modules. They use existing theme tokens, the Poppins type family, and the established `767px` and `479px` responsive breakpoints.

## Page structure

```blade
<x-ui.page-header title="Patients" description="Manage hospital patient records." status="Active" status-tone="success" last-updated="2 minutes ago">
  <x-slot:breadcrumb>
    <ol><li><a href="/dashboard">Dashboard</a></li><li>Patients</li></ol>
  </x-slot:breadcrumb>
  <x-slot:actions>
    <x-ui.button variant="outline"><i class="ph ph-download"></i>Export</x-ui.button>
    <x-ui.button><i class="ph ph-plus"></i>Add patient</x-ui.button>
  </x-slot:actions>
</x-ui.page-header>
```

## Toolbar, search, and filters

The toolbar accepts primary content plus named `filters` and `actions` slots. Filters remain native form controls so labels, request names, and backend behavior stay explicit.

```blade
<x-ui.toolbar label="Patient tools">
  <x-ui.search name="query" placeholder="Search patients" />
  <x-slot:filters>
    <x-ui.filter-group label="Patient filters">
      <label class="visually-hidden" for="status">Status</label>
      <select id="status" name="status"><option>All statuses</option></select>
      <x-slot:reset><x-ui.button variant="outline" size="sm">Reset filters</x-ui.button></x-slot:reset>
    </x-ui.filter-group>
  </x-slot:filters>
  <x-slot:actions>
    <x-ui.button variant="outline" size="sm"><i class="ph ph-arrows-down-up"></i>Sort</x-ui.button>
    <x-ui.button variant="outline" size="sm"><i class="ph ph-download"></i>Export</x-ui.button>
    <x-ui.button variant="outline" size="sm"><i class="ph ph-arrow-clockwise"></i>Refresh</x-ui.button>
    <x-ui.button size="sm"><i class="ph ph-plus"></i>Add new</x-ui.button>
  </x-slot:actions>
</x-ui.toolbar>
```

## Enterprise table and pagination

Use `data-table-select-all` and `data-row-select` for the shared selection behavior. The component supports `loading`, `empty`, and `sticky` states without changing table semantics.

```blade
<x-ui.table label="Patients" sticky>
  <x-slot:head><tr><th class="hims-table__select"><input type="checkbox" data-table-select-all aria-label="Select all patients"></th><th>Name</th><th>Status</th><th><span class="visually-hidden">Actions</span></th></tr></x-slot:head>
  <tr><td class="hims-table__select"><input type="checkbox" data-row-select aria-label="Select Jane Doe"></td><td>Jane Doe</td><td><x-ui.status label="Active" /></td><td class="hims-table__actions">...</td></tr>
  <x-slot:pagination><x-ui.pagination :current="1" :last="8" :per-page="25" /></x-slot:pagination>
</x-ui.table>
```

For no results, pass `empty`, `empty-title`, and `empty-description`. For loading data, pass `loading`. Standalone empty states accept primary and optional secondary actions through the default slot.

## Forms

Controls remain explicit so consumers can add the correct `name`, value, autocomplete, and ARIA references. Match `aria-describedby` with the generated `{id}-help`, `{id}-error`, or `{id}-success` message ID.

```blade
<form class="hims-form">
  <div class="hims-form__grid">
    <x-ui.form-field label="Patient name" for="patient-name" helper="Use the legal name." required>
      <input id="patient-name" name="patient_name" required aria-describedby="patient-name-help">
    </x-ui.form-field>
  </div>
</form>
```

The system includes consistent disabled and readonly treatments plus helper, error, success, and required states.

## Modals and confirmation

Open any modal with `data-modal-open="modal-id"`. Close controls use `data-modal-close`. The shared behavior handles focus entry, focus trapping, Escape, backdrop dismissal, scroll locking, and focus restoration.

```blade
<x-ui.modal id="record-details" title="Record details" description="Review the selected hospital record.">
  ...
  <x-slot:footer><x-ui.button variant="outline" data-modal-close>Close</x-ui.button></x-slot:footer>
</x-ui.modal>

<x-ui.confirmation id="archive-record" title="Archive record?" description="This record will leave active workflows." confirm-label="Archive">
  The record remains available to authorized administrators.
</x-ui.confirmation>
```

## Status and notifications

`x-ui.status` maps the official labels—Active, Inactive, Available, Occupied, Pending, Critical, Healthy, Maintenance, Completed, Cancelled, Approved, and Rejected—to consistent tones and icons.

Use `x-ui.notification` with `success`, `warning`, `error`/`danger`, or `info` tones and `inline`, `banner`, or `toast` variants. JavaScript callers can dispatch a safe toast without rendering HTML:

```js
document.dispatchEvent(new CustomEvent("hims:notify", {
  detail: { tone: "success", title: "Saved", message: "The record was updated." },
}));
```

## Cards, icons, and loading states

`x-ui.card` supports eyebrow, title, subtitle, action, footer, and opt-in interactive states. `x-ui.icon` standardizes `sm`, `md`, and `lg` containers. `x-ui.loading-state` supports `cards`, `table`, `statistics`, and `form` skeleton variants.

All components inherit Light and Dark Mode from the existing theme tokens. Module-specific CSS must not redefine these component contracts.
