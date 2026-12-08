import { COURSES, LEARNING_PATHS, CAREERS, FAQS, STATS, TESTIMONIALS, CERTIFICATES } from '../data/mockData';

const API_BASE = '/api';

export const MOCK_STUDENTS_DB = [
  { id: 'std_01', name: 'Priya Sundaram', email: 'priya@example.com' },
  { id: 'std_02', name: 'Arun Kumar', email: 'arun@example.com' },
  { id: 'std_03', name: 'Rahul M', email: 'rahul@example.com' },
  { id: 'std_04', name: 'Kavitha R', email: 'kavitha@example.com' }
];

async function fetchJson(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options,
    });
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        return { ...payload, success: false, _httpError: true, _status: res.status };
      }
      return { success: false, _httpError: true, _status: res.status, message: res.statusText || 'Request failed' };
    }
    return payload;
  } catch (err) {
    console.warn(`[API] Fetching ${endpoint} error:`, err);
    return null;
  }
}

export const api = {
  // Courses & Course Management
  getCourses: async () => {
    const data = await fetchJson('/courses');
    return Array.isArray(data) ? data : COURSES;
  },
  getCourseBySlug: async (slug) => {
    if (!slug) return null;
    const target = String(slug).trim().toLowerCase();
    const courses = await api.getCourses();
    return (
      courses.find((c) => {
        const cSlug = String(c.slug || '').toLowerCase();
        const cId = String(c.id || '').toLowerCase();
        const cTitleSlug = String(c.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return cSlug === target || cId === target || cTitleSlug === target;
      }) || null
    );
  },
  createCourse: async (courseData) => {
    const data = await fetchJson('/courses', {
      method: 'POST',
      body: JSON.stringify(courseData)
    });
    return data || { success: false, message: 'Failed to create course' };
  },
  updateCourse: async (courseData) => {
    const data = await fetchJson('/courses', {
      method: 'PUT',
      body: JSON.stringify(courseData)
    });
    return data || { success: false, message: 'Failed to update course' };
  },
  deleteCourse: async (courseId) => {
    const data = await fetchJson(`/courses?id=${encodeURIComponent(courseId)}`, {
      method: 'DELETE'
    });
    return data || { success: false, message: 'Failed to delete course' };
  },

  // Quiz Questions CRUD Management
  getQuizQuestions: async (courseId) => {
    const endpoint = courseId ? `/quiz?courseId=${encodeURIComponent(courseId)}` : '/quiz';
    const data = await fetchJson(endpoint);
    return Array.isArray(data) ? data : [];
  },
  createQuizQuestion: async (questionData) => {
    const data = await fetchJson('/quiz', {
      method: 'POST',
      body: JSON.stringify(questionData)
    });
    return data || { success: false };
  },
  updateQuizQuestion: async (questionData) => {
    const data = await fetchJson('/quiz', {
      method: 'PUT',
      body: JSON.stringify(questionData)
    });
    return data || { success: false };
  },
  deleteQuizQuestion: async (questionId) => {
    const data = await fetchJson(`/quiz?id=${encodeURIComponent(questionId)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  // Learning Paths & Content
  getLearningPaths: async () => LEARNING_PATHS,
  getCareers: async () => CAREERS,
  getFaqs: async () => FAQS,
  getStats: async () => STATS,

  // Testimonials / Reviews (Public approved vs Admin Moderation)
  getTestimonials: async () => {
    const data = await fetchJson('/testimonials');
    return Array.isArray(data) ? data : TESTIMONIALS;
  },

  getAdminReviews: async () => {
    const data = await fetchJson('/admin/reviews');
    return Array.isArray(data) ? data : [];
  },

  submitReview: async (reviewData) => {
    const data = await fetchJson('/testimonials', {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
    return data || { success: false, message: 'Unable to submit review. Please try again.' };
  },

  approveReview: async (reviewId) => {
    const data = await fetchJson('/admin/reviews', {
      method: 'PUT',
      body: JSON.stringify({ id: reviewId, action: 'approve' })
    });
    return data || { success: false };
  },

  rejectReview: async (reviewId) => {
    const data = await fetchJson('/admin/reviews', {
      method: 'PUT',
      body: JSON.stringify({ id: reviewId, action: 'reject' })
    });
    return data || { success: false };
  },

  toggleVerifiedStudent: async (reviewId, currentVerified) => {
    const data = await fetchJson('/admin/reviews', {
      method: 'PUT',
      body: JSON.stringify({ id: reviewId, action: 'toggleVerified', verified: !currentVerified })
    });
    return data || { success: false };
  },

  deleteReview: async (reviewId) => {
    const data = await fetchJson(`/admin/reviews?id=${encodeURIComponent(reviewId)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  // Certificates & Public Verification
  getAdminCertificates: async () => {
    const data = await fetchJson('/admin/certificates');
    if (data && Array.isArray(data)) {
      const seen = new Set();
      return data.filter(c => {
        const idKey = (c.id || c.certificateId || '').toString().trim().toUpperCase();
        if (!idKey || seen.has(idKey)) return false;
        seen.add(idKey);
        return true;
      });
    }
    return [];
  },

  issueCertificate: async (certData) => {
    const data = await fetchJson('/admin/certificates', {
      method: 'POST',
      body: JSON.stringify(certData)
    });
    return data || { success: false };
  },

  approveCertificateStatus: async (certId) => {
    const data = await fetchJson('/admin/certificates', {
      method: 'PUT',
      body: JSON.stringify({ id: certId, status: 'ISSUED' })
    });
    return data || { success: false };
  },

  deleteCertificateRecord: async (certId) => {
    const data = await fetchJson(`/admin/certificates?id=${encodeURIComponent(certId)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  verifyCertificate: async (certId) => {
    if (!certId || !certId.trim()) {
      return { valid: false, message: 'Please enter a valid Certificate ID.' };
    }
    const cleanId = certId.trim().toUpperCase();
    const data = await fetchJson(`/certificates/verify/${encodeURIComponent(cleanId)}`);

    if (data) {
      if (data.valid) return data;
      return {
        valid: false,
        message: data.message || `Certificate ID "${certId}" was not found in our verification registry.`
      };
    }

    // Network completely unreachable fallback only for official sample IDs
    const cert = CERTIFICATES.find((c) => (c.certificateId || c.id || '').toString().trim().toUpperCase() === cleanId);
    if (cert) {
      return { valid: true, certificate: cert };
    }
    return { valid: false, message: `Unable to reach verification registry. Please check your connection and try again.` };
  },

  // Student Roster
  getStudentsDirectory: async () => {
    const data = await fetchJson('/admin/students');
    return Array.isArray(data) ? data : [];
  },

  // Dynamic Authentication
  loginStudent: async (email, password) => {
    const data = await fetchJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role: 'student' })
    });
    if (data && !data._httpError) return data;
    return { success: false, message: data?.message || 'Invalid email address or password.' };
  },

  registerStudent: async (name, email, password) => {
    const data = await fetchJson('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    if (data && !data._httpError) return data;
    return { success: false, message: data?.message || 'Account creation failed. Please try again.' };
  },

  loginAdmin: async (email, password) => {
    const data = await fetchJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role: 'admin' })
    });
    if (data && !data._httpError) return data;
    return { success: false, message: data?.message || 'Invalid admin credentials.' };
  },

  // Admin Real-Time Database Statistics
  getAdminStats: async () => {
    const data = await fetchJson('/admin/stats');
    return (data && typeof data === 'object' && !Array.isArray(data) && !data._httpError) ? data : {
      totalStudents: 0,
      totalCourses: 0,
      totalBatches: 0,
      totalEnrollments: 0,
      totalQuizzes: 0,
      totalQuizAttempts: 0,
      passedStudents: 0,
      failedStudents: 0,
      certificatesIssued: 0,
      reviewsReceived: 0,
      avgReviewRating: '5.0',
      totalPayments: 0,
      totalRevenue: 0
    };
  },

  // Razorpay Payments & Admin Payments Management
  createPaymentOrder: async (orderPayload) => {
    const data = await fetchJson('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify(orderPayload)
    });
    return data || { success: false, message: 'Failed to create payment order' };
  },
  verifyPayment: async (verifyPayload) => {
    const data = await fetchJson('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(verifyPayload)
    });
    return data || { success: false, message: 'Failed to verify payment' };
  },
  getAdminPayments: async () => {
    const data = await fetchJson('/admin/payments');
    if (data && !data._httpError && Array.isArray(data.payments)) {
      return data;
    }
    return {
      payments: [],
      summary: {
        totalRevenue: 0,
        totalRevenueDisplay: '₹0',
        paidCount: 0,
        createdCount: 0,
        failedCount: 0,
        totalCount: 0
      }
    };
  },
  deleteAdminPayment: async (id) => {
    const data = await fetchJson(`/admin/payments?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  // Batches Management
  getBatches: async () => {
    const data = await fetchJson('/admin/batches');
    return Array.isArray(data) ? data : [];
  },
  createBatch: async (batchData) => {
    const data = await fetchJson('/admin/batches', {
      method: 'POST',
      body: JSON.stringify(batchData)
    });
    return data || { success: false };
  },
  updateBatch: async (batchData) => {
    const data = await fetchJson('/admin/batches', {
      method: 'PUT',
      body: JSON.stringify(batchData)
    });
    return data || { success: false };
  },
  deleteBatch: async (batchId) => {
    const data = await fetchJson(`/admin/batches?id=${encodeURIComponent(batchId)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },
  addStudentsToBatch: async (batchId, students) => {
    const data = await fetchJson('/admin/batches', {
      method: 'PUT',
      body: JSON.stringify({ id: batchId, action: 'add_students', students })
    });
    return data || { success: false };
  },
  removeStudentFromBatch: async (batchId, studentEmail) => {
    const data = await fetchJson('/admin/batches', {
      method: 'PUT',
      body: JSON.stringify({ id: batchId, action: 'remove_student', removeStudentEmail: studentEmail })
    });
    return data || { success: false };
  },
  updateBatchGmeet: async (batchId, gmeetLink, gmeetExpiresAt) => {
    const data = await fetchJson('/admin/batches', {
      method: 'PUT',
      body: JSON.stringify({ id: batchId, action: 'update_gmeet', gmeetLink, gmeetExpiresAt })
    });
    return data || { success: false };
  },
  sendBatchGmeetEmail: async (batchId, customSubject, customMessage) => {
    const data = await fetchJson('/admin/batches/send-gmeet', {
      method: 'POST',
      body: JSON.stringify({ batchId, customSubject, customMessage })
    });
    return data || { success: false, message: 'Failed to send Google Meet emails' };
  },
  getStudentBatches: async (email) => {
    const data = await fetchJson(`/student/batches?email=${encodeURIComponent(email || '')}`);
    return Array.isArray(data) ? data : [];
  },
  getStudentEnrollments: async (email) => {
    const data = await fetchJson(`/student/enrollments?email=${encodeURIComponent(email || '')}`);
    if (data && !data._httpError && Array.isArray(data.enrollments)) {
      return data;
    }
    return { enrollments: [], payments: [] };
  },

  // Enrollments & Workshops
  submitEnrollment: async (enrollmentData) => {
    const data = await fetchJson('/enrollments', {
      method: 'POST',
      body: JSON.stringify(enrollmentData)
    });
    return data || { success: false, message: 'Failed to save enrollment' };
  },

  registerWorkshop: async (workshopData) => {
    const data = await fetchJson('/workshops/register', {
      method: 'POST',
      body: JSON.stringify(workshopData)
    });
    return data || { success: false, message: 'Failed to save workshop registration' };
  },

  submitAssessment: async (assessmentData) => {
    const data = await fetchJson('/assessments', {
      method: 'POST',
      body: JSON.stringify(assessmentData)
    });
    return data || { success: false, message: 'Failed to record assessment score' };
  },

  // Contact Us Form Submissions & Admin Management
  submitContactForm: async (contactData) => {
    const data = await fetchJson('/contact', {
      method: 'POST',
      body: JSON.stringify(contactData)
    });
    return data || { success: false, message: 'Failed to submit contact message' };
  },

  getAdminContactMessages: async () => {
    const data = await fetchJson('/admin/contact');
    return Array.isArray(data) ? data : [];
  },

  updateContactMessageStatus: async (id, status) => {
    const data = await fetchJson('/admin/contact', {
      method: 'PUT',
      body: JSON.stringify({ id, status })
    });
    return data || { success: false };
  },

  deleteContactMessage: async (id) => {
    const data = await fetchJson(`/admin/contact?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  // Password Reset Methods
  forgotPassword: async (email) => {
    const data = await fetchJson('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
    return data || { success: false, message: 'Unable to reach password recovery service.' };
  },

  verifyResetToken: async (token) => {
    const data = await fetchJson('/auth/verify-reset-token', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
    return data || { valid: false, message: 'This password reset link is invalid or has expired.' };
  },

  resetPassword: async (token, newPassword) => {
    const data = await fetchJson('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword })
    });
    return data || { success: false, message: 'Password reset failed.' };
  },

  // Resource Submission & Admin Management Methods
  submitCollegeTraining: async (formData) => {
    const data = await fetchJson('/resources/college-training', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    return data || { success: false, message: 'Submission failed' };
  },
  getAdminCollegeTraining: async () => {
    const data = await fetchJson('/admin/resources/college-training');
    return Array.isArray(data) ? data : [];
  },
  updateCollegeTrainingStatus: async (id, status) => {
    const data = await fetchJson('/admin/resources/college-training', {
      method: 'PUT',
      body: JSON.stringify({ id, status })
    });
    return data || { success: false };
  },
  deleteCollegeTraining: async (id) => {
    const data = await fetchJson(`/admin/resources/college-training?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  submitCorporateTraining: async (formData) => {
    const data = await fetchJson('/resources/corporate-training', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    return data || { success: false, message: 'Submission failed' };
  },
  getAdminCorporateTraining: async () => {
    const data = await fetchJson('/admin/resources/corporate-training');
    return Array.isArray(data) ? data : [];
  },
  updateCorporateTrainingStatus: async (id, status) => {
    const data = await fetchJson('/admin/resources/corporate-training', {
      method: 'PUT',
      body: JSON.stringify({ id, status })
    });
    return data || { success: false };
  },
  deleteCorporateTraining: async (id) => {
    const data = await fetchJson(`/admin/resources/corporate-training?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  submitCareerApplication: async (formData) => {
    const data = await fetchJson('/resources/career-applications', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    return data || { success: false, message: 'Submission failed' };
  },
  getAdminCareerApplications: async () => {
    const data = await fetchJson('/admin/resources/career-applications');
    return Array.isArray(data) ? data : [];
  },
  updateCareerApplicationStatus: async (id, status) => {
    const data = await fetchJson('/admin/resources/career-applications', {
      method: 'PUT',
      body: JSON.stringify({ id, status })
    });
    return data || { success: false };
  },
  deleteCareerApplication: async (id) => {
    const data = await fetchJson(`/admin/resources/career-applications?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  }
};
