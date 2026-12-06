
    // Toggle Modal Logic
    const modal = document.getElementById('patientRegisterModal');
    const openBtn = document.getElementById('registerPatientModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelModalBtn');

    openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    if (new URLSearchParams(window.location.search).get('action') === 'register') modal.classList.remove('hidden');
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

    // Row Menu Dropdown Handler
    function toggleRowMenu(menuId) {
      const allMenus = document.querySelectorAll('[id^="menu-"]');
      allMenus.forEach(m => {
        if (m.id !== menuId) m.classList.add('hidden');
      });
      const target = document.getElementById(menuId);
      if (target) {
        target.classList.toggle('hidden');
      }
    }

    // Dismiss dropdown on window click
    window.addEventListener('click', function(e) {
      if (!e.target.closest('[onclick^="toggleRowMenu"]') && !e.target.closest('[id^="menu-"]')) {
        document.querySelectorAll('[id^="menu-"]').forEach(m => m.classList.add('hidden'));
      }
    });

    // Client-side search simulation
    const searchInput = document.getElementById('searchInput');
    const tableBody = document.querySelector('#patientDataTable tbody');
    searchInput.addEventListener('input', function(e) {
      const query = e.target.value.toLowerCase();
      const rows = tableBody.querySelectorAll('tr');
      let visibleCount = 0;

      rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        if (text.includes(query)) {
          row.style.display = '';
          visibleCount++;
        } else {
          row.style.display = 'none';
        }
      });
      
      const stats = document.getElementById('tableFilterStats');
      if (stats) {
        stats.innerText = `Showing ${visibleCount} filtered patients`;
      }
    });

    // Submit private clinician patient records through the authenticated API.
    async function handlePatientRegistration(e) {
      e.preventDefault();
      const form = e.currentTarget;
      const status = document.getElementById('patientFormStatus');
      const templateResult = document.getElementById('noteTemplateResult');
      const saveButton = form.querySelector('button[type="submit"]');
      const data = new FormData(form);
      status.classList.remove('hidden');
      status.classList.remove('text-error', 'text-secondary');
      status.classList.add('text-on-surface-variant');
      status.textContent = 'Saving patient…';
      templateResult.classList.add('hidden');
      saveButton.disabled = true;
      try {
        const response = await fetch('/api/patients', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.get('name'),
            caregiverName: data.get('caregiverName') || '',
            caregiverRelation: '',
            age: Number(data.get('age')),
            sex: data.get('sex'),
            primaryConcern: data.get('primaryConcern'),
            careType: data.get('careType')
          })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Patient could not be saved.');
        status.classList.remove('text-on-surface-variant');
        status.classList.add('text-secondary');
        status.textContent = 'Patient saved. Review the note template below before using it.';
        document.getElementById('noteTemplateText').value = result.noteTemplate || '';
        templateResult.classList.remove('hidden');
        form.reset();
      } catch (error) {
        status.classList.remove('text-on-surface-variant');
        status.classList.add('text-error');
        status.textContent = error.message;
      } finally {
        saveButton.disabled = false;
      }
    }

    document.getElementById('newPatientForm')?.addEventListener('submit', handlePatientRegistration);

    // Export CSV Trigger Simulation
    document.getElementById('exportBtn').addEventListener('click', () => {
      alert('Generating verified patient roster with caloric telemetry (CSV/PDF export initiated)...');
    });
  