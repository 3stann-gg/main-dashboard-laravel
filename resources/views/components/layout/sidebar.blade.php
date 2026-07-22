@php
  $activeDomain = match (true) {
    request()->routeIs('hr.*') => 'human-resources',
    request()->routeIs('finance.*') => 'finance',
    request()->routeIs('supply-chain.*') => 'supply-chain',
    request()->routeIs('fleet.*') => 'fleet',
    request()->routeIs('patient-care.*') => 'patient-care',
    request()->routeIs('clinical.*') => 'clinical-services',
    request()->routeIs('administration.*', 'reports') => 'administration',
    default => null,
  };
@endphp

<aside class="sidebar" id="app-sidebar" aria-label="Primary navigation">
  <div class="sidebar-panel">
    <header class="sidebar-header">
      <a class="sidebar-logo" href="{{ route('dashboard') }}" aria-label="HIMS Main System home">
        <span class="logo-icon" aria-hidden="true"><i class="ph-fill ph-cross"></i></span>
        <span class="logo-text">
          <strong>HIMS</strong>
          <span class="brand-tagline">Hospital Information System</span>
          <span class="brand-suite">Main System</span>
        </span>
      </a>
    </header>

    <nav class="sidebar-nav" aria-label="HIMS systems">
      <p class="nav-title">Overview</p>
      <ul class="nav-list">
        <li><a class="nav-link{{ request()->routeIs('dashboard') ? ' active' : '' }}" href="{{ route('dashboard') }}" data-page="dashboard" data-nav-tooltip="Dashboard" aria-label="Dashboard" @if(request()->routeIs('dashboard')) aria-current="page" @endif><i class="ph-fill ph-squares-four" aria-hidden="true"></i><span class="nav-label">Dashboard</span></a></li>
      </ul>

      <p class="nav-title">Hospital Systems</p>
      <ul class="nav-list nav-domain-list">
        <li class="nav-accordion{{ $activeDomain === 'human-resources' ? ' is-expanded is-active' : '' }}">
          <button class="nav-link nav-link-button nav-accordion__toggle" type="button" aria-expanded="{{ $activeDomain === 'human-resources' ? 'true' : 'false' }}" aria-controls="nav-human-resources" aria-label="Human Resource Management" data-nav-tooltip="Human Resources">
            <i class="ph-fill ph-users-three" aria-hidden="true"></i><span class="nav-label">Human Resources</span><i class="ph ph-caret-down nav-chevron" aria-hidden="true"></i>
          </button>
          <ul class="nav-submenu" id="nav-human-resources" @if($activeDomain !== 'human-resources') hidden @endif>
            <li><button type="button" aria-disabled="true">HR Dashboard</button></li><li><button type="button" aria-disabled="true">Employees</button></li><li><button type="button" aria-disabled="true">Recruitment</button></li><li><button type="button" aria-disabled="true">Attendance &amp; Scheduling</button></li><li><button type="button" aria-disabled="true">Performance</button></li>
          </ul>
        </li>
        <li class="nav-accordion{{ $activeDomain === 'finance' ? ' is-expanded is-active' : '' }}">
          <button class="nav-link nav-link-button nav-accordion__toggle" type="button" aria-expanded="{{ $activeDomain === 'finance' ? 'true' : 'false' }}" aria-controls="nav-finance" aria-label="Financial Management" data-nav-tooltip="Finance">
            <i class="ph-fill ph-wallet" aria-hidden="true"></i><span class="nav-label">Finance</span><i class="ph ph-caret-down nav-chevron" aria-hidden="true"></i>
          </button>
          <ul class="nav-submenu" id="nav-finance" @if($activeDomain !== 'finance') hidden @endif>
            <li><button type="button" aria-disabled="true">Finance Dashboard</button></li><li><button type="button" aria-disabled="true">Billing &amp; Accounts</button></li><li><button type="button" aria-disabled="true">Budgeting</button></li><li><button type="button" aria-disabled="true">Payroll</button></li><li><button type="button" aria-disabled="true">Financial Reports</button></li>
          </ul>
        </li>
        <li class="nav-accordion{{ $activeDomain === 'supply-chain' ? ' is-expanded is-active' : '' }}">
          <button class="nav-link nav-link-button nav-accordion__toggle" type="button" aria-expanded="{{ $activeDomain === 'supply-chain' ? 'true' : 'false' }}" aria-controls="nav-supply-chain" aria-label="Supply Chain and Inventory" data-nav-tooltip="Supply Chain">
            <i class="ph-fill ph-package" aria-hidden="true"></i><span class="nav-label">Supply Chain</span><i class="ph ph-caret-down nav-chevron" aria-hidden="true"></i>
          </button>
          <ul class="nav-submenu" id="nav-supply-chain" @if($activeDomain !== 'supply-chain') hidden @endif>
            <li><button type="button" aria-disabled="true">Inventory Dashboard</button></li><li><button type="button" aria-disabled="true">Items &amp; Stock</button></li><li><button type="button" aria-disabled="true">Purchase Orders</button></li><li><button type="button" aria-disabled="true">Suppliers</button></li><li><button type="button" aria-disabled="true">Warehouses</button></li>
          </ul>
        </li>
        <li class="nav-accordion{{ $activeDomain === 'fleet' ? ' is-expanded is-active' : '' }}">
          <button class="nav-link nav-link-button nav-accordion__toggle" type="button" aria-expanded="{{ $activeDomain === 'fleet' ? 'true' : 'false' }}" aria-controls="nav-fleet" aria-label="Fleet and Transportation" data-nav-tooltip="Fleet">
            <i class="ph-fill ph-truck" aria-hidden="true"></i><span class="nav-label">Fleet</span><i class="ph ph-caret-down nav-chevron" aria-hidden="true"></i>
          </button>
          <ul class="nav-submenu" id="nav-fleet" @if($activeDomain !== 'fleet') hidden @endif>
            <li><button type="button" data-module-link="fleet" aria-disabled="true">Fleet Dashboard</button></li><li><button type="button" aria-disabled="true">Fleet &amp; Vehicles</button></li><li><button type="button" aria-disabled="true">Reservation &amp; Dispatch</button></li><li><button type="button" aria-disabled="true">Driver Monitoring</button></li><li><button type="button" aria-disabled="true">Fuel Management</button></li><li><button type="button" aria-disabled="true">Analytics</button></li>
          </ul>
        </li>
        <li class="nav-accordion{{ $activeDomain === 'patient-care' ? ' is-expanded is-active' : '' }}">
          <button class="nav-link nav-link-button nav-accordion__toggle" type="button" aria-expanded="{{ $activeDomain === 'patient-care' ? 'true' : 'false' }}" aria-controls="nav-patient-care" aria-label="Patient Access and Care" data-nav-tooltip="Patient Care">
            <i class="ph-fill ph-heartbeat" aria-hidden="true"></i><span class="nav-label">Patient Care</span><i class="ph ph-caret-down nav-chevron" aria-hidden="true"></i>
          </button>
          <ul class="nav-submenu" id="nav-patient-care" @if($activeDomain !== 'patient-care') hidden @endif>
            <li><button type="button" aria-disabled="true">Patient Dashboard</button></li><li><button type="button" aria-disabled="true">Registration</button></li><li><button type="button" aria-disabled="true">Appointments</button></li><li><button type="button" aria-disabled="true">Admissions</button></li><li><button type="button" aria-disabled="true">Care Coordination</button></li>
          </ul>
        </li>
        <li class="nav-accordion{{ $activeDomain === 'clinical-services' ? ' is-expanded is-active' : '' }}">
          <button class="nav-link nav-link-button nav-accordion__toggle" type="button" aria-expanded="{{ $activeDomain === 'clinical-services' ? 'true' : 'false' }}" aria-controls="nav-clinical-services" aria-label="Diagnostics and Clinical Services" data-nav-tooltip="Clinical Services">
            <i class="ph-fill ph-flask" aria-hidden="true"></i><span class="nav-label">Clinical Services</span><i class="ph ph-caret-down nav-chevron" aria-hidden="true"></i>
          </button>
          <ul class="nav-submenu" id="nav-clinical-services" @if($activeDomain !== 'clinical-services') hidden @endif>
            <li><button type="button" aria-disabled="true">Clinical Dashboard</button></li><li><button type="button" aria-disabled="true">Laboratory</button></li><li><button type="button" aria-disabled="true">Radiology</button></li><li><button type="button" aria-disabled="true">Pharmacy</button></li><li><button type="button" aria-disabled="true">Clinical Analytics</button></li>
          </ul>
        </li>
        <li class="nav-accordion{{ $activeDomain === 'administration' ? ' is-expanded is-active' : '' }}">
          <button class="nav-link nav-link-button nav-accordion__toggle" type="button" aria-expanded="{{ $activeDomain === 'administration' ? 'true' : 'false' }}" aria-controls="nav-administration" aria-label="Administration and Healthcare Intelligence" data-nav-tooltip="Administration">
            <i class="ph-fill ph-shield-check" aria-hidden="true"></i><span class="nav-label">Administration</span><i class="ph ph-caret-down nav-chevron" aria-hidden="true"></i>
          </button>
          <ul class="nav-submenu" id="nav-administration" @if($activeDomain !== 'administration') hidden @endif>
            <li><button type="button" aria-disabled="true">Admin Dashboard</button></li><li><button type="button" aria-disabled="true">Users &amp; Roles</button></li><li><button type="button" aria-disabled="true">Facilities</button></li><li><button type="button" aria-disabled="true">Compliance</button></li><li><button type="button" aria-disabled="true">Healthcare Intelligence</button></li><li><a class="{{ request()->routeIs('reports') ? ' active' : '' }}" href="{{ route('reports') }}" @if(request()->routeIs('reports')) aria-current="page" @endif>Reports</a></li>
          </ul>
        </li>
      </ul>

      <p class="nav-title">Account</p>
      <ul class="nav-list">
        <li><a class="nav-link{{ request()->routeIs('settings') ? ' active' : '' }}" href="{{ route('settings') }}" data-page="settings" data-nav-tooltip="Settings" aria-label="Settings" @if(request()->routeIs('settings')) aria-current="page" @endif><i class="ph-fill ph-gear" aria-hidden="true"></i><span class="nav-label">Settings</span></a></li>
        <li><a class="nav-link{{ request()->routeIs('profile') ? ' active' : '' }}" href="{{ route('profile') }}" data-page="profile" data-nav-tooltip="Profile" aria-label="Profile" @if(request()->routeIs('profile')) aria-current="page" @endif><i class="ph-fill ph-user-circle" aria-hidden="true"></i><span class="nav-label">Profile</span></a></li>
        <li><button class="nav-link nav-link-button" type="button" data-logout data-nav-tooltip="Logout" aria-label="Logout"><i class="ph ph-sign-out" aria-hidden="true"></i><span class="nav-label">Logout</span></button></li>
      </ul>
    </nav>

    <footer class="sidebar-footer">
      <div class="sidebar-profile-wrap">
        <button class="sidebar-profile" id="profile-toggle" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="profile-menu">
          <span class="profile-avatar" aria-hidden="true">HU</span>
          <span class="profile-info"><span class="profile-name">HIMS User</span><span class="profile-role">Session simulation</span></span>
          <i class="ph ph-caret-up-down profile-chevron" aria-hidden="true"></i>
        </button>
        <div class="profile-menu" id="profile-menu" role="menu" hidden>
          <a class="profile-menu-link" href="{{ route('profile') }}" role="menuitem"><i class="ph ph-user" aria-hidden="true"></i>Profile</a>
          <p class="profile-menu-label">Appearance</p>
          <div class="theme-options" role="group" aria-label="Appearance theme">
            <button type="button" role="menuitemradio" data-theme-option="light" aria-checked="false"><i class="ph ph-sun" aria-hidden="true"></i>Light</button>
            <button type="button" role="menuitemradio" data-theme-option="dark" aria-checked="false"><i class="ph ph-moon" aria-hidden="true"></i>Dark</button>
            <button type="button" role="menuitemradio" data-theme-option="system" aria-checked="false"><i class="ph ph-desktop" aria-hidden="true"></i>System</button>
          </div>
        </div>
      </div>
    </footer>
  </div>
  <button class="desktop-sidebar-toggle" id="desktop-sidebar-toggle" type="button" aria-label="Collapse sidebar" aria-controls="app-sidebar" aria-expanded="true"><i class="ph ph-caret-double-left" aria-hidden="true"></i></button>
</aside>
