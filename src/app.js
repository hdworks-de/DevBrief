import { buildLaunchKit } from './contentEngine.js';
import { sampleProject } from './sampleData.js';

const storageKey = 'devbrief-draft';
const form = document.querySelector('#projectForm');
const output = document.querySelector('#generatedOutput');
const toast = document.querySelector('#toast');
const tabs = [...document.querySelectorAll('.tab')];
const state = {
  activeTab: 'post',
  kit: null
};

const fields = {
  projectName: document.querySelector('#projectName'),
  audience: document.querySelector('#audience'),
  tone: document.querySelector('#tone'),
  notes: document.querySelector('#notes')
};

restoreDraft();
generateFromForm({ silent: true });

form.addEventListener('submit', (event) => {
  event.preventDefault();
  generateFromForm();
});

document.addEventListener('click', async (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  const tab = event.target.closest('[data-tab]')?.dataset.tab;

  if (tab) {
    setActiveTab(tab);
  }

  if (action === 'load-example') {
    fillForm(sampleProject);
    generateFromForm();
    showToast('Example loaded.');
  }

  if (action === 'clear-form') {
    fillForm({ projectName: '', audience: 'recruiters', tone: 'clear', notes: '' });
    localStorage.removeItem(storageKey);
    state.kit = null;
    output.textContent = 'Add project notes and generate your first kit.';
    updateScores({ clarity: 0, proof: 0, readiness: 0 });
    showToast('Draft cleared.');
  }

  if (action === 'copy-output') {
    await copyCurrentOutput();
  }
});

Object.values(fields).forEach((field) => {
  field.addEventListener('input', () => {
    persistDraft(readForm());
  });
});

function generateFromForm(options = {}) {
  const input = readForm();
  persistDraft(input);

  if (!input.notes.trim()) {
    if (!options.silent) {
      showToast('Add a few project notes first.');
    }
    return;
  }

  state.kit = buildLaunchKit(input);
  updateScores(state.kit.scores);
  renderOutput();

  if (!options.silent) {
    showToast('Career brief generated.');
  }
}

function setActiveTab(tab) {
  state.activeTab = tab;
  tabs.forEach((button) => {
    const isActive = button.dataset.tab === tab;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  });
  renderOutput();
}

function renderOutput() {
  if (!state.kit) {
    return;
  }
  output.textContent = state.kit.sections[state.activeTab];
}

function updateScores(scores) {
  document.querySelector('#clarityScore').textContent = scores.clarity;
  document.querySelector('#proofScore').textContent = scores.proof;
  document.querySelector('#readinessScore').textContent = scores.readiness;
  document.querySelector('#heroAudienceScore').textContent = `${Math.max(60, scores.clarity)}%`;
  document.querySelector('#heroProofScore').textContent = `${Math.max(55, scores.proof)}%`;
}

async function copyCurrentOutput() {
  const text = output.textContent.trim();

  if (!text || text.startsWith('Add project notes')) {
    showToast('Nothing to copy yet.');
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard.');
  } catch {
    output.focus();
    showToast('Select the text and copy it manually.');
  }
}

function readForm() {
  return {
    projectName: fields.projectName.value,
    audience: fields.audience.value,
    tone: fields.tone.value,
    notes: fields.notes.value
  };
}

function fillForm(values) {
  fields.projectName.value = values.projectName ?? '';
  fields.audience.value = values.audience ?? 'recruiters';
  fields.tone.value = values.tone ?? 'clear';
  fields.notes.value = values.notes ?? '';
  persistDraft(readForm());
}

function persistDraft(draft) {
  localStorage.setItem(storageKey, JSON.stringify(draft));
}

function restoreDraft() {
  const rawDraft = localStorage.getItem(storageKey);
  if (!rawDraft) {
    fillForm(sampleProject);
    return;
  }

  try {
    fillForm(JSON.parse(rawDraft));
  } catch {
    localStorage.removeItem(storageKey);
    fillForm(sampleProject);
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    toast.classList.remove('visible');
  }, 2200);
}
