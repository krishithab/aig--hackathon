const API_BASE = '/api';

export async function submitTriage(answers) {
  const res = await fetch(`${API_BASE}/triage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answers),
  });
  if (!res.ok) throw new Error(`Triage failed: ${res.status}`);
  return res.json();
}

export async function submitFhir(sessionData) {
  const res = await fetch(`${API_BASE}/fhir/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sessionData),
  });
  if (!res.ok) throw new Error(`FHIR submit failed: ${res.status}`);
  return res.json();
}

export async function transcribeVoice(audioBlob, language) {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');
  formData.append('language', language);
  const res = await fetch(`${API_BASE}/voice/transcribe`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error(`Transcription failed: ${res.status}`);
  return res.json();
}

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function submitVitals(payload) {
  const res = await fetch(`${API_BASE}/vitals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Vitals session failed: ${res.status}`);
  return res.json();
}
