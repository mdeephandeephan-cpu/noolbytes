import { COURSES, LEARNING_PATHS, EVENTS, BLOG_POSTS, TESTIMONIALS, CERTIFICATES, CAREERS, FAQS, STATS } from '../data/mockData';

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
      },
      ...options,
    });
    return await res.json();
  } catch (err) {
    console.warn(`[API] Fetching ${endpoint} error:`, err);
  }
  return null;
}

export const api = {
  // Courses & Course Management
  getCourses: async () => {
    const data = await fetchJson('/courses');
    return Array.isArray(data) ? data : COURSES;
  },
  getCourseBySlug: async (slug) => {
    const courses = await api.getCourses();
    return courses.find((c) => c.slug === slug || c.id === slug) || courses[0];
  },
  createCourse: async (courseData) => {
    const data = await fetchJson('/courses', {
      method: 'POST',
      body: JSON.stringify(courseData)
    });
    return data || { success: false };
  },
  updateCourse: async (courseData) => {
    const data = await fetchJson('/courses', {
      method: 'PUT',
      body: JSON.stringify(courseData)
    });
    return data || { success: false };
  },
  deleteCourse: async (courseId) => {
    const data = await fetchJson(`/courses?id=${courseId}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  // Quiz Questions CRUD Management
  getQuizQuestions: async (courseId) => {
    const endpoint = courseId ? `/quiz?courseId=${courseId}` : '/quiz';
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
    const data = await fetchJson(`/quiz?id=${questionId}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  },

  // Learning Paths, Events, Posts
  getLearningPaths: async () => LEARNING_PATHS,
  getEvents: async () => EVENTS,
  getBlogPosts: async () => BLOG_POSTS,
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
    return Array.isArray(data) ? data : TESTIMONIALS;
  },

  submitReview: async (reviewData) => {
    const data = await fetchJson('/testimonials', {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
    return data || { success: true, message: 'Review submitted for admin approval.' };
  },

  approveReview: async (reviewId) => {
    return await fetchJson('/admin/reviews', {
      method: 'PUT',
      body: JSON.stringify({ id: reviewId, action: 'approve' })
    }) || { success: true };
  },

  rejectReview: async (reviewId) => {
    return await fetchJson('/admin/reviews', {
      method: 'PUT',
      body: JSON.stringify({ id: reviewId, action: 'reject' })
    }) || { success: true };
  },

  toggleVerifiedStudent: async (reviewId, currentVerified) => {
    return await fetchJson('/admin/reviews', {
      method: 'PUT',
      body: JSON.stringify({ id: reviewId, action: 'toggleVerified', verified: !currentVerified })
    }) || { success: true };
  },

  deleteReview: async (reviewId) => {
    return await fetchJson(`/admin/reviews?id=${reviewId}`, {
      method: 'DELETE'
    }) || { success: true };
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
    return await fetchJson('/admin/certificates', {
      method: 'PUT',
      body: JSON.stringify({ id: certId, status: 'ISSUED' })
    }) || { success: true };
  },

  deleteCertificateRecord: async (certId) => {
    return await fetchJson(`/admin/certificates?id=${certId}`, {
      method: 'DELETE'
    }) || { success: true };
  },

  verifyCertificate: async (certId) => {
    if (!certId || !certId.trim()) {
      return { valid: false, message: 'Please enter a valid Certificate ID.' };
    }
    const cleanId = certId.trim().toUpperCase();
    const data = await fetchJson(`/certificates/verify/${encodeURIComponent(cleanId)}`);
    if (data && data.valid) return data;

    const cert = CERTIFICATES.find((c) => (c.certificateId || c.id || '').toString().trim().toUpperCase() === cleanId);
    if (cert) {
      return { valid: true, certificate: cert };
    }
    return { valid: false, message: `Certificate ID "${certId}" was not found in our verification registry. Please check the ID and try again.` };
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
    if (data) return data;
    return { success: false, message: 'Invalid email address or password.' };
  },

  registerStudent: async (name, email, password) => {
    const data = await fetchJson('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    if (data) return data;
    return { success: false, message: 'Account creation failed. Please try again.' };
  },

  loginAdmin: async (email, password) => {
    const data = await fetchJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role: 'admin' })
    });
    if (data) return data;
    return { success: false, message: 'Invalid admin credentials.' };
  },

  // Admin Real-Time Database Statistics
  getAdminStats: async () => {
    const data = await fetchJson('/admin/stats');
    return (data && typeof data === 'object' && !Array.isArray(data)) ? data : {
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
      avgReviewRating: '5.0'
    };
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
    const data = await fetchJson(`/admin/batches?id=${batchId}`, {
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

  // Enrollments & Workshops
  submitEnrollment: async (enrollmentData) => {
    const data = await fetchJson('/enrollments', {
      method: 'POST',
      body: JSON.stringify(enrollmentData)
    });
    return data || { success: true };
  },

  registerWorkshop: async (workshopData) => {
    const data = await fetchJson('/workshops/register', {
      method: 'POST',
      body: JSON.stringify(workshopData)
    });
    return data || { success: true };
  },

  submitAssessment: async (assessmentData) => {
    const data = await fetchJson('/assessments', {
      method: 'POST',
      body: JSON.stringify(assessmentData)
    });
    return data || { success: true };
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
    const data = await fetchJson(`/admin/contact?id=${id}`, {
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
    return data || { success: true, message: 'If an account exists with this email, a password reset link has been sent.' };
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
    const data = await fetchJson(`/admin/resources/college-training?id=${id}`, {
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
    const data = await fetchJson(`/admin/resources/corporate-training?id=${id}`, {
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
    const data = await fetchJson(`/admin/resources/career-applications?id=${id}`, {
      method: 'DELETE'
    });
    return data || { success: false };
  }
};
