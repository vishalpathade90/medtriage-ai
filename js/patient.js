/* ============================================================
   Patient Portal — UI Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initQuickTags();
  initCharCounter();
  initSeveritySlider();
  initStepNav();
  initVoiceInput();
});

/* ── Quick Tags ── */
function initQuickTags() {
  const tags = document.querySelectorAll('.tag');
  const textarea = document.getElementById('symptomText');

  tags.forEach(tag => {
    tag.addEventListener('click', () => {
      const symptom = tag.dataset.symptom;
      tag.classList.toggle('selected');

      const current = textarea.value.trim();
      if (tag.classList.contains('selected')) {
        textarea.value = current ? current + ', ' + symptom : symptom;
      } else {
        const re = new RegExp(',?\\s*' + symptom, 'gi');
        textarea.value = textarea.value.replace(re, '').replace(/^,\s*/, '').trim();
      }
      textarea.dispatchEvent(new Event('input'));
    });
  });
}

/* ── Char Counter ── */
function initCharCounter() {
  const textarea = document.getElementById('symptomText');
  const counter  = document.getElementById('charCount');

  textarea.addEventListener('input', () => {
    const len = textarea.value.length;
    counter.textContent = `${len} / 1000`;
    counter.style.color = len > 900 ? 'var(--danger)' : 'var(--muted)';
    if (len > 1000) textarea.value = textarea.value.slice(0, 1000);
  });
}

/* ── Severity Slider ── */
function initSeveritySlider() {
  const slider = document.getElementById('severitySlider');
  const value  = document.getElementById('severityValue');

  const colors = {
    1: '#22C9A0', 2: '#22C9A0', 3: '#68D391',
    4: '#F6AD55', 5: '#F6AD55',
    6: '#FC8181', 7: '#FC8181',
    8: '#E53E3E', 9: '#E53E3E', 10: '#E53E3E'
  };

  slider.addEventListener('input', () => {
    const v = parseInt(slider.value);
    value.textContent = v;
    value.style.color = colors[v] || 'var(--teal-dark)';
  });
}

/* ── Step Navigation ── */
function initStepNav() {
  const panels = [
    document.getElementById('panel1'),
    document.getElementById('panel2'),
    document.getElementById('panel3'),
  ];

  const steps = [
    document.getElementById('step1'),
    document.getElementById('step2'),
    document.getElementById('step3'),
  ];

  function goToStep(n) {
    panels.forEach((p, i) => p.classList.toggle('hidden', i !== n));
    steps.forEach((s, i) => {
      s.classList.toggle('active', i === n);
      s.classList.toggle('completed', i < n);
    });

    // Scroll to top of section
    document.getElementById('checker').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.getElementById('nextToStep2').addEventListener('click', () => {
    const text = document.getElementById('symptomText').value.trim();
    if (!text) {
      showToast('Please describe your symptoms first.', 'warning');
      return;
    }
    goToStep(1);
  });

  document.getElementById('backToStep1').addEventListener('click', () => goToStep(0));

  document.getElementById('analyzeBtn').addEventListener('click', async () => {
    // Check for emergency flags
    const flags = ['flag1','flag2','flag3','flag4','flag5'].filter(id =>
      document.getElementById(id).checked
    );

    if (flags.length > 0) {
      showEmergencyAlert();
      return;
    }

    goToStep(2);
    await runAnalysis();
  });

  document.getElementById('startOver').addEventListener('click', () => {
    document.getElementById('symptomText').value = '';
    document.getElementById('durationSelect').value = '';
    document.getElementById('severitySlider').value = 5;
    document.getElementById('severityValue').textContent = '5';
    document.getElementById('patientAge').value = '';
    document.getElementById('patientSex').value = '';
    document.getElementById('conditions').value = '';
    document.getElementById('medications').value = '';
    document.querySelectorAll('.flag-check input').forEach(cb => cb.checked = false);
    document.querySelectorAll('.tag.selected').forEach(t => t.classList.remove('selected'));
    document.getElementById('charCount').textContent = '0 / 1000';
    goToStep(0);
  });

  document.getElementById('saveReport')?.addEventListener('click', saveReport);
  document.getElementById('shareDoctor')?.addEventListener('click', shareWithDoctor);
}

/* ── Analysis ── */
async function runAnalysis() {
  const loading = document.getElementById('loadingState');
  const results = document.getElementById('resultsState');

  loading.classList.remove('hidden');
  results.classList.add('hidden');

  const payload = collectFormData();

  try {
    const analysis = await window.analyzeSymptoms(payload);
    renderResults(analysis);
  } catch (err) {
    console.error(err);
    renderFallbackResults(payload);
  } finally {
    loading.classList.add('hidden');
    results.classList.remove('hidden');
  }
}

function collectFormData() {
  return {
    symptoms:    document.getElementById('symptomText').value.trim(),
    duration:    document.getElementById('durationSelect').value,
    severity:    parseInt(document.getElementById('severitySlider').value),
    age:         document.getElementById('patientAge').value,
    sex:         document.getElementById('patientSex').value,
    conditions:  document.getElementById('conditions').value,
    medications: document.getElementById('medications').value,
    flags:       ['flag1','flag2','flag3','flag4','flag5','flag6']
                   .filter(id => document.getElementById(id).checked)
                   .map(id => document.getElementById(id).parentElement.textContent.trim()),
  };
}

function renderResults(data) {
  // Triage Banner
  const banner = document.getElementById('triageBanner');
  const triageLevels = {
    'EMERGENCY':  { cls: 'emergency',  icon: '🚨', text: 'EMERGENCY — Seek immediate emergency care (911/999)' },
    'URGENT':     { cls: 'urgent',     icon: '⚠️',  text: 'URGENT — Visit urgent care or ED within 2–4 hours'  },
    'ROUTINE':    { cls: 'routine',    icon: '🏥',  text: 'ROUTINE — Schedule a doctor appointment this week'  },
    'SELF-CARE':  { cls: 'self-care',  icon: '💊',  text: 'SELF-CARE — Manageable at home with monitoring'    },
  };

  const triage = triageLevels[data.triage] || triageLevels['ROUTINE'];
  banner.className = `triage-banner ${triage.cls}`;
  banner.innerHTML = `<span style="font-size:22px">${triage.icon}</span><span>${triage.text}</span>`;

  // Assessment
  document.getElementById('aiAssessment').innerHTML = `<p>${data.assessment}</p>`;

  // Conditions
  const condEl = document.getElementById('possibleConditions');
  condEl.innerHTML = (data.conditions || []).map(c => `
    <div class="condition-item">
      <div class="condition-probability ${c.probability > 60 ? 'prob-high' : c.probability > 35 ? 'prob-medium' : 'prob-low'}">
        ${c.probability}%
      </div>
      <div>
        <div class="condition-name">${c.name}</div>
        <div class="condition-desc">${c.description}</div>
      </div>
    </div>
  `).join('');

  // Action
  const actionEl = document.getElementById('recommendedAction');
  actionEl.innerHTML = `
    <p style="margin-bottom:10px">${data.action_summary}</p>
    <ul class="action-steps">
      ${(data.action_steps || []).map(s => `<li>${s}</li>`).join('')}
    </ul>
  `;

  // Emergency signs
  document.getElementById('emergencySigns').textContent = data.emergency_signs || 'Seek immediate care if you develop severe chest pain, difficulty breathing, or loss of consciousness.';

  // Specialist
  const specEl = document.getElementById('specialistInfo');
  if (data.specialist) {
    specEl.innerHTML = `
      <div class="specialist-badge">${data.specialist.type}</div>
      <p>${data.specialist.reason}</p>
    `;
  } else {
    specEl.innerHTML = '<p>General Practitioner recommended for initial evaluation.</p>';
  }

  // Store for report
  window._lastAnalysis = { payload: collectFormData(), result: data };
}

function renderFallbackResults(payload) {
  const severity = payload.severity;
  let triage, assessment;

  if (severity >= 8) {
    triage = 'URGENT';
    assessment = `Based on your described symptoms with high severity (${severity}/10), urgent medical evaluation is recommended. The AI could not perform a complete analysis, but your symptom severity warrants prompt attention from a healthcare provider.`;
  } else {
    triage = 'ROUTINE';
    assessment = `Your symptoms have been noted. While a complete AI analysis was unavailable, we recommend consulting with your primary care physician to discuss: ${payload.symptoms.substring(0, 120)}...`;
  }

  renderResults({
    triage,
    assessment,
    conditions: [
      { name: 'Assessment pending', description: 'Please consult a healthcare provider for diagnosis', probability: 0 }
    ],
    action_summary: 'Professional medical evaluation recommended.',
    action_steps: [
      'Contact your primary care physician',
      'Keep a symptom diary with dates and times',
      'Note any changes in symptoms',
      'Bring this report to your appointment'
    ],
    emergency_signs: 'Call emergency services if symptoms worsen rapidly, especially if you experience chest pain, difficulty breathing, or fainting.',
    specialist: null
  });
}

/* ── Voice Input ── */
function initVoiceInput() {
  const btn = document.getElementById('voiceBtn');
  const textarea = document.getElementById('symptomText');

  if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
    btn.style.opacity = '0.4';
    btn.title = 'Voice input not supported in this browser';
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isRecording = false;

  btn.addEventListener('click', () => {
    if (isRecording) {
      recognition?.stop();
      return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isRecording = true;
      btn.classList.add('recording');
      btn.title = 'Click to stop recording';
    };

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      const current = textarea.value.trim();
      textarea.value = current ? current + ' ' + transcript : transcript;
      textarea.dispatchEvent(new Event('input'));
    };

    recognition.onend = () => {
      isRecording = false;
      btn.classList.remove('recording');
      btn.title = 'Voice input';
    };

    recognition.onerror = (e) => {
      console.error('Speech error:', e.error);
      isRecording = false;
      btn.classList.remove('recording');
      showToast('Voice input failed. Please try again.', 'error');
    };

    recognition.start();
  });
}

/* ── Emergency Alert ── */
function showEmergencyAlert() {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:1000;
    display:flex;align-items:center;justify-content:center;padding:20px;
  `;
  modal.innerHTML = `
    <div style="background:white;border-radius:16px;padding:40px;max-width:480px;text-align:center;">
      <div style="font-size:48px;margin-bottom:16px;">🚨</div>
      <h2 style="color:#E53E3E;margin-bottom:12px;font-size:22px;">Emergency Warning Signs Detected</h2>
      <p style="color:#4A5568;margin-bottom:24px;line-height:1.7;">
        You have indicated one or more emergency warning signs. <strong>Please seek immediate medical attention</strong> or call your local emergency number.
      </p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
        <a href="tel:911" style="background:#E53E3E;color:white;border:none;border-radius:8px;padding:12px 24px;font-size:15px;font-weight:600;text-decoration:none;cursor:pointer;">📞 Call Emergency Services</a>
        <button onclick="this.closest('[style*=fixed]').remove()" style="background:white;color:#4A5568;border:1px solid #E2E8F0;border-radius:8px;padding:12px 20px;font-size:14px;cursor:pointer;">Continue Assessment</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
}

/* ── Save Report ── */
function saveReport() {
  const data = window._lastAnalysis;
  if (!data) return;

  const report = `
MedTriage AI — Symptom Analysis Report
Generated: ${new Date().toLocaleString()}
===========================================

SYMPTOMS: ${data.payload.symptoms}
DURATION: ${data.payload.duration || 'Not specified'}
SEVERITY: ${data.payload.severity}/10

TRIAGE LEVEL: ${data.result.triage}
ASSESSMENT:
${data.result.assessment}

POSSIBLE CONDITIONS:
${(data.result.conditions || []).map(c => `• ${c.name} (${c.probability}%) — ${c.description}`).join('\n')}

RECOMMENDED ACTIONS:
${data.result.action_summary}
${(data.result.action_steps || []).map(s => `→ ${s}`).join('\n')}

SPECIALIST REFERRAL:
${data.result.specialist ? `${data.result.specialist.type}: ${data.result.specialist.reason}` : 'General Practitioner'}

===========================================
DISCLAIMER: This report is for informational purposes only and does not constitute medical advice. Always consult a qualified healthcare professional.
  `.trim();

  const blob = new Blob([report], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `medtriage-report-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Report saved!', 'success');
}

/* ── Share with Doctor ── */
function shareWithDoctor() {
  showToast('Feature coming soon — report can be emailed from your account.', 'info');
}

/* ── Toast Notifications ── */
function showToast(msg, type = 'info') {
  const colors = {
    success: 'var(--teal)',
    warning: 'var(--warning)',
    error:   'var(--danger)',
    info:    '#3182CE',
  };

  const toast = document.createElement('div');
  toast.style.cssText = `
    position:fixed;bottom:24px;right:24px;z-index:9999;
    background:white;border:1px solid var(--border);
    border-left:4px solid ${colors[type]};
    border-radius:10px;padding:14px 20px;
    font-size:14px;color:var(--navy);font-weight:500;
    box-shadow:0 4px 24px rgba(0,0,0,0.12);
    animation:slideIn 0.25s ease;
    max-width:300px;
  `;
  toast.textContent = msg;

  const style = document.createElement('style');
  style.textContent = `@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`;
  document.head.appendChild(style);

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

window.showToast = showToast;
