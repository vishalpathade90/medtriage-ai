/* ============================================================
   Provider Dashboard — Logic, Mock Data & Charts
   ============================================================ */

// ── Mock Patient Data ────────────────────────────────────────
const MOCK_PATIENTS = [
  {
    id: 1, name: 'Ananya Sharma', initials: 'AS', age: 42,
    triage: 'EMERGENCY', severity: 9,
    chief_complaint: 'Severe chest pain radiating to left arm, shortness of breath',
    assessment: 'Symptoms strongly suggestive of acute coronary syndrome. Immediate cardiac evaluation required.',
    conditions: [
      { name: 'Acute Myocardial Infarction', probability: 72, description: 'Classic STEMI presentation' },
      { name: 'Unstable Angina', probability: 20, description: 'Cardiac ischemia without necrosis' }
    ],
    specialist: 'Cardiologist',
    submitted: '08:14 AM', medications: 'Aspirin 81mg', conditions_hx: 'Hypertension',
    action_steps: ['Call emergency services immediately', 'Chew aspirin if not allergic', 'Do not drive yourself'],
    emergency_signs: 'ECG changes, troponin elevation indicate cardiac emergency'
  },
  {
    id: 2, name: 'Rajiv Mehta', initials: 'RM', age: 28,
    triage: 'EMERGENCY', severity: 8,
    chief_complaint: 'Sudden severe headache, worst of my life, with neck stiffness',
    assessment: 'Thunderclap headache with meningism — requires urgent neurological and infectious disease assessment. Subarachnoid haemorrhage and bacterial meningitis must be ruled out immediately.',
    conditions: [
      { name: 'Subarachnoid Haemorrhage', probability: 45, description: 'Ruptured intracranial aneurysm' },
      { name: 'Bacterial Meningitis', probability: 35, description: 'Purulent CNS infection' }
    ],
    specialist: 'Neurosurgeon / Neurologist',
    submitted: '09:02 AM', medications: 'None', conditions_hx: 'None known',
    action_steps: ['Emergency CT scan', 'Lumbar puncture if CT negative', 'Blood cultures and IV antibiotics'],
    emergency_signs: 'Altered consciousness, photophobia, or petechial rash require immediate action'
  },
  {
    id: 3, name: 'Priya Iyer', initials: 'PI', age: 34,
    triage: 'URGENT', severity: 7,
    chief_complaint: 'High fever 39.8°C for 3 days, severe body ache, headache',
    assessment: 'Febrile illness with systemic symptoms in tropical region — dengue fever, malaria, or severe influenza should be considered. Dengue NS1 antigen test recommended.',
    conditions: [
      { name: 'Dengue Fever', probability: 55, description: 'Aedes mosquito-borne flavivirus' },
      { name: 'Influenza A', probability: 30, description: 'Seasonal or H1N1 influenza' },
      { name: 'Malaria', probability: 15, description: 'Plasmodium species infection' }
    ],
    specialist: 'Infectious Disease Specialist',
    submitted: '09:45 AM', medications: 'Paracetamol', conditions_hx: 'None',
    action_steps: ['CBC with dengue NS1', 'Peripheral blood smear', 'Hydration monitoring'],
    emergency_signs: 'Bleeding, severe abdominal pain, rapid breathing warrant emergency care'
  },
  {
    id: 4, name: 'Vikram Singh', initials: 'VS', age: 55,
    triage: 'URGENT', severity: 6,
    chief_complaint: 'Worsening shortness of breath on mild exertion, ankle swelling',
    assessment: 'Dyspnea on exertion with dependent edema in a middle-aged male with likely cardiovascular risk factors suggests decompensated heart failure or significant pulmonary pathology.',
    conditions: [
      { name: 'Congestive Heart Failure', probability: 60, description: 'Reduced ejection fraction likely' },
      { name: 'COPD Exacerbation', probability: 25, description: 'Chronic obstructive airflow limitation' }
    ],
    specialist: 'Cardiologist',
    submitted: '10:20 AM', medications: 'Metformin, Atorvastatin', conditions_hx: 'Type 2 Diabetes',
    action_steps: ['Chest X-ray', 'BNP / NT-proBNP levels', 'Echo cardiogram', '2D Echo within 48h'],
    emergency_signs: 'Acute respiratory distress or oxygen saturation below 90% requires emergency care'
  },
  {
    id: 5, name: 'Meera Nair', initials: 'MN', age: 29,
    triage: 'ROUTINE', severity: 4,
    chief_complaint: 'Persistent lower back pain for 2 weeks, worse in morning',
    assessment: 'Mechanical low back pain with morning stiffness pattern. The chronology and distribution suggest inflammatory vs. mechanical back pain. Red flags should be ruled out.',
    conditions: [
      { name: 'Mechanical Low Back Pain', probability: 65, description: 'Musculoskeletal strain' },
      { name: 'Ankylosing Spondylitis', probability: 20, description: 'HLA-B27 associated spondyloarthropathy' }
    ],
    specialist: 'Rheumatologist / Physiotherapist',
    submitted: '11:05 AM', medications: 'Ibuprofen PRN', conditions_hx: 'None',
    action_steps: ['X-ray lumbar spine', 'HLA-B27 testing if inflammatory features', 'Physiotherapy referral'],
    emergency_signs: 'Saddle anesthesia or bowel/bladder changes require immediate assessment'
  },
  {
    id: 6, name: 'Arjun Patel', initials: 'AP', age: 19,
    triage: 'ROUTINE', severity: 3,
    chief_complaint: 'Sore throat, runny nose, mild fever 37.8°C for 2 days',
    assessment: 'Presentation consistent with viral upper respiratory tract infection. Low probability of Group A Streptococcal pharyngitis based on Centor criteria.',
    conditions: [
      { name: 'Viral URTI', probability: 75, description: 'Rhinovirus or coronavirus infection' },
      { name: 'Streptococcal Pharyngitis', probability: 20, description: 'Group A Strep — throat culture recommended' }
    ],
    specialist: 'General Practitioner',
    submitted: '11:30 AM', medications: 'None', conditions_hx: 'None',
    action_steps: ['Rapid strep test', 'Rest and hydration', 'Paracetamol for symptom relief'],
    emergency_signs: 'Difficulty swallowing, stridor, or high fever over 39.5°C requires urgent attention'
  },
  {
    id: 7, name: 'Kavita Desai', initials: 'KD', age: 47,
    triage: 'SELF-CARE', severity: 2,
    chief_complaint: 'Mild headache for 1 day, no fever, stress at work lately',
    assessment: 'Tension-type headache in the context of occupational stress. No red flag features. Suitable for self-management with OTC analgesia and lifestyle measures.',
    conditions: [
      { name: 'Tension Headache', probability: 85, description: 'Stress-related bilateral headache' }
    ],
    specialist: 'No referral needed',
    submitted: '12:15 PM', medications: 'None', conditions_hx: 'None',
    action_steps: ['Paracetamol or ibuprofen as needed', 'Adequate hydration and sleep', 'Stress reduction techniques', 'Follow up if symptoms persist >7 days'],
    emergency_signs: 'Sudden severe headache, visual changes, or neck stiffness require immediate care'
  },
];

// ── Initialize Dashboard ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderQueuePreview();
  renderFullQueue();
  renderPatientsTable();
  renderTopConditions();
  initNavigation();
  initQueueFilters();
  initModal();
  initCharts();
});

// ── Navigation ───────────────────────────────────────────────
function initNavigation() {
  document.querySelectorAll('.nav-item[data-section]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      switchSection(item.dataset.section);
    });
  });
}

function switchSection(name) {
  // Update nav
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  document.querySelector(`[data-section="${name}"]`)?.classList.add('active');

  // Show/hide sections
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  const target = document.getElementById(`section-${name}`);
  if (target) target.classList.remove('hidden');

  // Update header
  const titles = {
    overview: ['Overview', 'Monday, June 15, 2026'],
    queue: ['Triage Queue', `${MOCK_PATIENTS.length} patients waiting`],
    patients: ['All Patients', 'Patient management'],
    analytics: ['Analytics', 'AI performance & insights'],
  };
  const [title, sub] = titles[name] || ['Dashboard', ''];
  document.getElementById('pageTitle').textContent = title;
  document.getElementById('pageSubtitle').textContent = sub;
}

window.switchSection = switchSection;

// ── Queue Preview ────────────────────────────────────────────
function renderQueuePreview() {
  const el = document.getElementById('triageQueuePreview');
  const top = MOCK_PATIENTS.slice(0, 4);

  el.innerHTML = top.map(p => `
    <div class="queue-item" onclick="openPatientModal(${p.id})">
      <div class="patient-avatar av-${p.triage.toLowerCase().replace('-','')}">${p.initials}</div>
      <div>
        <p class="queue-patient-name">${p.name}</p>
        <p class="queue-chief-complaint">${p.chief_complaint}</p>
      </div>
      <span class="triage-pill pill-${p.triage.toLowerCase().replace('-','')}">
        ${p.triage}
      </span>
      <span class="queue-time">${p.submitted}</span>
    </div>
  `).join('');
}

// ── Full Queue ───────────────────────────────────────────────
function renderFullQueue(filter = 'ALL') {
  const el = document.getElementById('fullQueueList');
  const patients = filter === 'ALL' ? MOCK_PATIENTS : MOCK_PATIENTS.filter(p => p.triage === filter);

  const severityColors = {
    1: '#22C9A0', 2: '#22C9A0', 3: '#22C9A0',
    4: '#F6AD55', 5: '#F6AD55', 6: '#F6AD55',
    7: '#FC8181', 8: '#FC8181', 9: '#E53E3E', 10: '#E53E3E'
  };

  el.innerHTML = patients.map(p => `
    <div class="queue-list-item" onclick="openPatientModal(${p.id})">
      <div class="patient-avatar av-${p.triage.toLowerCase().replace('-','')}">${p.initials}</div>
      <div>
        <p class="queue-patient-name">${p.name}, ${p.age}</p>
        <p class="queue-chief-complaint" style="max-width:400px">${p.chief_complaint}</p>
        <p style="font-size:11px;color:var(--muted);margin:2px 0 0">Submitted ${p.submitted}</p>
      </div>
      <div>
        <p style="font-size:11px;color:var(--muted);margin:0 0 5px">Severity</p>
        <div class="severity-bar">
          <div class="severity-fill" style="width:${p.severity*10}%;background:${severityColors[p.severity]}"></div>
        </div>
        <p style="font-size:11px;color:var(--muted);margin:4px 0 0">${p.severity}/10</p>
      </div>
      <span class="triage-pill pill-${p.triage.toLowerCase().replace('-','')}">${p.triage}</span>
      <button class="review-btn" onclick="event.stopPropagation();openPatientModal(${p.id})">Review →</button>
    </div>
  `).join('');
}

// ── Queue Filters ────────────────────────────────────────────
function initQueueFilters() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderFullQueue(btn.dataset.filter);
    });
  });
}

// ── Patients Table ───────────────────────────────────────────
function renderPatientsTable() {
  const tbody = document.getElementById('patientsTableBody');
  tbody.innerHTML = MOCK_PATIENTS.map(p => `
    <tr>
      <td>
        <div class="patient-name-cell">
          <div class="patient-avatar av-${p.triage.toLowerCase().replace('-','')}" style="width:28px;height:28px;font-size:11px">${p.initials}</div>
          ${p.name}
        </div>
      </td>
      <td>${p.age}</td>
      <td style="color:var(--muted)">${p.submitted}</td>
      <td style="max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.chief_complaint}</td>
      <td><span class="triage-pill pill-${p.triage.toLowerCase().replace('-','')}">${p.triage}</span></td>
      <td>
        <button class="action-btn" onclick="openPatientModal(${p.id})">Review</button>
      </td>
    </tr>
  `).join('');
}

// ── Top Conditions ───────────────────────────────────────────
function renderTopConditions() {
  const conditions = [
    { name: 'Viral URTI', count: 12 },
    { name: 'Dengue Fever', count: 8 },
    { name: 'Hypertension', count: 6 },
    { name: 'Type 2 Diabetes', count: 5 },
    { name: 'Low Back Pain', count: 4 },
  ];
  const max = conditions[0].count;
  const el = document.getElementById('topConditions');
  el.innerHTML = conditions.map((c, i) => `
    <div class="condition-rank-item">
      <span class="rank-num">${i+1}</span>
      <span class="rank-name">${c.name}</span>
      <div class="rank-bar-wrap">
        <div class="rank-bar" style="width:${Math.round(c.count/max*100)}%"></div>
      </div>
      <span class="rank-count">${c.count}</span>
    </div>
  `).join('');
}

// ── Charts ───────────────────────────────────────────────────
function initCharts() {
  // Symptom Distribution
  const symptomCtx = document.getElementById('symptomChart')?.getContext('2d');
  if (symptomCtx) {
    new Chart(symptomCtx, {
      type: 'bar',
      data: {
        labels: ['Fever', 'Headache', 'Chest Pain', 'Back Pain', 'Cough', 'Breathlessness', 'Abdominal'],
        datasets: [{
          data: [12, 9, 4, 6, 8, 5, 3],
          backgroundColor: '#22C9A0',
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#E2E8F0' }, ticks: { font: { size: 11 } } },
          x: { grid: { display: false }, ticks: { font: { size: 11 } } }
        }
      }
    });
  }

  // Triage Donut
  const triageCtx = document.getElementById('triageChart')?.getContext('2d');
  if (triageCtx) {
    new Chart(triageCtx, {
      type: 'doughnut',
      data: {
        labels: ['Emergency', 'Urgent', 'Routine', 'Self-Care'],
        datasets: [{
          data: [2, 7, 18, 7],
          backgroundColor: ['#E53E3E', '#D97706', '#3182CE', '#22C9A0'],
          borderWidth: 0,
          hoverOffset: 4,
        }]
      },
      options: {
        responsive: true,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { size: 11 }, padding: 12, boxWidth: 12 }
          }
        }
      }
    });
  }

  // Weekly Chart
  const weeklyCtx = document.getElementById('weeklyChart')?.getContext('2d');
  if (weeklyCtx) {
    new Chart(weeklyCtx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'],
        datasets: [
          {
            label: 'Total',
            data: [28, 35, 31, 42, 38, 25, 34],
            borderColor: '#22C9A0',
            backgroundColor: 'rgba(34,201,160,0.08)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
          },
          {
            label: 'Urgent+Emergency',
            data: [4, 6, 5, 9, 7, 3, 9],
            borderColor: '#E53E3E',
            backgroundColor: 'rgba(229,62,62,0.06)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'top', labels: { font: { size: 12 }, padding: 16 } } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#E2E8F0' }, ticks: { font: { size: 11 } } },
          x: { grid: { display: false }, ticks: { font: { size: 11 } } }
        }
      }
    });
  }
}

// ── Patient Modal ────────────────────────────────────────────
function openPatientModal(id) {
  const patient = MOCK_PATIENTS.find(p => p.id === id);
  if (!patient) return;

  const triageColors = {
    'EMERGENCY': '#E53E3E',
    'URGENT':    '#D97706',
    'ROUTINE':   '#3182CE',
    'SELF-CARE': '#22C9A0',
  };

  const color = triageColors[patient.triage];

  document.getElementById('modalContent').innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
      <div class="patient-avatar av-${patient.triage.toLowerCase().replace('-','')}" style="width:48px;height:48px;font-size:16px">${patient.initials}</div>
      <div>
        <h2 style="font-size:20px;margin:0;font-weight:600">${patient.name}</h2>
        <p style="font-size:13px;color:var(--muted);margin:2px 0 0">Age ${patient.age} · Submitted ${patient.submitted}</p>
      </div>
      <span class="triage-pill pill-${patient.triage.toLowerCase().replace('-','')}" style="margin-left:auto;font-size:13px;padding:5px 14px">${patient.triage}</span>
    </div>

    <div style="background:var(--surface);border-radius:10px;padding:14px 16px;margin-bottom:16px">
      <p style="font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px">Chief Complaint</p>
      <p style="font-size:14px;color:var(--navy)">${patient.chief_complaint}</p>
    </div>

    <div style="background:var(--surface);border-radius:10px;padding:14px 16px;margin-bottom:16px">
      <p style="font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px">AI Assessment</p>
      <p style="font-size:13px;color:var(--slate);line-height:1.7">${patient.assessment}</p>
    </div>

    <div style="margin-bottom:16px">
      <p style="font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px">Possible Conditions</p>
      ${patient.conditions.map(c => `
        <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
          <div style="width:40px;height:40px;border-radius:50%;background:${c.probability>60?'#FFF5F5':c.probability>35?'#FFFBEB':'var(--teal-light)'};color:${c.probability>60?'var(--danger)':c.probability>35?'var(--warning)':'var(--teal-dark)'};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0">
            ${c.probability}%
          </div>
          <div>
            <p style="font-size:14px;font-weight:600;margin:0">${c.name}</p>
            <p style="font-size:12px;color:var(--muted);margin:2px 0 0">${c.description}</p>
          </div>
        </div>
      `).join('')}
    </div>

    <div style="margin-bottom:16px">
      <p style="font-size:12px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px">Recommended Steps</p>
      ${patient.action_steps.map(s => `
        <div style="display:flex;gap:10px;padding:5px 0;font-size:13px;color:var(--slate)">
          <span style="color:var(--teal);font-weight:700">→</span><span>${s}</span>
        </div>
      `).join('')}
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
      <div style="background:var(--surface);border-radius:8px;padding:12px">
        <p style="font-size:11px;color:var(--muted);margin:0 0 4px">Medications</p>
        <p style="font-size:13px;font-weight:500;margin:0">${patient.medications}</p>
      </div>
      <div style="background:var(--surface);border-radius:8px;padding:12px">
        <p style="font-size:11px;color:var(--muted);margin:0 0 4px">Specialist Referral</p>
        <p style="font-size:13px;font-weight:500;margin:0;color:var(--teal-dark)">${patient.specialist}</p>
      </div>
    </div>

    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn-primary" onclick="document.getElementById('patientModal').classList.add('hidden')">Close</button>
      <button class="btn-outline" onclick="alert('Referral sent to ${patient.specialist}')">Send Referral</button>
      <button class="btn-outline" onclick="alert('Calling ${patient.name}...')">📞 Contact Patient</button>
    </div>
  `;

  document.getElementById('patientModal').classList.remove('hidden');
}

window.openPatientModal = openPatientModal;

// ── Modal Close ──────────────────────────────────────────────
function initModal() {
  document.getElementById('modalClose').addEventListener('click', () => {
    document.getElementById('patientModal').classList.add('hidden');
  });

  document.getElementById('patientModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.classList.add('hidden');
    }
  });
}
