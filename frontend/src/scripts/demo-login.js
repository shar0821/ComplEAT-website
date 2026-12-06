const form = document.getElementById('authForm');

if (form) {
  document.getElementById('tabClinician')?.parentElement?.remove();
  form.innerHTML = `
    <section class="rounded-xl bg-surface-container-low p-space-md">
      <p class="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">Shared demo account</p>
      <p class="font-body-md text-body-md text-on-surface mt-space-xs">Open the ComplEAT clinician workspace with synthetic sample records.</p>
      <p class="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">This public demo is read-only. All patient examples are fictional.</p>
      <button class="mt-space-md w-full rounded-lg bg-primary px-space-md py-space-sm font-label-md text-label-md font-bold text-on-primary hover:bg-primary-container" id="demoLoginButton" type="button">Open demo workspace</button>
      <p class="mt-space-xs text-body-sm text-error" id="demoLoginStatus" role="status" aria-live="polite"></p>
    </section>`;

  const button = document.getElementById('demoLoginButton');
  const status = document.getElementById('demoLoginStatus');

  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Opening the demo workspace…';
    try {
      const response = await fetch('/api/auth/demo', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error('Demo sign-in is unavailable right now.');
      window.location.assign('/clinician/dashboard/');
    } catch (error) {
      status.textContent = error.message;
      button.disabled = false;
    }
  });
}
