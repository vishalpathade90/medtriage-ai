/**
 * api.js - Backend API Integration for MedTriage AI
 * Handles communication with backend API for symptom analysis
 * 
 * ⚠️ SECURITY WARNING:
 * Never expose API keys in frontend code in production.
 * All API calls must go through your secure backend proxy.
 * Your backend handles authentication and Claude API calls.
 */

// ============================================================================
// Configuration
// ============================================================================

const API_CONFIG = {
  // Set via environment variable in production
  // Example: API_BASE_URL=https://api.medtriage.com
  baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

// ============================================================================
// API Client
// ============================================================================

/**
 * Make API request with error handling
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Request options (method, body, headers)
 * @returns {Promise<Object>} Response data
 */
async function makeRequest(endpoint, options = {}) {
  const url = `${API_CONFIG.baseURL}${endpoint}`;
  
  const config = {
    method: options.method || 'GET',
    headers: {
      ...API_CONFIG.headers,
      ...options.headers
    },
    timeout: API_CONFIG.timeout
  };
  
  if (options.body) {
    config.body = JSON.stringify(options.body);
  }
  
  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Request failed for ${endpoint}:`, error);
    throw error;
  }
}

// ============================================================================
// Symptom Analysis
// ============================================================================

/**
 * Analyze patient symptoms using Claude AI (via backend)
 * @param {Object} data - Patient symptom data
 * @param {string} data.chiefComplaint - Chief complaint/reason for visit
 * @param {string} data.symptomDetails - Detailed symptom description
 * @returns {Promise<Object>} Analysis results with triage level and recommendations
 */
async function analyzeSymptoms(data) {
  try {
    const response = await makeRequest('/analysis/symptoms', {
      method: 'POST',
      body: {
        chiefComplaint: data.chiefComplaint,
        symptomDescription: data.symptomDetails,
        timestamp: new Date().toISOString()
      }
    });
    
    return normalizeAnalysisResponse(response);
  } catch (error) {
    console.error('Symptom analysis failed:', error);
    throw error;
  }
}

/**
 * Normalize analysis response to standard format
 * @param {Object} response - Raw API response
 * @returns {Object} Normalized response
 */
function normalizeAnalysisResponse(response) {
  return {
    triageLevel: response.triageLevel || 'non-urgent',
    confidence: response.confidence || 0.5,
    symptoms: (response.identifiedSymptoms || []).map(symptom => ({
      name: symptom.name || symptom,
      severity: symptom.severity || 'moderate',
      description: symptom.description || ''
    })),
    recommendations: response.recommendations || [],
    clinicalNotes: response.clinicalNotes || '',
    warningFlags: response.warningFlags || [],
    timestamp: new Date().toISOString()
  };
}

// ============================================================================
// Assessment Management
// ============================================================================

/**
 * Submit assessment for medical professional review
 * @param {Object} assessmentData - Complete assessment data
 * @returns {Promise<Object>} Submission confirmation
 */
async function submitAssessmentForReview(assessmentData) {
  try {
    const response = await makeRequest('/assessments', {
      method: 'POST',
      body: {
        ...assessmentData,
        submittedAt: new Date().toISOString()
      }
    });
    
    return response;
  } catch (error) {
    console.error('Failed to submit assessment:', error);
    throw error;
  }
}

/**
 * Fetch assessment history for patient
 * @param {string} patientId - Patient ID (optional, uses current user if not provided)
 * @returns {Promise<Array>} List of past assessments
 */
async function fetchAssessmentHistory(patientId) {
  try {
    const endpoint = patientId 
      ? `/assessments/patient/${patientId}` 
      : '/assessments/my-history';
    
    const response = await makeRequest(endpoint);
    return response.assessments || [];
  } catch (error) {
    console.error('Failed to fetch assessment history:', error);
    throw error;
  }
}

/**
 * Fetch specific assessment details
 * @param {string} assessmentId - Assessment ID
 * @returns {Promise<Object>} Assessment details
 */
async function fetchAssessmentDetails(assessmentId) {
  try {
    const response = await makeRequest(`/assessments/${assessmentId}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch assessment details:', error);
    throw error;
  }
}

// ============================================================================
// Provider Dashboard (Doctor)
// ============================================================================

/**
 * Fetch list of patients for provider
 * @param {Object} filters - Filter criteria
 * @returns {Promise<Array>} List of patients
 */
async function fetchProviderPatients(filters = {}) {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await makeRequest(`/provider/patients?${queryParams}`);
    return response.patients || [];
  } catch (error) {
    console.error('Failed to fetch patient list:', error);
    throw error;
  }
}

/**
 * Fetch assessment for provider review
 * @param {string} patientId - Patient ID
 * @returns {Promise<Object>} Assessment data
 */
async function fetchProviderAssessment(patientId) {
  try {
    const response = await makeRequest(`/provider/assessments/${patientId}`);
    return response;
  } catch (error) {
    console.error('Failed to fetch assessment for review:', error);
    throw error;
  }
}

/**
 * Approve assessment as provider
 * @param {string} patientId - Patient ID
 * @param {Object} approvalData - Provider's approval data
 * @returns {Promise<Object>} Approval confirmation
 */
async function providerApproveAssessment(patientId, approvalData) {
  try {
    const response = await makeRequest(`/provider/assessments/${patientId}/approve`, {
      method: 'POST',
      body: {
        clinicalNotes: approvalData.clinicalNotes,
        approvedAt: new Date().toISOString()
      }
    });
    
    return response;
  } catch (error) {
    console.error('Failed to approve assessment:', error);
    throw error;
  }
}

/**
 * Request revision for assessment
 * @param {string} patientId - Patient ID
 * @param {Object} revisionData - Revision request data
 * @returns {Promise<Object>} Revision request confirmation
 */
async function requestAssessmentRevision(patientId, revisionData) {
  try {
    const response = await makeRequest(`/provider/assessments/${patientId}/request-revision`, {
      method: 'POST',
      body: {
        reason: revisionData.reason,
        requestedAt: new Date().toISOString()
      }
    });
    
    return response;
  } catch (error) {
    console.error('Failed to request revision:', error);
    throw error;
  }
}

// ============================================================================
// User Management
// ============================================================================

/**
 * Get current user profile
 * @returns {Promise<Object>} User profile data
 */
async function getCurrentUser() {
  try {
    const response = await makeRequest('/auth/profile');
    return response;
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    throw error;
  }
}

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} Authentication token and user data
 */
async function loginUser(email, password) {
  try {
    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    
    // Store auth token
    if (response.token) {
      localStorage.setItem('authToken', response.token);
      API_CONFIG.headers['Authorization'] = `Bearer ${response.token}`;
    }
    
    return response;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}

/**
 * Logout user
 * @returns {Promise<void>}
 */
async function logoutUser() {
  try {
    await makeRequest('/auth/logout', { method: 'POST' });
    
    // Clear auth token
    localStorage.removeItem('authToken');
    delete API_CONFIG.headers['Authorization'];
  } catch (error) {
    console.error('Logout failed:', error);
    // Clear token anyway
    localStorage.removeItem('authToken');
    delete API_CONFIG.headers['Authorization'];
  }
}

// ============================================================================
// NLP & Text Processing
// ============================================================================

/**
 * Extract medical entities from text using NLP
 * @param {string} text - Input text to analyze
 * @returns {Promise<Object>} Extracted entities (symptoms, medications, etc.)
 */
async function extractMedicalEntities(text) {
  try {
    const response = await makeRequest('/nlp/extract-entities', {
      method: 'POST',
      body: { text }
    });
    
    return response;
  } catch (error) {
    console.error('Failed to extract medical entities:', error);
    throw error;
  }
}

/**
 * Get symptom suggestions based on input text
 * @param {string} query - Partial symptom query
 * @returns {Promise<Array>} Suggested symptoms
 */
async function getSymptomSuggestions(query) {
  try {
    const response = await makeRequest(`/nlp/symptom-suggestions?q=${encodeURIComponent(query)}`);
    return response.suggestions || [];
  } catch (error) {
    console.error('Failed to get suggestions:', error);
    return [];
  }
}

// ============================================================================
// Feedback & Reporting
// ============================================================================

/**
 * Submit feedback on assessment accuracy
 * @param {string} assessmentId - Assessment ID
 * @param {Object} feedback - Feedback data
 * @returns {Promise<Object>} Feedback confirmation
 */
async function submitFeedback(assessmentId, feedback) {
  try {
    const response = await makeRequest(`/assessments/${assessmentId}/feedback`, {
      method: 'POST',
      body: {
        rating: feedback.rating,
        comment: feedback.comment,
        submittedAt: new Date().toISOString()
      }
    });
    
    return response;
  } catch (error) {
    console.error('Failed to submit feedback:', error);
    throw error;
  }
}

/**
 * Report adverse outcome or concern
 * @param {string} assessmentId - Assessment ID
 * @param {Object} report - Report data
 * @returns {Promise<Object>} Report confirmation
 */
async function reportConcern(assessmentId, report) {
  try {
    const response = await makeRequest(`/assessments/${assessmentId}/report-concern`, {
      method: 'POST',
      body: {
        severity: report.severity,
        description: report.description,
        reportedAt: new Date().toISOString()
      }
    });
    
    return response;
  } catch (error) {
    console.error('Failed to submit report:', error);
    throw error;
  }
}

// ============================================================================
// Session Management & Token Handling
// ============================================================================

/**
 * Initialize API with stored authentication token
 */
function initializeAPI() {
  const token = localStorage.getItem('authToken');
  if (token) {
    API_CONFIG.headers['Authorization'] = `Bearer ${token}`;
  }
}

/**
 * Refresh authentication token
 * @returns {Promise<Object>} New token data
 */
async function refreshAuthToken() {
  try {
    const response = await makeRequest('/auth/refresh', { method: 'POST' });
    
    if (response.token) {
      localStorage.setItem('authToken', response.token);
      API_CONFIG.headers['Authorization'] = `Bearer ${response.token}`;
    }
    
    return response;
  } catch (error) {
    console.error('Token refresh failed:', error);
    // Clear invalid token
    localStorage.removeItem('authToken');
    delete API_CONFIG.headers['Authorization'];
    throw error;
  }
}

// ============================================================================
// Initialization
// ============================================================================

// Initialize API on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeAPI);
} else {
  initializeAPI();
}
