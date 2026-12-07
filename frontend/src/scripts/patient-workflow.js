const workflowView = document.getElementById('patientWorkflowView');
const emptyState = document.getElementById('patientWorkflowEmpty');
const syntheticView = document.getElementById('syntheticProfileView');
const query = new URLSearchParams(window.location.search);
const patientId = query.get('id');

function setStatus(message, tone = 'neutral') {
  const element = document.getElementById('workflowStatus');
  if (!element) return;
  element.textContent = message;
  element.className = 'rounded-lg p-space-sm font-body-sm text-body-sm ' +
    (tone === 'error' ? 'bg-error-container text-on-error-container' : 'bg-surface-container text-on-surface-variant');
  element.classList.remove('hidden');
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function formatDate(value) {
  if (!value) return 'Date not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date not available' : date.toLocaleString();
}

function appendRecord(container, title, details, date) {
  if (!container) return;
  const item = element('li', 'rounded-lg bg-surface-container-low p-space-sm');
  const heading = element('div', 'font-label-md text-label-md font-semibold text-on-surface', title || 'Untitled draft');
  const description = element('p', 'mt-1 whitespace-pre-wrap font-body-sm text-body-sm text-on-surface-variant', details);
  const metadata = element('p', 'mt-2 font-label-sm text-label-sm text-on-surface-variant', 'Draft · ' + formatDate(date));
  item.append(heading, description, metadata);
  container.append(item);
}

function showEmptyState(message) {
  workflowView?.classList.add('hidden');
  syntheticView?.classList.add('hidden');
  if (emptyState) {
    emptyState.classList.remove('hidden');
    const copy = document.getElementById('patientWorkflowEmptyMessage');
    if (copy) copy.textContent = message;
  }
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {})
    }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
  return result;
}

async function loadRecords() {
  const [assessmentsResult, plansResult] = await Promise.all([
    requestJson('/api/assessments?patientId=' + encodeURIComponent(patientId)),
    requestJson('/api/diet-plans?patientId=' + encodeURIComponent(patientId))
  ]);
  const assessmentList = document.getElementById('assessmentList');
  const planList = document.getElementById('dietPlanList');
  assessmentList.replaceChildren();
  planList.replaceChildren();

  const assessments = assessmentsResult.assessments || [];
  const plans = plansResult.dietPlans || [];
  document.getElementById('assessmentCount').textContent = String(assessments.length);
  document.getElementById('dietPlanCount').textContent = String(plans.length);

  if (!assessments.length) assessmentList.append(element('li', 'text-body-sm text-on-surface-variant', 'No assessments yet.'));
  assessments.forEach((record) => appendRecord(
    assessmentList,
    record.title + ' · ' + record.assessmentType,
    record.note,
    record.createdAt
  ));

  if (!plans.length) planList.append(element('li', 'text-body-sm text-on-surface-variant', 'No diet plans yet.'));
  plans.forEach((record) => {
    const detailText = Object.entries(record.details || {})
      .filter(([, value]) => value)
      .map(([key, value]) => key.replace(/[A-Z]/g, (letter) => ' ' + letter.toLowerCase()) + ': ' + value)
      .join('\n');
    appendRecord(planList, record.title, detailText || 'No plan details', record.createdAt);
  });
}

async function submitDraft(event, kind) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const data = new FormData(form);
  const patientData = { patientId };
  let endpoint;
  let payload;

  if (kind === 'assessment') {
    endpoint = '/api/assessments';
    payload = {
      ...patientData,
      assessmentType: data.get('assessmentType'),
      title: data.get('title'),
      note: data.get('note')
    };
  } else {
    endpoint = '/api/diet-plans';
    payload = {
      ...patientData,
      title: data.get('title'),
      details: {
        clinicalGoals: data.get('clinicalGoals'),
        mealStructure: data.get('mealStructure'),
        foodsToConsider: data.get('foodsToConsider'),
        foodsToAvoid: data.get('foodsToAvoid'),
        monitoringNotes: data.get('monitoringNotes')
      }
    };
  }

  let draftSaved = false;
  button.disabled = true;
  setStatus('Saving draft…');
  try {
    await requestJson(endpoint, { method: 'POST', body: JSON.stringify(payload) });
    draftSaved = true;
    form.reset();
    await loadRecords();
    setStatus(kind === 'assessment' ? 'Assessment draft saved.' : 'Diet plan draft saved.');
  } catch (error) {
    setStatus(draftSaved ? 'Draft saved, but the list could not refresh. Reload this workspace before submitting again.' : error.message, draftSaved ? 'neutral' : 'error');
  } finally {
    button.disabled = false;
  }
}

function installProfileTabInteraction() {
  document.querySelectorAll('main nav button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('main nav button').forEach((tab) => {
        tab.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm');
        tab.classList.add('text-on-surface-variant');
      });
      button.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm');
      button.classList.remove('text-on-surface-variant');
    });
  });
}

async function loadPrivateWorkflow() {
  if (!workflowView || !patientId) return;
  const result = await requestJson('/api/patients/' + encodeURIComponent(patientId));
  const patient = result.patient;

  workflowView.classList.remove('hidden');
  syntheticView?.classList.add('hidden');
  emptyState?.classList.add('hidden');
  document.getElementById('workflowPatientName').textContent = patient.name;
  document.getElementById('workflowPatientMeta').textContent =
    [patient.age + ' years', patient.sex, patient.careType].filter(Boolean).join(' · ');
  document.getElementById('workflowPatientConcern').textContent = patient.primaryConcern;
  document.getElementById('workflowPatientCaregiver').textContent = patient.caregiverName || 'Not recorded';

  document.getElementById('assessmentForm').addEventListener('submit', (event) => submitDraft(event, 'assessment'));
  document.getElementById('dietPlanForm').addEventListener('submit', (event) => submitDraft(event, 'diet-plan'));
  await loadRecords();
}

async function start() {
  installProfileTabInteraction();
  try {
    const session = await requestJson('/api/auth/session');
    if (session.user?.isDemo) return;

    if (!patientId) {
      showEmptyState('Choose a patient from your private directory to create or review drafts.');
      return;
    }
    await loadPrivateWorkflow();
  } catch (error) {
    if (patientId) showEmptyState(error.message || 'This patient is not available in your private records.');
  }
}

start();
