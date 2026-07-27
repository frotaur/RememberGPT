const statusDot = document.querySelector('.status-dot');
const statusText = document.getElementById('status-text');
const backendBadge = document.getElementById('backend-badge');

export function setStatus(state, message) {
  statusDot.className = 'status-dot ' + state;
  statusText.textContent = message;
}

export function setBackendBadge(backend) {
  backendBadge.textContent = backend.toUpperCase();
  backendBadge.className = 'backend-badge ' + backend;
}
