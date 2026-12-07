const modal = document.getElementById('patientRegisterModal');
const openBtn = document.getElementById('registerPatientModalBtn');
const closeBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelModalBtn');
const form = document.getElementById('newPatientForm');
const status = document.getElementById('patientFormStatus');
const tableBody = document.querySelector('#patientDataTable tbody');
const searchInput = document.getElementById('searchInput');
let privatePatients = [];
let privateMode = false;

openBtn?.addEventListener('click', () => modal?.classList.remove('hidden'));
closeBtn?.addEventListener('click', () => modal?.classList.add('hidden'));
cancelBtn?.addEventListener('click', () => modal?.classList.add('hidden'));

function toggleRowMenu(menuId) {
  document.querySelectorAll('[id^="menu-"]').forEach((menu) => {
    if (menu.id !== menuId) menu.classList.add('hidden');
  });
  document.getElementById(menuId)?.classList.toggle('hidden');
}
window.toggleRowMenu = toggleRowMenu;

window.addEventListener('click', (event) => {
  if (!event.target.closest('[onclick^="toggleRowMenu"]') && !event.target.closest('[id^="menu-"]')) {
    document.querySelectorAll('[id^="menu-"]').forEach((menu) => menu.classList.add('hidden'));
  }
});

function setFormStatus(message, tone = 'neutral') {
  if (!status) return;
  status.textContent = message;
  status.classList.remove('hidden', 'text-error', 'text-secondary', 'text-on-surface-variant');
  status.classList.add(tone === 'error' ? 'text-error' : tone === 'success' ? 'text-secondary' : 'text-on-surface-variant');
}

function setReadOnlyDemo() {
  if (openBtn) {
    openBtn.disabled = true;
    openBtn.title = 'The public demo is read-only.';
    openBtn.querySelector('span:last-child').textContent = 'Read-only demo';
  }
  form?.querySelectorAll('input, select, textarea, button[type="submit"]').forEach((control) => {
    control.disabled = true;
  });
  setFormStatus('Public demo is read-only. Patient creation is available in a private clinician workspace.');
}

function setPrivateWorkflowNotice() {
  document.getElementById('demoStatsDeck')?.classList.add('hidden');
  document.getElementById('demoClinicalPanel')?.classList.add('hidden');
  document.getElementById('demoPagination')?.classList.add('hidden');
  document.getElementById('privateWorkflowNotice')?.classList.remove('hidden');
  document.getElementById('demoReadonlyNotice')?.classList.add('hidden');
  document.getElementById('exportBtn')?.classList.add('hidden');
  ['nutritionistFilter', 'statusFilter', 'ageFilter', 'followUpFilter'].forEach((id) => {
    document.getElementById(id)?.parentElement?.classList.add('hidden');
  });
}

function createCell(row, primary, secondary = '') {
  const cell = document.createElement('td');
  cell.className = 'px-space-md py-3.5 text-on-surface';
  const main = document.createElement('span');
  main.className = 'block font-body-sm text-body-sm font-medium';
  main.textContent = primary || '—';
  cell.append(main);
  if (secondary) {
    const sub = document.createElement('span');
    sub.className = 'mt-0.5 block text-xs text-on-surface-variant';
    sub.textContent = secondary;
    cell.append(sub);
  }
  row.append(cell);
}

function renderPrivatePatient(patient) {
  const row = document.createElement('tr');
  row.className = 'border-b border-outline-variant/30 hover:bg-surface-container-low';
  createCell(row, patient.id, patient.careType);
  createCell(row, patient.name, patient.caregiverName ? 'Caregiver: ' + patient.caregiverName : 'No caregiver recorded');
  createCell(row, patient.age + ' yrs', patient.sex);
  createCell(row, patient.primaryConcern);
  createCell(row, 'Review drafts in workspace');
  createCell(row, 'Review drafts in workspace');
  createCell(row, 'Not tracked');
  createCell(row, 'Not scheduled');

  const actions = document.createElement('td');
  actions.className = 'px-space-md py-3.5';
  const link = document.createElement('a');
  link.className = 'inline-flex rounded-lg bg-primary px-space-sm py-1.5 font-label-sm text-label-sm font-semibold text-on-primary hover:bg-primary-container';
  link.href = '/clinician/patient-profile/?id=' + encodeURIComponent(patient.id);
  link.textContent = 'Open workspace';
  actions.append(link);
  row.append(actions);
  return row;
}

function filterPrivatePatients() {
  if (!privateMode || !tableBody) return;
  const term = searchInput?.value.trim().toLowerCase() || '';
  const rows = [...tableBody.querySelectorAll('tr[data-private-patient]')];
  let visible = 0;
  rows.forEach((row) => {
    const matches = row.textContent.toLowerCase().includes(term);
    row.classList.toggle('hidden', !matches);
    if (matches) visible += 1;
  });
  const stats = document.getElementById('tableFilterStats');
  if (stats) stats.textContent = 'Showing ' + visible + ' of ' + rows.length + ' private patients';
}

async function loadPrivatePatients() {
  const response = await fetch('/api/patients', { credentials: 'same-origin', cache: 'no-store' });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Private patient records could not be loaded.');

  privatePatients = result.patients || [];
  tableBody?.replaceChildren();
  if (tableBody && privatePatients.length) {
    privatePatients.forEach((patient) => {
      const row = renderPrivatePatient(patient);
      row.dataset.privatePatient = 'true';
      tableBody.append(row);
    });
  } else if (tableBody) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 9;
    cell.className = 'px-space-md py-space-lg text-center text-body-sm text-on-surface-variant';
    cell.textContent = 'No private patients yet. Register a patient to begin a clinician-reviewed workflow.';
    row.append(cell);
    tableBody.append(row);
  }
  privateMode = true;
  filterPrivatePatients();
}

async function configurePatientPage() {
  try {
    const sessionResponse = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' });
    if (!sessionResponse.ok) return;
    const session = await sessionResponse.json();
    if (session.user?.isDemo) {
      setReadOnlyDemo();
      return;
    }

    privateMode = true;
    setPrivateWorkflowNotice();
    tableBody?.replaceChildren();
    const loadingStats = document.getElementById('tableFilterStats');
    if (loadingStats) loadingStats.textContent = 'Loading your private patients…';
    const readyResponse = await fetch('/api/auth/status', { credentials: 'same-origin', cache: 'no-store' });
    const readiness = readyResponse.ok ? await readyResponse.json() : {};
    const canWrite = readiness.clinicalWritesEnabled === true;

    if (openBtn) {
      openBtn.disabled = !canWrite;
      if (!canWrite) {
        openBtn.title = 'Private patient storage is not enabled yet.';
        openBtn.querySelector('span:last-child').textContent = 'Entry not configured';
      }
    }
    if (form) {
      form.querySelectorAll('input, select, textarea, button[type="submit"]').forEach((control) => {
        control.disabled = !canWrite;
      });
    }
    if (!canWrite) {
      document.getElementById('privateWorkflowNotice').textContent = 'Private clinician access is active, but patient writes are disabled until persistent storage is configured. Use fictional records only during setup.';
      setFormStatus('Private patient storage is not enabled yet.');
    }
    await loadPrivatePatients();
  } catch (error) {
    const stats = document.getElementById('tableFilterStats');
    if (stats) stats.textContent = error.message;
  }
}

searchInput?.addEventListener('input', () => {
  if (privateMode) filterPrivatePatients();
  else {
    const term = searchInput.value.toLowerCase();
    tableBody?.querySelectorAll('tr').forEach((row) => {
      row.style.display = row.innerText.toLowerCase().includes(term) ? '' : 'none';
    });
  }
});

async function handlePatientRegistration(event) {
  event.preventDefault();
  const saveButton = form.querySelector('button[type="submit"]');
  const data = new FormData(form);
  const templateResult = document.getElementById('noteTemplateResult');
  let patientSaved = false;
  setFormStatus('Saving patient…');
  templateResult?.classList.add('hidden');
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
    patientSaved = true;

    document.getElementById('noteTemplateText').value = result.noteTemplate || '';
    const workspaceLink = document.getElementById('openPatientWorkspace');
    workspaceLink.href = '/clinician/patient-profile/?id=' + encodeURIComponent(result.patient.id);
    workspaceLink.classList.remove('hidden');
    templateResult?.classList.remove('hidden');
    setFormStatus('Patient saved. Open the workspace to create an assessment and diet-plan draft.', 'success');
    form.reset();
    await loadPrivatePatients();
  } catch (error) {
    setFormStatus(patientSaved ? 'Patient saved, but the directory could not refresh. Reopen the directory before submitting again.' : error.message, patientSaved ? 'success' : 'error');
  } finally {
    saveButton.disabled = false;
  }
}

form?.addEventListener('submit', handlePatientRegistration);
document.getElementById('exportBtn')?.addEventListener('click', () => {
  alert('CSV/PDF export is a demo preview and is not available for private records.');
});

configurePatientPage();
