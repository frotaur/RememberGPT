import { detectWebGPU } from './backend.js';
import { loadModel, generate } from './model.js';
import { setStatus, setBackendBadge } from './ui.js';

const modelSelect = document.getElementById('model-select');
const btnDownload = document.getElementById('btn-download');
const btnAutocomplete = document.getElementById('btn-autocomplete');
const inputText = document.getElementById('input-text');
const maxTokensInput = document.getElementById('max-tokens');

let activeBackend = 'wasm';

detectWebGPU().then(supported => {
  activeBackend = supported ? 'webgpu' : 'wasm';
  setBackendBadge(activeBackend);
});

btnDownload.addEventListener('click', async () => {
  const modelId = modelSelect.value;

  btnDownload.disabled = true;
  modelSelect.disabled = true;
  btnAutocomplete.disabled = true;
  setStatus('loading', `Downloading ${modelId}... This may take a while.`);

  const result = await loadModel(modelId, activeBackend, (progress) => {
    if (progress.status === 'progress' && progress.total) {
      const pct = ((progress.loaded / progress.total) * 100).toFixed(1);
      setStatus('loading', `Downloading ${progress.file}: ${pct}%`);
    } else if (progress.status === 'initiate') {
      setStatus('loading', `Fetching ${progress.file}...`);
    } else if (progress.status === 'done') {
      setStatus('loading', `Loaded ${progress.file}`);
    }
  });

  if (result.success) {
    if (result.fallback) {
      activeBackend = 'wasm';
      setBackendBadge('wasm');
    }
    btnAutocomplete.disabled = false;
    setStatus('ready', `Model ready: ${modelId} (${result.backend.toUpperCase()})`);
  } else {
    setStatus('error', `Failed to load model: ${result.error}`);
  }

  btnDownload.disabled = false;
  modelSelect.disabled = false;
});

btnAutocomplete.addEventListener('click', async () => {
  const text = inputText.value.trim();
  if (!text) {
    setStatus('error', 'Please enter some text first.');
    return;
  }

  const maxTokens = parseInt(maxTokensInput.value) || 30;

  btnAutocomplete.disabled = true;
  btnDownload.disabled = true;
  setStatus('generating', 'Generating...');

  try {
    await generate(text, maxTokens, (token) => {
      inputText.value += token;
      inputText.scrollTop = inputText.scrollHeight;
    });
    setStatus('ready', `Generated ${maxTokens} tokens.`);
  } catch (err) {
    console.error(err);
    setStatus('error', `Generation failed: ${err.message}`);
  } finally {
    btnAutocomplete.disabled = false;
    btnDownload.disabled = false;
  }
});
