'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import { useToast } from '../../../context/ToastContext';
import AdminCertificateModal from '../../../components/AdminCertificateModal';

function safeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {}
  return '#';
}
import { 
  ShieldCheck, 
  Users, 
  BookOpen, 
  Award, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  BadgeCheck, 
  Plus, 
  Search, 
  DollarSign, 
  LogOut, 
  Calendar,
  Zap,
  Clock,
  Send,
  Eye,
  Printer,
  CheckCircle2,
  Filter,
  Edit,
  Mail,
  Phone,
  Layers,
  GraduationCap,
  Building2,
  Briefcase,
  FileText,
  RefreshCw,
  X,
  Video,
  ExternalLink,
  UserPlus,
  Save,
  AlertCircle,
  ArrowLeft,
  CreditCard,
  Menu,
  IndianRupee
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, mounted, logout } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  // Authentication Guard with synchronous localStorage verification to prevent accidental logouts
  useEffect(() => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }

    if (mounted && (!currentUser || currentUser.role !== 'admin')) {
      showToast('Please login as admin to access the control panel.', 'error');
      router.replace('/admin/login');
    }
  }, [mounted, user, router, showToast]);

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Handle URL sync and browser back/forward history navigation within admin dashboard
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam) {
        setActiveTab(tabParam);
      }
      // Ensure initial history state is marked inside admin dashboard
      window.history.replaceState({ scope: 'admin_dashboard', tab: tabParam || 'overview' }, '', window.location.href);
    }

    const handlePopState = () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab');
        if (tabParam && tabParam !== 'overview') {
          setActiveTab(tabParam);
        } else {
          setActiveTab('overview');
          window.history.replaceState({ scope: 'admin_dashboard', tab: 'overview' }, '', '/admin/dashboard');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (typeof window !== 'undefined') {
      const targetUrl = tabId === 'overview' ? '/admin/dashboard' : `/admin/dashboard?tab=${tabId}`;
      window.history.pushState({ scope: 'admin_dashboard', tab: tabId }, '', targetUrl);
    }
  };

  const handleBackToDashboard = () => {
    setActiveTab('overview');
    if (typeof window !== 'undefined') {
      window.history.pushState({ scope: 'admin_dashboard', tab: 'overview' }, '', '/admin/dashboard');
    }
    router.push('/admin/dashboard');
  };

  const [reviews, setReviews] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Real DB Stats
  const [dbStats, setDbStats] = useState({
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
  });

  // Razorpay Payments State
  const [payments, setPayments] = useState([]);
  const [paymentsSummary, setPaymentsSummary] = useState({
    totalRevenue: 0,
    totalRevenueDisplay: '₹0',
    paidCount: 0,
    createdCount: 0,
    failedCount: 0,
    totalCount: 0
  });
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [selectedPayment, setSelectedPayment] = useState(null);

  // Certificate Modal State
  const [previewCert, setPreviewCert] = useState(null);

  // Dynamic Certificate State (Database-Driven)
  const [selectedCertStudentId, setSelectedCertStudentId] = useState('');
  const [selectedCertStudentData, setSelectedCertStudentData] = useState(null);
  const [draftCertId, setDraftCertId] = useState('');
  const [selectedCertGrade, setSelectedCertGrade] = useState('Distinction (90%+)');
  const isPollingRef = useRef(false);

  // Contact Messages State (Database-Driven)
  const [contactMessages, setContactMessages] = useState([]);
  const [contactSearch, setContactSearch] = useState('');
  const [contactFilter, setContactFilter] = useState('all'); // 'all', 'unread', 'read', 'resolved'
  const [selectedContactMessage, setSelectedContactMessage] = useState(null);

  // College Training State
  const [collegeRequests, setCollegeRequests] = useState([]);
  const [collegeSearch, setCollegeSearch] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('ALL');
  const [selectedCollegeReq, setSelectedCollegeReq] = useState(null);

  // Corporate Training State
  const [corporateRequests, setCorporateRequests] = useState([]);
  const [corporateSearch, setCorporateSearch] = useState('');
  const [corporateFilter, setCorporateFilter] = useState('ALL');
  const [selectedCorporateReq, setSelectedCorporateReq] = useState(null);

  // Career Applications State
  const [careerApps, setCareerApps] = useState([]);
  const [careerSearch, setCareerSearch] = useState('');
  const [careerFilter, setCareerFilter] = useState('ALL');
  const [selectedCareerApp, setSelectedCareerApp] = useState(null);

  const [issuedCertificates, setIssuedCertificates] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');

  // Course Management State
  const [courses, setCourses] = useState([]);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: '',
    level: 'Beginner',
    duration: '10 Weeks (80+ Hours)',
    price: '₹5,399',
    originalPrice: '₹8,999',
    shortDescription: '',
    badge: 'Popular',
    technologies: 'Python, SQL, Git'
  });

  // Batch Management State
  const [batches, setBatches] = useState([]);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showAddStudentsModal, setShowAddStudentsModal] = useState(false);
  const [activeBatchForStudents, setActiveBatchForStudents] = useState(null);
  const [selectedStudentsToAdd, setSelectedStudentsToAdd] = useState([]);
  const [manualEmailsToAdd, setManualEmailsToAdd] = useState('');
  const [batchGmeetEdits, setBatchGmeetEdits] = useState({});
  const [sendingGmeetBatchId, setSendingGmeetBatchId] = useState(null);
  const [batchForm, setBatchForm] = useState({
    id: '',
    name: '',
    courseId: 'python-programming',
    courseTitle: 'Python Programming',
    startDate: 'Jan 15, 2026',
    endDate: 'Mar 15, 2026',
    status: 'ACTIVE',
    gmeetLink: '',
    gmeetExpiresAt: '',
    selectedStudentEmails: [],
    manualEmails: ''
  });

  // Quiz Management State
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [selectedQuizCourse, setSelectedQuizCourse] = useState('python-programming');
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [quizForm, setQuizForm] = useState({
    courseId: 'python-programming',
    question: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 0
  });

  const loadAllData = async () => {
    if (!mounted || !user || user.role !== 'admin' || isPollingRef.current) return;
    isPollingRef.current = true;
    setLoadingData(true);
    try {
    const [revData, certData, stdData, crsData, qzData, statsData, batchData, msgData, colData, corpData, carData, payData] = await Promise.all([
      api.getAdminReviews(),
      api.getAdminCertificates(),
      api.getStudentsDirectory(),
      api.getCourses(),
      api.getQuizQuestions(selectedQuizCourse),
      api.getAdminStats(),
      api.getBatches(),
      api.getAdminContactMessages(),
      api.getAdminCollegeTraining(),
      api.getAdminCorporateTraining(),
      api.getAdminCareerApplications(),
      api.getAdminPayments()
    ]);
    setReviews(Array.isArray(revData) ? revData : []);
    setIssuedCertificates(Array.isArray(certData) ? certData : []);
    setStudents(Array.isArray(stdData) ? stdData : []);
    setCourses(Array.isArray(crsData) ? crsData : []);
    setQuizQuestions(Array.isArray(qzData) ? qzData : []);
    setDbStats(statsData && typeof statsData === 'object' && !Array.isArray(statsData) ? statsData : {});
    setBatches(Array.isArray(batchData) ? batchData : []);
    setContactMessages(Array.isArray(msgData) ? msgData : []);
    setCollegeRequests(Array.isArray(colData) ? colData : []);
    setCorporateRequests(Array.isArray(corpData) ? corpData : []);
    setCareerApps(Array.isArray(carData) ? carData : []);
    setPayments(Array.isArray(payData?.payments) ? payData.payments : []);
    if (payData?.summary) {
      setPaymentsSummary(payData.summary);
    }
    } finally {
      setLoadingData(false);
      isPollingRef.current = false;
    }
  };

  useEffect(() => {
    loadAllData();
  }, [selectedQuizCourse, activeTab, mounted, user]);

  // Real-time auto-polling every 10 seconds to pull new submissions from MySQL
  useEffect(() => {
    const interval = setInterval(() => {
      loadAllData();
    }, 30000);
    return () => clearInterval(interval);
  }, [selectedQuizCourse, mounted, user]);

  if (!mounted || !user || user.role !== 'admin') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-500">Verifying Admin Credentials...</p>
        </div>
      </div>
    );
  }

  // Resource Status & Delete Handlers
  const handleUpdateCollegeStatus = async (id, status) => {
    await api.updateCollegeTrainingStatus(id, status);
    showToast(`College status updated to ${status}`, 'success');
    loadAllData();
  };

  const handleDeleteCollegeReq = async (id) => {
    if (window.confirm('Delete this college training request from database?')) {
      await api.deleteCollegeTraining(id);
      showToast('College request deleted from database.', 'info');
      if (selectedCollegeReq?.id === id) setSelectedCollegeReq(null);
      loadAllData();
    }
  };

  const handleUpdateCorporateStatus = async (id, status) => {
    await api.updateCorporateTrainingStatus(id, status);
    showToast(`Corporate status updated to ${status}`, 'success');
    loadAllData();
  };

  const handleDeleteCorporateReq = async (id) => {
    if (window.confirm('Delete this corporate training request from database?')) {
      await api.deleteCorporateTraining(id);
      showToast('Corporate request deleted from database.', 'info');
      if (selectedCorporateReq?.id === id) setSelectedCorporateReq(null);
      loadAllData();
    }
  };

  const handleUpdateCareerStatus = async (id, status) => {
    await api.updateCareerApplicationStatus(id, status);
    showToast(`Career status updated to ${status}`, 'success');
    loadAllData();
  };

  const handleDeleteCareerApp = async (id) => {
    if (window.confirm('Delete this career application from database?')) {
      await api.deleteCareerApplication(id);
      showToast('Career application deleted from database.', 'info');
      if (selectedCareerApp?.id === id) setSelectedCareerApp(null);
      loadAllData();
    }
  };

  // Course CRUD Handlers
  const handleOpenCourseModal = (courseObj = null) => {
    if (courseObj) {
      setEditingCourse(courseObj);
      setCourseForm({
        title: courseObj.title,
        level: courseObj.level || 'Beginner',
        duration: courseObj.duration || '10 Weeks',
        price: courseObj.price || '₹5,399',
        originalPrice: courseObj.originalPrice || '₹8,999',
        shortDescription: courseObj.shortDescription || '',
        badge: courseObj.badge || 'Popular',
        technologies: Array.isArray(courseObj.technologies) ? courseObj.technologies.join(', ') : (courseObj.technologies || '')
      });
    } else {
      setEditingCourse(null);
      setCourseForm({
        title: '',
        level: 'Beginner',
        duration: '10 Weeks (80+ Hours)',
        price: '₹5,399',
        originalPrice: '₹8,999',
        shortDescription: '',
        badge: 'Popular',
        technologies: 'Python, SQL, Git'
      });
    }
    setShowCourseModal(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    if (!courseForm.title.trim()) {
      showToast('Please enter course title.', 'error');
      return;
    }

    const techArray = courseForm.technologies.split(',').map(t => t.trim()).filter(Boolean);
    const payload = {
      ...courseForm,
      technologies: techArray
    };

    if (editingCourse) {
      payload.id = editingCourse.id;
      await api.updateCourse(payload);
      showToast('Course updated in MySQL database!', 'success');
    } else {
      await api.createCourse(payload);
      showToast('New course added to MySQL catalog!', 'success');
    }

    setShowCourseModal(false);
    loadAllData();
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm(`Delete course ${courseId} permanently from database?`)) {
      await api.deleteCourse(courseId);
      showToast('Course deleted from database.', 'info');
      loadAllData();
    }
  };

  // Batch & Google Meet Handlers
  const handleCreateBatch = async (e) => {
    e.preventDefault();
    if (!batchForm.name.trim()) {
      showToast('Please enter batch name.', 'error');
      return;
    }

    const studentList = [];
    (batchForm.selectedStudentEmails || []).forEach(email => {
      const found = students.find(s => s.email === email);
      studentList.push({ email, name: found?.name || 'Student' });
    });

    if (batchForm.manualEmails?.trim()) {
      const raw = batchForm.manualEmails.split(/[,\n]/);
      raw.forEach(r => {
        const clean = r.trim().toLowerCase();
        if (clean && clean.includes('@') && !studentList.some(s => s.email === clean)) {
          studentList.push({ email: clean, name: clean.split('@')[0] });
        }
      });
    }

    const payload = {
      ...batchForm,
      students: studentList
    };

    const res = await api.createBatch(payload);
    if (res && res.success) {
      showToast(`Batch "${batchForm.name}" created with ${studentList.length} student(s)!`, 'success');
      setShowBatchModal(false);
      setBatchForm({
        id: '',
        name: '',
        courseId: 'python-programming',
        courseTitle: 'Python Programming',
        startDate: 'Jan 15, 2026',
        endDate: 'Mar 15, 2026',
        status: 'ACTIVE',
        gmeetLink: '',
        gmeetExpiresAt: '',
        selectedStudentEmails: [],
        manualEmails: ''
      });
      loadAllData();
    } else {
      showToast(res?.message || 'Failed to create batch.', 'error');
    }
  };

  const handleUpdateBatchGmeet = async (batchId, gmeetLink, gmeetExpiresAt) => {
    const res = await api.updateBatchGmeet(batchId, gmeetLink, gmeetExpiresAt);
    if (res && res.success) {
      showToast('Google Meet link and expiry saved!', 'success');
      loadAllData();
    } else {
      showToast('Failed to update GMeet details.', 'error');
    }
  };

  const handleSendGmeetEmail = async (batchId) => {
    setSendingGmeetBatchId(batchId);
    const res = await api.sendBatchGmeetEmail(batchId);
    setSendingGmeetBatchId(null);
    if (res && res.success) {
      showToast(res.message || 'Google Meet invitations sent to students via email!', 'success');
    } else {
      showToast(res?.message || 'Failed to send invitations.', 'error');
    }
  };

  const handleAddStudentsToBatch = async (e) => {
    e.preventDefault();
    if (!activeBatchForStudents) return;

    const studentList = [];
    (selectedStudentsToAdd || []).forEach(email => {
      const found = students.find(s => s.email === email);
      studentList.push({ email, name: found?.name || 'Student' });
    });

    if (manualEmailsToAdd?.trim()) {
      const raw = manualEmailsToAdd.split(/[,\n]/);
      raw.forEach(r => {
        const clean = r.trim().toLowerCase();
        if (clean && clean.includes('@') && !studentList.some(s => s.email === clean)) {
          studentList.push({ email: clean, name: clean.split('@')[0] });
        }
      });
    }

    if (studentList.length === 0) {
      showToast('Please select or enter at least one student email.', 'error');
      return;
    }

    const res = await api.addStudentsToBatch(activeBatchForStudents.id, studentList);
    if (res && res.success) {
      showToast(`Added ${studentList.length} student(s) to batch!`, 'success');
      setShowAddStudentsModal(false);
      setActiveBatchForStudents(null);
      setSelectedStudentsToAdd([]);
      setManualEmailsToAdd('');
      loadAllData();
    } else {
      showToast('Failed to add students.', 'error');
    }
  };

  const handleRemoveStudentFromBatch = async (batchId, studentEmail) => {
    if (window.confirm(`Remove ${studentEmail} from this batch?`)) {
      const res = await api.removeStudentFromBatch(batchId, studentEmail);
      if (res && res.success) {
        showToast('Student removed from batch.', 'info');
        loadAllData();
      } else {
        showToast('Failed to remove student.', 'error');
      }
    }
  };

  const handleDeleteBatch = async (batchId) => {
    if (window.confirm(`Delete batch ${batchId} from database?`)) {
      await api.deleteBatch(batchId);
      showToast('Batch deleted.', 'info');
      loadAllData();
    }
  };

  // Quiz CRUD Handlers
  const handleOpenQuizModal = (quizObj = null) => {
    if (quizObj) {
      setEditingQuiz(quizObj);
      setQuizForm({
        courseId: quizObj.courseId || selectedQuizCourse,
        question: quizObj.question,
        optionA: quizObj.options[0] || '',
        optionB: quizObj.options[1] || '',
        optionC: quizObj.options[2] || '',
        optionD: quizObj.options[3] || '',
        correctOption: quizObj.correct || 0
      });
    } else {
      setEditingQuiz(null);
      setQuizForm({
        courseId: selectedQuizCourse,
        question: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctOption: 0
      });
    }
    setShowQuizModal(true);
  };

  const handleSaveQuizQuestion = async (e) => {
    e.preventDefault();
    if (!quizForm.question.trim() || !quizForm.optionA.trim() || !quizForm.optionB.trim()) {
      showToast('Please enter question text and Options A & B.', 'error');
      return;
    }

    if (editingQuiz) {
      await api.updateQuizQuestion({ ...quizForm, id: editingQuiz.id });
      showToast('Quiz question updated in MySQL database!', 'success');
    } else {
      await api.createQuizQuestion(quizForm);
      showToast('New quiz question added to MySQL database!', 'success');
    }

    setShowQuizModal(false);
    loadAllData();
  };

  const handleDeleteQuizQuestion = async (id) => {
    if (window.confirm('Delete this quiz question from MySQL database?')) {
      await api.deleteQuizQuestion(id);
      showToast('Quiz question deleted from database.', 'info');
      loadAllData();
    }
  };

  // Moderation & Cert Handlers
  const handleApproveReview = async (id) => {
    await api.approveReview(id);
    showToast('Review approved and published to MySQL database!', 'success');
    loadAllData();
  };

  const handleRejectReview = async (id) => {
    await api.rejectReview(id);
    showToast('Review status set to rejected in database.', 'info');
    loadAllData();
  };

  const handleToggleVerified = async (id, currentVerified) => {
    await api.toggleVerifiedStudent(id, currentVerified);
    showToast('Student verification badge updated in database!', 'success');
    loadAllData();
  };

  const handleDeleteReview = async (id) => {
    if (window.confirm('Are you sure you want to delete this review permanently?')) {
      await api.deleteReview(id);
      showToast('Review permanently deleted from database.', 'success');
      loadAllData();
    }
  };

  const handleIssueCertificate = async (e) => {
    if (e) e.preventDefault();
    if (!selectedCertStudentData) {
      showToast('Please select a registered student from the database.', 'error');
      return;
    }

    const certId = selectedCertStudentData.certificateId || draftCertId || `NB-2026-${Math.floor(10000 + Math.random() * 90000)}`;

    const res = await api.issueCertificate({
      customId: certId,
      studentName: selectedCertStudentData.name,
      studentEmail: selectedCertStudentData.email,
      courseName: selectedCertStudentData.course,
      batch: selectedCertStudentData.batch || '2026-B1',
      grade: selectedCertGrade || 'Distinction (90%+)',
      status: 'ISSUED'
    });

    if (res.success) {
      if (res.alreadyExists) {
        showToast('Certificate already generated for this registration.', 'info');
      } else {
        showToast(`Certificate ${res.certificate?.id || certId} generated & stored in MySQL!`, 'success');
      }
      if (res.certificate) {
        setPreviewCert({
          id: res.certificate.id,
          student: res.certificate.student,
          course: res.certificate.course,
          batch: res.certificate.batch || '2026-B1',
          date: res.certificate.date,
          grade: res.certificate.grade || 'Distinction (90%+)',
          instructor: res.certificate.instructor || 'M. DEEPHAN'
        });
      }
      loadAllData();
    } else {
      showToast(res.message || 'Failed to issue certificate.', 'error');
    }
  };

  const handleDeleteCertRecord = async (id) => {
    if (window.confirm(`Delete certificate record ${id}?`)) {
      await api.deleteCertificateRecord(id);
      showToast(`Certificate ${id} record deleted from MySQL database.`, 'info');
      loadAllData();
    }
  };

  const unreadContactCount = (contactMessages || []).filter(m => m.status === 'unread').length;

  const handleToggleContactStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
    const res = await api.updateContactMessageStatus(id, newStatus);
    if (res.success) {
      showToast(`Message marked as ${newStatus}.`, 'success');
      setContactMessages(prev => prev.map(m => m.id === id ? { ...m, status: newStatus } : m));
      if (selectedContactMessage && selectedContactMessage.id === id) {
        setSelectedContactMessage(prev => ({ ...prev, status: newStatus }));
      }
    } else {
      showToast('Failed to update message status.', 'error');
    }
  };

  const handleDeleteContactMessage = async (id) => {
    if (window.confirm('Delete this contact message permanently from database?')) {
      const res = await api.deleteContactMessage(id);
      if (res.success) {
        showToast('Contact message deleted from database.', 'info');
        setContactMessages(prev => prev.filter(m => m.id !== id));
        if (selectedContactMessage && selectedContactMessage.id === id) {
          setSelectedContactMessage(null);
        }
      } else {
        showToast('Failed to delete message.', 'error');
      }
    }
  };

  const handleDeletePayment = async (id) => {
    if (window.confirm('Delete this payment record from database?')) {
      const res = await api.deleteAdminPayment(id);
      if (res && res.success) {
        showToast('Payment record deleted from database.', 'info');
        if (selectedPayment?.id === id) setSelectedPayment(null);
        loadAllData();
      } else {
        showToast('Failed to delete payment record.', 'error');
      }
    }
  };

  const filteredPayments = Array.isArray(payments)
    ? payments.filter((p) => {
        const matchesStatus = paymentFilter === 'ALL' || p.status === paymentFilter;
        const q = paymentSearch.trim().toLowerCase();
        if (!q) return matchesStatus;
        return (
          matchesStatus &&
          ((p.studentName || '').toLowerCase().includes(q) ||
            (p.studentEmail || '').toLowerCase().includes(q) ||
            (p.courseTitle || '').toLowerCase().includes(q) ||
            (p.orderId || '').toLowerCase().includes(q) ||
            (p.paymentId || '').toLowerCase().includes(q))
        );
      })
    : [];

  const filteredStudents = Array.isArray(students) ? students.filter((s) => {
    return (s.name || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.email || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.course || '').toLowerCase().includes(studentSearch.toLowerCase());
  }) : [];

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  const navItems = [
    { id: 'overview', label: 'Analytics', icon: DollarSign },
    { id: 'payments', label: 'Payments', icon: CreditCard, badge: paymentsSummary.paidCount || 0 },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'batches', label: 'Batches', icon: Layers },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'certificates', label: 'Certificate Engine', icon: Award, highlight: true },
    { id: 'quiz', label: 'Quizzes', icon: Zap },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'contact', label: 'Contact Messages', icon: Mail, badge: unreadContactCount },
    { id: 'college_training', label: 'College Training', icon: GraduationCap, badge: collegeRequests.filter(r => r.status === 'NEW').length },
    { id: 'corporate_training', label: 'Corporate Training', icon: Building2, badge: corporateRequests.filter(r => r.status === 'NEW').length },
    { id: 'career_applications', label: 'Careers', icon: Briefcase, badge: careerApps.filter(r => r.status === 'NEW').length }
  ];

  const handleSelectNav = (tabId) => {
    handleTabChange(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 pt-6">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6 items-start">

        {/* Mobile Left Sidebar Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* LEFT SIDE NAVIGATION PANEL */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 shadow-2xl transform transition-transform duration-200 ease-out flex flex-col lg:static lg:z-auto lg:w-64 xl:w-72 lg:shrink-0 lg:sticky lg:top-20 lg:translate-x-0 lg:rounded-3xl lg:border lg:shadow-md lg:max-h-[calc(100vh-6rem)] ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center shadow-md shadow-orange-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-black text-slate-900 block leading-tight">Admin Console</span>
                <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">NOOLBYTES Portal</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectNav(tab.id)}
                  className={`w-full px-3.5 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/25'
                      : tab.highlight
                      ? 'bg-orange-50/80 text-orange-700 hover:bg-orange-100 border border-orange-200/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : tab.highlight ? 'text-orange-500' : 'text-slate-400'}`} />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  {tab.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-black rounded-full font-mono shrink-0 ${
                        active ? 'bg-white text-orange-600' : 'bg-orange-500 text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-3 border-t border-slate-100 space-y-2">
            <button
              type="button"
              onClick={() => {
                loadAllData();
                showToast('Live database submissions refreshed!', 'success');
              }}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin text-orange-500' : 'text-slate-500'}`} />
              <span>Refresh Live Data</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Admin Logout</span>
            </button>
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT AREA */}
        <div className="flex-1 min-w-0 w-full space-y-8">

          {/* Header Banner */}
          <section>
            <div className="rounded-3xl p-6 sm:p-8 border-2 border-orange-500/30 bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
              <div className="space-y-2 z-10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 cursor-pointer"
                    aria-label="Open navigation menu"
                  >
                    <Menu className="w-4 h-4" />
                  </button>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" /> NOOLBYTES Systems Admin Portal
                  </div>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Admin Dashboard &amp; Control Center
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm font-medium max-w-xl">
                  Live MySQL persistence for Courses, Razorpay Payments, Batches, Quizzes, Student Accounts, Reviews, and Certificates.
                </p>
              </div>

              <div className="flex items-center gap-2 z-10">
                <button
                  type="button"
                  onClick={() => {
                    loadAllData();
                    showToast('Live database submissions refreshed!', 'success');
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin text-orange-400' : 'text-slate-300'}`} />
                  <span>Refresh Live Data</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Admin Logout</span>
                </button>
              </div>
            </div>
          </section>

          {/* MAIN TAB CONTENT AREA */}
          <section>
        
        {/* TAB 1: OVERVIEW & REAL MYSQL STATS */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Students</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-slate-900 font-mono">{dbStats.totalStudents || students.length}</span>
                  <Users className="w-7 h-7 text-orange-500" />
                </div>
                <span className="text-xs text-emerald-600 font-bold block">Live MySQL Database Records</span>
              </div>

              <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Razorpay Revenue</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-slate-900 font-mono">
                    {paymentsSummary.totalRevenueDisplay || `₹${Number(dbStats.totalRevenue || 0).toLocaleString('en-IN')}`}
                  </span>
                  <CreditCard className="w-7 h-7 text-emerald-600" />
                </div>
                <span className="text-xs text-emerald-600 font-bold block">
                  {paymentsSummary.paidCount || dbStats.totalPayments || 0} Paid Transactions
                </span>
              </div>

              <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Course Catalog</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-slate-900 font-mono">{dbStats.totalCourses || courses.length} Tracks</span>
                  <BookOpen className="w-7 h-7 text-sky-600" />
                </div>
                <span className="text-xs text-slate-500 font-medium block">Active Database Courses</span>
              </div>

              <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Certificates Issued</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-slate-900 font-mono">{dbStats.certificatesIssued || issuedCertificates.length}</span>
                  <Award className="w-7 h-7 text-amber-500" />
                </div>
                <span className="text-xs text-emerald-600 font-bold block">Admin Verifiable Credentials</span>
              </div>
            </div>

            {/* Additional Performance Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-3">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-orange-500" /> Quiz Attempts &amp; Results
                </h4>
                <div className="space-y-2 text-xs font-medium">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Total Quiz Attempts:</span>
                    <span className="font-mono font-bold text-slate-900">{dbStats.totalQuizAttempts || 0}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 text-emerald-700 font-bold">
                    <span>Passed Students (70%+):</span>
                    <span className="font-mono">{dbStats.passedStudents || 0}</span>
                  </div>
                  <div className="flex justify-between py-1 text-rose-700 font-bold">
                    <span>Failed Attempts:</span>
                    <span className="font-mono">{dbStats.failedStudents || 0}</span>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-3">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-500" /> Student Reviews &amp; Rating
                </h4>
                <div className="space-y-2 text-xs font-medium">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Total Reviews Received:</span>
                    <span className="font-mono font-bold text-slate-900">{dbStats.reviewsReceived || reviews.length}</span>
                  </div>
                  <div className="flex justify-between py-1 text-amber-600 font-bold">
                    <span>Average Student Rating:</span>
                    <span className="font-mono">{dbStats.avgReviewRating || '5.0'} / 5.0 ⭐</span>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-3">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-sky-500" /> Enrollments &amp; Batches
                </h4>
                <div className="space-y-2 text-xs font-medium">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Total Registrations:</span>
                    <span className="font-mono font-bold text-slate-900">{dbStats.totalEnrollments || 0}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Active Batches:</span>
                    <span className="font-mono font-bold text-indigo-600">{dbStats.totalBatches || batches.length}</span>
                  </div>
                  <div className="flex justify-between py-1 text-emerald-600 font-bold">
                    <span>Active Enrolled Students:</span>
                    <span className="font-mono">{students.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: RAZORPAY PAYMENTS MANAGEMENT */}
        {activeTab === 'payments' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-orange-500" /> Razorpay Payments &amp; Transactions
                </h2>
                <p className="text-xs text-slate-500 font-medium pt-1">
                  Monitor online course enrollment payments, Razorpay order IDs, payment IDs, and revenue in real time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                    placeholder="Search student, course, order/payment ID..."
                    className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-orange-500 w-64 shadow-sm"
                  />
                </div>

                <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                  {['ALL', 'PAID', 'CREATED', 'FAILED'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPaymentFilter(st)}
                      className={`px-3 py-1 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                        paymentFilter === st
                          ? st === 'PAID'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : st === 'FAILED'
                            ? 'bg-rose-600 text-white shadow-sm'
                            : st === 'CREATED'
                            ? 'bg-amber-500 text-white shadow-sm'
                            : 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="glass-card rounded-2xl p-5 border border-slate-200 bg-white shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Revenue (Paid)</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-2xl font-black text-emerald-600 font-mono">
                    {paymentsSummary.totalRevenueDisplay || '₹0'}
                  </span>
                  <IndianRupee className="w-6 h-6 text-emerald-500" />
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-slate-200 bg-white shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Paid Orders</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-2xl font-black text-slate-900 font-mono">{paymentsSummary.paidCount || 0}</span>
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-slate-200 bg-white shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Initiated / Pending</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-2xl font-black text-amber-600 font-mono">{paymentsSummary.createdCount || 0}</span>
                  <Clock className="w-6 h-6 text-amber-500" />
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-slate-200 bg-white shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Failed Payments</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-2xl font-black text-rose-600 font-mono">{paymentsSummary.failedCount || 0}</span>
                  <XCircle className="w-6 h-6 text-rose-500" />
                </div>
              </div>
            </div>

            {/* Payments Table */}
            {filteredPayments.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 border border-slate-200 bg-white text-center space-y-2">
                <CreditCard className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-extrabold text-slate-800">No Payment Transactions Found</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Course enrollment payments made via Razorpay will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="glass-card rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                        <th className="py-3.5 px-4">Student</th>
                        <th className="py-3.5 px-4">Course</th>
                        <th className="py-3.5 px-4">Amount</th>
                        <th className="py-3.5 px-4">Razorpay IDs</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredPayments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">{p.studentName}</div>
                            <div className="text-[11px] font-mono text-slate-500">{p.studentEmail}</div>
                            <div className="text-[10px] font-mono text-slate-400">{p.studentPhone}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-800">{p.courseTitle}</div>
                            {p.discountApplied && p.discountApplied !== 'None' && (
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-bold">
                                {p.discountApplied}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-black text-slate-900">{p.amountDisplay}</div>
                            <div className="flex flex-wrap items-center gap-1 mt-0.5">
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                                {p.paymentType || 'FULL'}
                              </span>
                              {p.remainingBalance > 0 && (
                                <span className="text-[10px] font-mono font-bold text-amber-700">
                                  Bal: {p.remainingBalanceDisplay}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px]">
                            <div className="text-slate-700">Order: {p.orderId}</div>
                            {p.paymentId && <div className="text-emerald-700 font-bold">Pay: {p.paymentId}</div>}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                                p.status === 'PAID'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : p.status === 'FAILED'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[11px] font-mono text-slate-500">
                            {p.paidAt
                              ? new Date(p.paidAt).toLocaleString()
                              : p.createdAt
                              ? new Date(p.createdAt).toLocaleString()
                              : 'N/A'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedPayment(p)}
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                title="View payment details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePayment(p.id)}
                                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                                title="Delete payment record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CONTACT US MESSAGES (ADMIN ONLY) */}
        {activeTab === 'contact' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <Mail className="w-6 h-6 text-orange-500" /> Contact Us Messages
                  </h2>
                  {unreadContactCount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-500 text-white text-xs font-extrabold font-mono">
                      {unreadContactCount} UNREAD
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-medium pt-1">
                  View and manage original student and visitor inquiries submitted from the Contact Us form.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    placeholder="Search by name, email, subject..."
                    className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-orange-500 w-64 shadow-sm"
                  />
                </div>

                {/* Filter Switcher */}
                <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                  <button
                    onClick={() => setContactFilter('all')}
                    className={`px-3 py-1 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                      contactFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    All ({contactMessages.length})
                  </button>
                  <button
                    onClick={() => setContactFilter('unread')}
                    className={`px-3 py-1 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                      contactFilter === 'unread' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Unread ({unreadContactCount})
                  </button>
                  <button
                    onClick={() => setContactFilter('read')}
                    className={`px-3 py-1 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                      contactFilter === 'read' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Read ({contactMessages.length - unreadContactCount})
                  </button>
                </div>
              </div>
            </div>

            {/* Messages Roster */}
            {(() => {
              const filtered = (contactMessages || []).filter((m) => {
                const matchesSearch =
                  (m.name || '').toLowerCase().includes(contactSearch.toLowerCase()) ||
                  (m.email || '').toLowerCase().includes(contactSearch.toLowerCase()) ||
                  (m.subject || '').toLowerCase().includes(contactSearch.toLowerCase()) ||
                  (m.message || '').toLowerCase().includes(contactSearch.toLowerCase());

                if (contactFilter === 'unread') return matchesSearch && m.status === 'unread';
                if (contactFilter === 'read') return matchesSearch && m.status === 'read';
                return matchesSearch;
              });

              if (filtered.length === 0) {
                return (
                  <div className="p-12 rounded-3xl bg-slate-50 border border-slate-200 text-center text-slate-500 space-y-2">
                    <Mail className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold">No contact messages found.</p>
                    <p className="text-xs">Submissions from the public Contact Us form will automatically appear here in real time.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtered.map((msg) => {
                    const isUnread = msg.status === 'unread';
                    return (
                      <div
                        key={msg.id}
                        className={`glass-card rounded-3xl p-6 border transition-all space-y-4 shadow-sm hover:shadow-md ${
                          isUnread ? 'bg-orange-50/40 border-orange-200 ring-1 ring-orange-400/30' : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-base">{msg.name}</span>
                              <span className={`px-2 py-0.5 text-[9px] font-black rounded-full uppercase border ${
                                isUnread ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}>
                                {msg.status || 'UNREAD'}
                              </span>
                            </div>
                            <span className="text-xs text-slate-500 font-mono block pt-0.5">{msg.email} • {msg.phone}</span>
                          </div>

                          <span className="text-[10px] font-mono text-slate-400 font-medium shrink-0">
                            {msg.createdAt ? new Date(msg.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-xs font-bold text-orange-600 uppercase tracking-wider block font-mono">
                            Subject: {msg.subject}
                          </span>
                          <p className="text-xs text-slate-700 font-medium line-clamp-3 leading-relaxed">
                            "{msg.message}"
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          <button
                            onClick={() => {
                              if (msg.status === 'unread') {
                                handleToggleContactStatus(msg.id, 'unread');
                              }
                              setSelectedContactMessage(msg);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-orange-400" />
                            <span>View Full Message</span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleToggleContactStatus(msg.id, msg.status)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                isUnread ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              }`}
                            >
                              {isUnread ? 'Mark as Read' : 'Mark as Unread'}
                            </button>

                            <button
                              onClick={() => handleDeleteContactMessage(msg.id)}
                              className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                              title="Delete message"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* COLLEGE TRAINING TAB */}
        {activeTab === 'college_training' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-6 h-6 text-orange-500" /> College Training Registrations
                </h2>
                <p className="text-xs text-slate-500 font-medium">Campus partnership and bootcamp requests submitted by colleges and students.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={collegeSearch}
                    onChange={(e) => setCollegeSearch(e.target.value)}
                    placeholder="Search college, name, email..."
                    className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-orange-500 w-48 sm:w-64"
                  />
                </div>

                <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
                  {['ALL', 'NEW', 'CONTACTED', 'IN_PROGRESS', 'COMPLETED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setCollegeFilter(st)}
                      className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg transition-all cursor-pointer ${
                        collegeFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* College Roster */}
            {(() => {
              const filtered = (collegeRequests || []).filter((r) => {
                const matches =
                  (r.name || '').toLowerCase().includes(collegeSearch.toLowerCase()) ||
                  (r.email || '').toLowerCase().includes(collegeSearch.toLowerCase()) ||
                  (r.college || '').toLowerCase().includes(collegeSearch.toLowerCase()) ||
                  (r.department || '').toLowerCase().includes(collegeSearch.toLowerCase());
                if (collegeFilter !== 'ALL') return matches && r.status === collegeFilter;
                return matches;
              });

              if (filtered.length === 0) {
                return (
                  <div className="p-12 rounded-3xl bg-slate-50 border border-slate-200 text-center text-slate-500 space-y-2">
                    <GraduationCap className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold">No college training requests found.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtered.map((req) => (
                    <div key={req.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="font-extrabold text-slate-900 text-base">{req.name}</span>
                          <span className="text-xs text-slate-500 block font-medium">{req.college} • {req.department} ({req.year})</span>
                        </div>
                        <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full uppercase border ${
                          req.status === 'NEW' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                          req.status === 'CONTACTED' ? 'bg-sky-100 text-sky-700 border-sky-200' :
                          req.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                          'bg-emerald-100 text-emerald-700 border-emerald-200'
                        }`}>
                          {req.status}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-slate-600 font-medium">
                        <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-orange-500 shrink-0" /> {req.email}</div>
                        <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-sky-600 shrink-0" /> {req.phone}</div>
                        <div className="flex items-center gap-2"><BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Track: {req.courseInterested}</div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedCollegeReq(req)}
                          className="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold transition-colors cursor-pointer"
                        >
                          View Full Details
                        </button>

                        <div className="flex items-center gap-2">
                          <select
                            value={req.status}
                            onChange={(e) => handleUpdateCollegeStatus(req.id, e.target.value)}
                            className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none"
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONTACTED">CONTACTED</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>

                          <button
                            onClick={() => handleDeleteCollegeReq(req.id)}
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* CORPORATE TRAINING TAB */}
        {activeTab === 'corporate_training' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-orange-500" /> Corporate Training Requests
                </h2>
                <p className="text-xs text-slate-500 font-medium">Enterprise software upskilling inquiries submitted by corporate engineering leads.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={corporateSearch}
                    onChange={(e) => setCorporateSearch(e.target.value)}
                    placeholder="Search company, name, email..."
                    className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-orange-500 w-48 sm:w-64"
                  />
                </div>

                <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
                  {['ALL', 'NEW', 'CONTACTED', 'IN_PROGRESS', 'COMPLETED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setCorporateFilter(st)}
                      className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg transition-all cursor-pointer ${
                        corporateFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Corporate Roster */}
            {(() => {
              const filtered = (corporateRequests || []).filter((r) => {
                const matches =
                  (r.name || '').toLowerCase().includes(corporateSearch.toLowerCase()) ||
                  (r.email || '').toLowerCase().includes(corporateSearch.toLowerCase()) ||
                  (r.company || '').toLowerCase().includes(corporateSearch.toLowerCase()) ||
                  (r.designation || '').toLowerCase().includes(corporateSearch.toLowerCase());
                if (corporateFilter !== 'ALL') return matches && r.status === corporateFilter;
                return matches;
              });

              if (filtered.length === 0) {
                return (
                  <div className="p-12 rounded-3xl bg-slate-50 border border-slate-200 text-center text-slate-500 space-y-2">
                    <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold">No corporate training requests found.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtered.map((req) => (
                    <div key={req.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="font-extrabold text-slate-900 text-base">{req.name}</span>
                          <span className="text-xs text-slate-500 block font-medium">{req.company} • {req.designation}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full uppercase border ${
                          req.status === 'NEW' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                          req.status === 'CONTACTED' ? 'bg-sky-100 text-sky-700 border-sky-200' :
                          req.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                          'bg-emerald-100 text-emerald-700 border-emerald-200'
                        }`}>
                          {req.status}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-slate-600 font-medium">
                        <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-orange-500 shrink-0" /> {req.email}</div>
                        <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-sky-600 shrink-0" /> {req.phone}</div>
                        <div className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Team Size: {req.teamSize}</div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedCorporateReq(req)}
                          className="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold transition-colors cursor-pointer"
                        >
                          View Full Details
                        </button>

                        <div className="flex items-center gap-2">
                          <select
                            value={req.status}
                            onChange={(e) => handleUpdateCorporateStatus(req.id, e.target.value)}
                            className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none"
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONTACTED">CONTACTED</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>

                          <button
                            onClick={() => handleDeleteCorporateReq(req.id)}
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* CAREER APPLICATIONS TAB */}
        {activeTab === 'career_applications' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-6 h-6 text-orange-500" /> Career Applications
                </h2>
                <p className="text-xs text-slate-500 font-medium">Job applications submitted for mentor, instructor, and developer roles at NOOLBYTES.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={careerSearch}
                    onChange={(e) => setCareerSearch(e.target.value)}
                    placeholder="Search candidate, role, email..."
                    className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-orange-500 w-48 sm:w-64"
                  />
                </div>

                <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
                  {['ALL', 'NEW', 'CONTACTED', 'IN_PROGRESS', 'COMPLETED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setCareerFilter(st)}
                      className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg transition-all cursor-pointer ${
                        careerFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Careers Roster */}
            {(() => {
              const filtered = (careerApps || []).filter((r) => {
                const matches =
                  (r.name || '').toLowerCase().includes(careerSearch.toLowerCase()) ||
                  (r.email || '').toLowerCase().includes(careerSearch.toLowerCase()) ||
                  (r.position || '').toLowerCase().includes(careerSearch.toLowerCase()) ||
                  (r.qualification || '').toLowerCase().includes(careerSearch.toLowerCase());
                if (careerFilter !== 'ALL') return matches && r.status === careerFilter;
                return matches;
              });

              if (filtered.length === 0) {
                return (
                  <div className="p-12 rounded-3xl bg-slate-50 border border-slate-200 text-center text-slate-500 space-y-2">
                    <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold">No career applications found.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtered.map((req) => (
                    <div key={req.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="font-extrabold text-slate-900 text-base">{req.name}</span>
                          <span className="text-xs text-orange-600 block font-bold">{req.position}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full uppercase border ${
                          req.status === 'NEW' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                          req.status === 'CONTACTED' ? 'bg-sky-100 text-sky-700 border-sky-200' :
                          req.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                          'bg-emerald-100 text-emerald-700 border-emerald-200'
                        }`}>
                          {req.status}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-slate-600 font-medium">
                        <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-orange-500 shrink-0" /> {req.email}</div>
                        <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-sky-600 shrink-0" /> {req.phone}</div>
                        <div className="flex items-center gap-2"><GraduationCap className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Qual: {req.qualification} ({req.experience})</div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedCareerApp(req)}
                          className="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold transition-colors cursor-pointer"
                        >
                          View Full Application
                        </button>

                        <div className="flex items-center gap-2">
                          <select
                            value={req.status}
                            onChange={(e) => handleUpdateCareerStatus(req.id, e.target.value)}
                            className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none"
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONTACTED">CONTACTED</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>

                          <button
                            onClick={() => handleDeleteCareerApp(req.id)}
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 3: COURSE MANAGEMENT */}
        {activeTab === 'courses' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-orange-500" /> Course Catalog Manager
                </h2>
                <p className="text-xs text-slate-500 font-medium">Add, update, or delete courses. Changes are saved directly to MySQL database.</p>
              </div>

              <button
                onClick={() => handleOpenCourseModal()}
                className="px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Course</span>
              </button>
            </div>

            {/* Courses List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((c) => (
                <div key={c.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white flex flex-col justify-between space-y-4 shadow-sm">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-600 border border-orange-200">
                        {c.level}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">{c.duration}</span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900">{c.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{c.shortDescription}</p>
                    <div className="text-sm font-black text-orange-600 pt-1">Price: {c.price} <span className="text-xs text-slate-400 line-through font-normal">{c.originalPrice}</span></div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleOpenCourseModal(c)}
                      className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5 text-slate-600" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDeleteCourse(c.id)}
                      className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BATCH MANAGEMENT & GOOGLE MEET DISPATCHER */}
        {activeTab === 'batches' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <Layers className="w-6 h-6 text-indigo-500" /> Batch Management & Google Meet Dispatcher
                </h2>
                <p className="text-xs text-slate-500 font-medium">Create batches, assign student rosters, set Google Meet links with expiry, and dispatch invitations directly to students via email.</p>
              </div>

              <button
                onClick={() => setShowBatchModal(true)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Batch</span>
              </button>
            </div>

            {batches.length === 0 ? (
              <div className="p-12 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <Layers className="w-12 h-12 text-slate-400 mx-auto opacity-60" />
                <h3 className="text-base font-bold text-slate-800">No Batches Created Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Create your first course batch to assign registered students and share Google Meet links with expiry timestamps.
                </p>
                <button
                  onClick={() => setShowBatchModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-xs"
                >
                  Create Batch Now
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {batches.map((b) => {
                  const currentLink = batchGmeetEdits[b.id]?.gmeetLink !== undefined ? batchGmeetEdits[b.id].gmeetLink : (b.gmeetLink || '');
                  const currentExpiry = batchGmeetEdits[b.id]?.gmeetExpiresAt !== undefined ? batchGmeetEdits[b.id].gmeetExpiresAt : (b.gmeetExpiresAt || '');
                  
                  // Calculate link expiry state
                  let isLinkExpired = false;
                  if (currentExpiry) {
                    const expTime = new Date(currentExpiry).getTime();
                    if (!isNaN(expTime) && Date.now() > expTime) {
                      isLinkExpired = true;
                    }
                  }

                  const isSending = sendingGmeetBatchId === b.id;

                  return (
                    <div key={b.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-5 shadow-sm hover:shadow-md transition-all">
                      
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-extrabold text-indigo-600 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">
                              {b.id}
                            </span>
                            <span className="text-xs font-extrabold text-orange-600 px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200">
                              {b.courseTitle}
                            </span>
                          </div>
                          <h3 className="text-xl font-black text-slate-900 pt-1">{b.name}</h3>
                        </div>

                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono shrink-0">
                          {b.status}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 font-mono flex items-center justify-between">
                        <span>Schedule: <strong>{b.startDate}</strong> – <strong>{b.endDate}</strong></span>
                        <span>Students: <strong className="text-slate-900">{b.studentCount || 0}</strong></span>
                      </div>

                      {/* Google Meet Link & Expiry Configuration Box */}
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-3.5 shadow-md">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Video className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-sans">
                              Google Meet Class Link
                            </span>
                          </div>

                          {currentExpiry ? (
                            isLinkExpired ? (
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                🔴 LINK EXPIRED
                              </span>
                            ) : (
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                🟢 ACTIVE LINK
                              </span>
                            )
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                              No Expiry Set
                            </span>
                          )}
                        </div>

                        {/* GMeet URL Input */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>Meeting URL</span>
                            {currentLink && (
                              <a
                                href={currentLink.startsWith('http') ? currentLink : `https://${currentLink}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-orange-400 hover:text-orange-300 font-bold flex items-center gap-1"
                              >
                                <span>Test Link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <input
                            type="text"
                            value={currentLink}
                            onChange={(e) => {
                              setBatchGmeetEdits({
                                ...batchGmeetEdits,
                                [b.id]: {
                                  gmeetLink: e.target.value,
                                  gmeetExpiresAt: currentExpiry
                                }
                              });
                            }}
                            placeholder="https://meet.google.com/xxx-yyyy-zzz"
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-orange-500"
                          />
                        </div>

                        {/* GMeet Expiry Input */}
                        <div className="space-y-1">
                          <label className="block text-[11px] text-slate-400">
                            Meeting Link Expiry Date & Time
                          </label>
                          <input
                            type="datetime-local"
                            value={currentExpiry}
                            onChange={(e) => {
                              setBatchGmeetEdits({
                                ...batchGmeetEdits,
                                [b.id]: {
                                  gmeetLink: currentLink,
                                  gmeetExpiresAt: e.target.value
                                }
                              });
                            }}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white outline-none focus:border-orange-500"
                          />
                        </div>

                        {/* GMeet Actions */}
                        <div className="pt-1 flex flex-col sm:flex-row gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateBatchGmeet(b.id, currentLink, currentExpiry)}
                            className="flex-1 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5 text-slate-300" />
                            <span>Save GMeet & Expiry</span>
                          </button>

                          <button
                            type="button"
                            disabled={isSending || !currentLink}
                            onClick={() => handleSendGmeetEmail(b.id)}
                            className="flex-1 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                          >
                            <Mail className="w-3.5 h-3.5 text-amber-200" />
                            <span>{isSending ? 'Sending Invitations...' : `Send GMeet to Batch (${b.studentCount || 0})`}</span>
                          </button>
                        </div>
                      </div>

                      {/* Students in Batch Roster Section */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-slate-500" /> Enrolled Students ({b.studentCount || 0})
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveBatchForStudents(b);
                              setSelectedStudentsToAdd([]);
                              setManualEmailsToAdd('');
                              setShowAddStudentsModal(true);
                            }}
                            className="px-3 py-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-extrabold flex items-center gap-1 border border-indigo-200 transition-colors cursor-pointer"
                          >
                            <UserPlus className="w-3 h-3" />
                            <span>Add Students</span>
                          </button>
                        </div>

                        {(!b.students || b.students.length === 0) ? (
                          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500 font-medium">
                            No students assigned to this batch yet. Click "Add Students" to enroll students from your database roster.
                          </div>
                        ) : (
                          <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                            {b.students.map((st, sIdx) => (
                              <div
                                key={sIdx}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                                    {(st.name || 'S').charAt(0).toUpperCase()}
                                  </div>
                                  <div className="truncate">
                                    <span className="font-bold text-slate-900 block truncate">{st.name}</span>
                                    <span className="text-[10px] text-slate-500 font-mono block truncate">{st.email}</span>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveStudentFromBatch(b.id, st.email)}
                                  className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors shrink-0 cursor-pointer"
                                  title="Remove from batch"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Bottom Footer Actions */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                        <button
                          onClick={() => handleDeleteBatch(b.id)}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Batch</span>
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: QUIZ QUESTION MANAGER */}
        {activeTab === 'quiz' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-orange-500" /> Quiz Question Manager
                </h2>
                <p className="text-xs text-slate-500 font-medium">Add, update, or delete MCQ assessment questions for each course in MySQL.</p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={selectedQuizCourse}
                  onChange={(e) => setSelectedQuizCourse(e.target.value)}
                  className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 outline-none"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>

                <button
                  onClick={() => handleOpenQuizModal()}
                  className="px-4 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs shadow-md flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Question</span>
                </button>
              </div>
            </div>

            {/* Questions Roster */}
            <div className="space-y-4">
              {quizQuestions.length === 0 ? (
                <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 text-center text-slate-500 text-xs font-bold">
                  No custom quiz questions created for this course yet in MySQL.
                </div>
              ) : (
                quizQuestions.map((q, idx) => (
                  <div key={q.id || idx} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-3 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold text-orange-600 font-mono">QUESTION #{idx + 1}</span>
                        <h4 className="text-base font-bold text-slate-900">{q.question}</h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenQuizModal(q)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuizQuestion(q.id)}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-medium pt-2">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`p-2.5 rounded-xl border ${
                            q.correct === oIdx
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                          {q.correct === oIdx && <span className="ml-2 text-[10px] text-emerald-700 uppercase font-black">(Correct Answer)</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: CERTIFICATE ENGINE (ADMIN ONLY — DATABASE-DRIVEN) */}
        {activeTab === 'certificates' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Top Back Navigation Bar */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleBackToDashboard}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 hover:text-orange-600 text-xs font-black shadow-sm transition-all cursor-pointer group"
              >
                <ArrowLeft className="w-4 h-4 text-orange-500 group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to Admin Dashboard</span>
              </button>

              <div className="text-xs font-mono text-slate-400">
                Location: <strong className="text-slate-700">/admin/dashboard</strong>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/80 bg-gradient-to-br from-white via-orange-50/20 to-amber-50/30 space-y-6 shadow-md relative overflow-hidden">
              <div className="border-b border-slate-200/80 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider border border-orange-200 mb-2">
                    <Zap className="w-3.5 h-3.5 text-orange-500" /> Database-Driven Certificate Engine
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
                    <Award className="w-7 h-7 text-orange-500 shrink-0" />
                    <span>Issue & Print Verified A4 Certificates</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium pt-1">
                    Select a registered student from the MySQL database below. Original student details, course track, and batch are retrieved automatically.
                  </p>
                </div>

                <div className="px-4 py-2 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-2 self-start sm:self-center">
                  <BadgeCheck className="w-5 h-5 text-emerald-500" />
                  <div className="text-left">
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 block font-mono">Issued Registry</span>
                    <span className="text-xs font-black text-slate-900">{issuedCertificates.length} Verified Certificates</span>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                      Search / Select Registered Student from Database *
                    </label>
                    <span className="text-[11px] text-slate-500 font-bold">
                      {students.length} Registered Students in Roster
                    </span>
                  </div>

                  <div className="relative">
                    <select
                      value={selectedCertStudentId}
                      onChange={(e) => {
                        const stdId = e.target.value;
                        setSelectedCertStudentId(stdId);
                        const found = (students || []).find(s => String(s.id) === String(stdId) || s.email === stdId);
                        setSelectedCertStudentData(found || null);
                        setDraftCertId(found ? (found.certificateId || `NB-2026-${Math.floor(10000 + Math.random() * 90000)}`) : '');
                      }}
                      className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-2xl text-xs font-extrabold text-slate-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm cursor-pointer appearance-none"
                    >
                      <option value="">-- Click to Select Registered Student from Roster --</option>
                      {(students || []).map((s) => (
                        <option key={s.id} value={s.id}>
                          🎓 {s.name} ({s.email}) — Course: {s.course} [{s.batch || '2026-B1'}]
                        </option>
                      ))}
                    </select>
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Dynamic Auto-Fetched Data & Template Placeholders Card */}
                {selectedCertStudentData ? (
                  <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white space-y-6 animate-in fade-in border border-slate-800 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-xs font-mono font-black text-orange-400 uppercase tracking-wider">
                          DATABASE RECORD FETCHED SUCCESSFULLY
                        </span>
                      </div>
                      <span className="text-[10px] font-black px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                        AUTOMATICALLY POPULATED
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-mono">
                      <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1 shadow-sm">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
                          Placeholder: {"{{student_name}}"}
                        </span>
                        <span className="text-base font-black text-white font-sans block pt-0.5">{selectedCertStudentData.name}</span>
                        <span className="text-[11px] text-slate-400 font-normal block pt-0.5">{selectedCertStudentData.email}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1 shadow-sm">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
                          Placeholder: {"{{course_name}}"}
                        </span>
                        <span className="text-sm font-black text-orange-400 font-sans block pt-0.5">{selectedCertStudentData.course}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1 shadow-sm">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
                          Placeholder: {"{{batch_name}}"}
                        </span>
                        <span className="text-sm font-black text-indigo-300 font-sans block pt-0.5">{selectedCertStudentData.batch || '2026-B1'}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1 shadow-sm">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
                          Placeholder: {"{{completion_date}}"}
                        </span>
                        <span className="text-xs font-bold text-slate-200 block pt-0.5">{selectedCertStudentData.joinedDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1 shadow-sm">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">
                          Placeholder: {"{{certificate_id}}"}
                        </span>
                        <span className="text-xs font-bold text-amber-300 block pt-0.5">{selectedCertStudentData.certificateId || draftCertId}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-1 shadow-sm">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans mb-1">
                          Placeholder: {"{{grade}}"}
                        </span>
                        <select
                          value={selectedCertGrade}
                          onChange={(e) => setSelectedCertGrade(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-emerald-400 outline-none cursor-pointer"
                        >
                          <option value="Distinction (90%+)">Distinction (90%+)</option>
                          <option value="Merit (80%-89%)">Merit (80%-89%)</option>
                          <option value="Pass (70%-79%)">Pass (70%-79%)</option>
                          <option value="Excellence (100%)">Excellence (100%)</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    {/* Template Actions */}
                    <div className="flex flex-col sm:flex-row items-center gap-3 pt-3 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setPreviewCert({
                          id: selectedCertStudentData.certificateId || draftCertId,
                          student: selectedCertStudentData.name,
                          studentEmail: selectedCertStudentData.email,
                          course: selectedCertStudentData.course,
                          batch: selectedCertStudentData.batch || '2026-B1',
                          date: selectedCertStudentData.joinedDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                          grade: selectedCertGrade,
                          instructor: 'M. DEEPHAN'
                        })}
                        className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 border border-slate-700 cursor-pointer transition-all shadow-md"
                      >
                        <Eye className="w-4 h-4 text-orange-400" />
                        <span>Preview Template & Print A4</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleIssueCertificate}
                        className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-black text-xs shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all transform hover:scale-102 active:scale-98"
                      >
                        <Award className="w-4 h-4 text-amber-200" />
                        <span>Generate & Save Certificate to Database</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-2">
                    <Award className="w-10 h-10 text-orange-400 mx-auto opacity-60" />
                    <p className="text-xs text-slate-600 font-bold">
                      Please select a registered student from the database roster above.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Original student name, course track, and batch details will be retrieved automatically.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Issued Certificates List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <span>Admin Verified Certificates Database</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold font-mono">
                    {issuedCertificates.length}
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {issuedCertificates.map((c) => (
                  <div key={c.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-orange-500" />
                        <span className="text-xs font-mono font-extrabold text-orange-600">{c.id}</span>
                      </div>
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                        {c.status}
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center font-black text-sm shrink-0">
                        {(c.student || 'S').charAt(0).toUpperCase()}
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-base font-black text-slate-900">{c.student}</h4>
                        <p className="text-xs font-bold text-orange-600">{c.course}</p>
                        <p className="text-[11px] text-slate-500 font-mono">Batch: {c.batch || '2026-B1'} • Grade: {c.grade}</p>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
                      <button
                        onClick={() => setPreviewCert({
                          id: c.id,
                          student: c.student,
                          course: c.course,
                          batch: c.batch || '2026-B1',
                          date: c.date,
                          grade: c.grade || 'Distinction (90%+)',
                          instructor: 'M. DEEPHAN'
                        })}
                        className="flex-1 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5 text-orange-400" />
                        <span>Preview & Print A4</span>
                      </button>

                      <button
                        onClick={() => handleDeleteCertRecord(c.id)}
                        className="p-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Back Navigation Action */}
            <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between">
              <button
                type="button"
                onClick={handleBackToDashboard}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 hover:text-orange-600 text-xs font-black shadow-sm transition-all cursor-pointer group"
              >
                <ArrowLeft className="w-4 h-4 text-orange-500 group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to Admin Dashboard</span>
              </button>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Scroll to Top ↑
              </button>
            </div>
          </div>
        )}

        {/* TAB 6: REVIEWS MODERATION */}
        {activeTab === 'reviews' && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-orange-500" /> Student Review Approvals
            </h2>

            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{r.name}</h4>
                      <span className="text-xs text-slate-500">{r.course}</span>
                    </div>

                    <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${
                      r.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      r.status === 'rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      STATUS: {(r.status || 'PENDING').toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium">"{r.testimonial}"</p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleToggleVerified(r.id, r.verified)}
                      className="text-xs font-bold text-slate-600 flex items-center gap-1"
                    >
                      <BadgeCheck className={`w-4 h-4 ${r.verified ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <span>{r.verified ? 'Verified Student' : 'Unverified'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleApproveReview(r.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectReview(r.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleDeleteReview(r.id)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: STUDENT DIRECTORY */}
        {activeTab === 'students' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <Users className="w-6 h-6 text-orange-500" /> Student Directory & Management
                </h2>
                <p className="text-xs text-slate-500 font-medium">Complete list of registered students in MySQL with enrollments, batches, quiz scores, and certificate status.</p>
              </div>

              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search by student name or email..."
                className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none w-full sm:w-64"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStudents.map((s) => (
                <div key={s.id} className="glass-card rounded-2xl p-5 border border-slate-200 bg-white space-y-3 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{s.name}</h4>
                      <span className="text-xs font-mono text-slate-500">{s.email}</span>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {s.accountStatus || 'ACTIVE'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-700">
                    <div>Enrolled Track: <strong className="text-orange-600">{s.course}</strong></div>
                    <div>Batch: <strong>{s.batch}</strong></div>
                    <div>Quiz Status: <strong className={s.quizStatus === 'PASSED' ? 'text-emerald-600' : 'text-rose-600'}>{s.quizStatus} ({s.quizScore})</strong></div>
                    <div>Certificate: <strong className="text-indigo-600">{s.certificateStatus}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </section>
        </div>
      </div>

      {/* PAYMENT DETAIL MODAL */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5">
            <button
              type="button"
              onClick={() => setSelectedPayment(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-3 space-y-1">
              <span className="px-3 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider border border-orange-200">
                Razorpay Transaction Details
              </span>
              <h3 className="text-xl font-black text-slate-900 pt-1">{selectedPayment.courseTitle}</h3>
              <p className="text-xs text-slate-500 font-mono">{selectedPayment.amountDisplay} • {selectedPayment.status}</p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Student Name</span>
                <span className="font-bold text-slate-900">{selectedPayment.studentName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Email</span>
                <span className="font-mono font-bold text-slate-800">{selectedPayment.studentEmail}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Phone</span>
                <span className="font-mono font-bold text-slate-800">{selectedPayment.studentPhone}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Order ID</span>
                <span className="font-mono font-bold text-slate-800">{selectedPayment.orderId}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Payment ID</span>
                <span className="font-mono font-bold text-emerald-700">{selectedPayment.paymentId || 'Pending / N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Payment Type</span>
                <span className="font-bold text-slate-900">{selectedPayment.paymentType || 'FULL'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Total Fee / Remaining Bal</span>
                <span className="font-mono font-bold text-slate-800">
                  {selectedPayment.totalCourseFeeDisplay || selectedPayment.amountDisplay} / {selectedPayment.remainingBalanceDisplay || '₹0'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Discount Applied</span>
                <span className="font-bold text-orange-600">{selectedPayment.discountApplied || 'None'}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500 font-semibold">Timestamp</span>
                <span className="font-mono text-slate-600">
                  {selectedPayment.paidAt
                    ? new Date(selectedPayment.paidAt).toLocaleString()
                    : selectedPayment.createdAt
                    ? new Date(selectedPayment.createdAt).toLocaleString()
                    : 'N/A'}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleDeletePayment(selectedPayment.id)}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
              >
                Delete Record
              </button>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COURSE EDIT/ADD MODAL */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xl font-extrabold text-slate-900">
                {editingCourse ? 'Edit Course Record' : 'Add New Course Record'}
              </h3>
              <button onClick={() => setShowCourseModal(false)} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  placeholder="e.g. Advanced AI Prompt Engineering"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Level</label>
                  <input
                    type="text"
                    value={courseForm.level}
                    onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Price Fee</label>
                  <input
                    type="text"
                    value={courseForm.price}
                    onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Original Fee</label>
                  <input
                    type="text"
                    value={courseForm.originalPrice}
                    onChange={(e) => setCourseForm({ ...courseForm, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Description</label>
                <textarea
                  rows="3"
                  value={courseForm.shortDescription}
                  onChange={(e) => setCourseForm({ ...courseForm, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Technologies (comma separated)</label>
                <input
                  type="text"
                  value={courseForm.technologies}
                  onChange={(e) => setCourseForm({ ...courseForm, technologies: e.target.value })}
                  placeholder="Python, TensorFlow, PyTorch"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-md transition-all"
              >
                Save Course to MySQL Database
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BATCH CREATE MODAL */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">Create New Course Batch</h3>
              </div>
              <button onClick={() => setShowBatchModal(false)} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Batch ID / Code</label>
                  <input
                    type="text"
                    value={batchForm.id}
                    onChange={(e) => setBatchForm({ ...batchForm, id: e.target.value })}
                    placeholder="e.g. 2026-B101 (Auto-generated if empty)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Batch Name *</label>
                  <input
                    type="text"
                    required
                    value={batchForm.name}
                    onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                    placeholder="e.g. Python Full Stack Weekend Batch"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Course Track</label>
                <select
                  value={batchForm.courseId}
                  onChange={(e) => {
                    const selected = courses.find(c => c.id === e.target.value);
                    setBatchForm({
                      ...batchForm,
                      courseId: e.target.value,
                      courseTitle: selected ? selected.title : 'Python Programming'
                    });
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="text"
                    value={batchForm.startDate}
                    onChange={(e) => setBatchForm({ ...batchForm, startDate: e.target.value })}
                    placeholder="e.g. Sep 15, 2026"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
                  <input
                    type="text"
                    value={batchForm.endDate}
                    onChange={(e) => setBatchForm({ ...batchForm, endDate: e.target.value })}
                    placeholder="e.g. Nov 15, 2026"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Google Meet Link & Expiry */}
              <div className="p-3.5 rounded-2xl bg-slate-900 text-white space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <Video className="w-4 h-4" />
                  <span>Google Meet & Link Expiry (Optional)</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Google Meet URL</label>
                  <input
                    type="text"
                    value={batchForm.gmeetLink || ''}
                    onChange={(e) => setBatchForm({ ...batchForm, gmeetLink: e.target.value })}
                    placeholder="https://meet.google.com/xxx-yyyy-zzz"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Link Expiry Date & Time</label>
                  <input
                    type="datetime-local"
                    value={batchForm.gmeetExpiresAt || ''}
                    onChange={(e) => setBatchForm({ ...batchForm, gmeetExpiresAt: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Assign Students to Batch */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Assign Students to this Batch ({batchForm.selectedStudentEmails?.length || 0} selected)</span>
                  </label>
                </div>

                {students && students.length > 0 && (
                  <div className="max-h-36 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    {students.map((st) => {
                      const isChecked = (batchForm.selectedStudentEmails || []).includes(st.email);
                      return (
                        <label
                          key={st.email}
                          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white cursor-pointer text-xs transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const curr = batchForm.selectedStudentEmails || [];
                              const updated = isChecked
                                ? curr.filter(em => em !== st.email)
                                : [...curr, st.email];
                              setBatchForm({ ...batchForm, selectedStudentEmails: updated });
                            }}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="font-bold text-slate-900 truncate">{st.name}</span>
                          <span className="text-slate-400 font-mono text-[10px] truncate">({st.email})</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    Or Enter Additional Student Emails (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={batchForm.manualEmails || ''}
                    onChange={(e) => setBatchForm({ ...batchForm, manualEmails: e.target.value })}
                    placeholder="student1@gmail.com, student2@college.edu"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-orange-500/20 transition-all cursor-pointer"
              >
                Create Batch in MySQL Database
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD STUDENTS TO EXISTING BATCH MODAL */}
      {showAddStudentsModal && activeBatchForStudents && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">Add Students to Batch</h3>
                  <p className="text-xs text-orange-600 font-bold">{activeBatchForStudents.name} ({activeBatchForStudents.id})</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowAddStudentsModal(false);
                  setActiveBatchForStudents(null);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudentsToBatch} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Select Registered Students ({selectedStudentsToAdd.length} selected)
                </label>

                {students && students.length > 0 ? (
                  <div className="max-h-48 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    {students
                      .filter(st => !activeBatchForStudents.students?.some(bs => bs.email?.toLowerCase() === st.email?.toLowerCase()))
                      .map((st) => {
                        const isChecked = selectedStudentsToAdd.includes(st.email);
                        return (
                          <label
                            key={st.email}
                            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white cursor-pointer text-xs transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const updated = isChecked
                                  ? selectedStudentsToAdd.filter(em => em !== st.email)
                                  : [...selectedStudentsToAdd, st.email];
                                setSelectedStudentsToAdd(updated);
                              }}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="font-bold text-slate-900 truncate">{st.name}</span>
                            <span className="text-slate-400 font-mono text-[10px] truncate">({st.email})</span>
                          </label>
                        );
                      })}
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl text-center text-xs text-slate-400">
                    No unregistered students found.
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Or Type / Paste Student Emails (Comma or Newline separated)
                </label>
                <textarea
                  rows="3"
                  value={manualEmailsToAdd}
                  onChange={(e) => setManualEmailsToAdd(e.target.value)}
                  placeholder="student1@gmail.com, student2@college.edu&#10;student3@company.com"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddStudentsModal(false);
                    setActiveBatchForStudents(null);
                  }}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md transition-all cursor-pointer"
                >
                  Confirm & Add to Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUIZ QUESTION EDIT/ADD MODAL */}
      {showQuizModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xl font-extrabold text-slate-900">
                {editingQuiz ? 'Edit Quiz Question' : 'Add New Quiz Question'}
              </h3>
              <button onClick={() => setShowQuizModal(false)} className="p-1 rounded-xl text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuizQuestion} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Course Track</label>
                <select
                  value={quizForm.courseId}
                  onChange={(e) => setQuizForm({ ...quizForm, courseId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Question Text *</label>
                <input
                  type="text"
                  required
                  value={quizForm.question}
                  onChange={(e) => setQuizForm({ ...quizForm, question: e.target.value })}
                  placeholder="e.g. What is the correct syntax for a list in Python?"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option A *</label>
                  <input
                    type="text"
                    required
                    value={quizForm.optionA}
                    onChange={(e) => setQuizForm({ ...quizForm, optionA: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option B *</label>
                  <input
                    type="text"
                    required
                    value={quizForm.optionB}
                    onChange={(e) => setQuizForm({ ...quizForm, optionB: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option C</label>
                  <input
                    type="text"
                    value={quizForm.optionC}
                    onChange={(e) => setQuizForm({ ...quizForm, optionC: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option D</label>
                  <input
                    type="text"
                    value={quizForm.optionD}
                    onChange={(e) => setQuizForm({ ...quizForm, optionD: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Correct Answer</label>
                <select
                  value={quizForm.correctOption}
                  onChange={(e) => setQuizForm({ ...quizForm, correctOption: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                >
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-md transition-all"
              >
                Save Question to MySQL Database
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DETAILED CONTACT MESSAGE MODAL */}
      {selectedContactMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setSelectedContactMessage(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-4 space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider border border-orange-200">
                  Contact Inquiry Details
                </span>
                <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full uppercase border ${
                  selectedContactMessage.status === 'unread' ? 'bg-orange-500 text-white border-orange-600' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  STATUS: {(selectedContactMessage.status || 'READ').toUpperCase()}
                </span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 pt-1">{selectedContactMessage.subject}</h3>
              <p className="text-xs text-slate-400 font-mono">
                Submitted on {selectedContactMessage.createdAt ? new Date(selectedContactMessage.createdAt).toLocaleString() : 'N/A'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Sender Name</span>
                <span className="font-bold text-slate-900 text-sm font-sans block">{selectedContactMessage.name}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Email Address</span>
                <a href={`mailto:${selectedContactMessage.email}`} className="font-bold text-orange-600 hover:underline block truncate">
                  {selectedContactMessage.email}
                </a>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Phone Number</span>
                <a href={`tel:${selectedContactMessage.phone}`} className="font-bold text-sky-600 hover:underline block">
                  {selectedContactMessage.phone || 'N/A'}
                </a>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Message Content</span>
              <p className="text-sm text-slate-800 font-medium leading-relaxed whitespace-pre-wrap">
                {selectedContactMessage.message}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleUpdateContactStatus(selectedContactMessage.id, selectedContactMessage.status === 'unread' ? 'read' : 'unread');
                    setSelectedContactMessage({ ...selectedContactMessage, status: selectedContactMessage.status === 'unread' ? 'read' : 'unread' });
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  {selectedContactMessage.status === 'unread' ? 'Mark as Read' : 'Mark as Unread'}
                </button>

                <button
                  onClick={() => {
                    handleUpdateContactStatus(selectedContactMessage.id, 'resolved');
                    setSelectedContactMessage({ ...selectedContactMessage, status: 'resolved' });
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Mark as Resolved
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleDeleteContactMessage(selectedContactMessage.id);
                    setSelectedContactMessage(null);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Delete Message
                </button>
                <button
                  onClick={() => setSelectedContactMessage(null)}
                  className="px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* COLLEGE REQUEST DETAIL MODAL */}
      {selectedCollegeReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCollegeReq(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-4 space-y-1">
              <span className="px-3 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider border border-orange-200">
                College Partnership Request
              </span>
              <h3 className="text-2xl font-black text-slate-900 pt-1">{selectedCollegeReq.college}</h3>
              <p className="text-xs text-slate-400 font-mono">
                Submitted on {selectedCollegeReq.createdAt ? new Date(selectedCollegeReq.createdAt).toLocaleString() : 'N/A'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Contact Person</span>
                <span className="font-bold text-slate-900 text-sm font-sans block">{selectedCollegeReq.name}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Email Address</span>
                <a href={`mailto:${selectedCollegeReq.email}`} className="font-bold text-orange-600 hover:underline block truncate">
                  {selectedCollegeReq.email}
                </a>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Phone</span>
                <a href={`tel:${selectedCollegeReq.phone}`} className="font-bold text-sky-600 hover:underline block">
                  {selectedCollegeReq.phone}
                </a>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Dept & Year</span>
                <span className="font-bold text-slate-900 font-sans block">{selectedCollegeReq.department} ({selectedCollegeReq.year})</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-200 text-xs space-y-1">
              <span className="font-bold text-orange-800 uppercase text-[10px]">Interested Course / Track:</span>
              <p className="font-black text-slate-900 text-sm">{selectedCollegeReq.courseInterested}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Requirements / Message</span>
              <p className="text-sm text-slate-800 font-medium leading-relaxed whitespace-pre-wrap">
                {selectedCollegeReq.message || 'No additional message notes.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Status:</span>
                <select
                  value={selectedCollegeReq.status}
                  onChange={(e) => {
                    handleUpdateCollegeStatus(selectedCollegeReq.id, e.target.value);
                    setSelectedCollegeReq({ ...selectedCollegeReq, status: e.target.value });
                  }}
                  className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <button
                onClick={() => setSelectedCollegeReq(null)}
                className="px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CORPORATE REQUEST DETAIL MODAL */}
      {selectedCorporateReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCorporateReq(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-4 space-y-1">
              <span className="px-3 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[10px] font-extrabold uppercase tracking-wider border border-sky-200">
                Corporate Training Request
              </span>
              <h3 className="text-2xl font-black text-slate-900 pt-1">{selectedCorporateReq.company}</h3>
              <p className="text-xs text-slate-400 font-mono">
                Submitted on {selectedCorporateReq.createdAt ? new Date(selectedCorporateReq.createdAt).toLocaleString() : 'N/A'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Contact Lead</span>
                <span className="font-bold text-slate-900 text-sm font-sans block">{selectedCorporateReq.name} ({selectedCorporateReq.designation})</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Corporate Email</span>
                <a href={`mailto:${selectedCorporateReq.email}`} className="font-bold text-orange-600 hover:underline block truncate">
                  {selectedCorporateReq.email}
                </a>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Phone</span>
                <a href={`tel:${selectedCorporateReq.phone}`} className="font-bold text-sky-600 hover:underline block">
                  {selectedCorporateReq.phone}
                </a>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Team Size</span>
                <span className="font-bold text-slate-900 font-sans block">{selectedCorporateReq.teamSize}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-sky-50/50 border border-sky-200 text-xs space-y-1">
              <span className="font-bold text-sky-800 uppercase text-[10px]">Training Focus Area:</span>
              <p className="font-black text-slate-900 text-sm">{selectedCorporateReq.trainingRequirement}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Requirements & Notes</span>
              <p className="text-sm text-slate-800 font-medium leading-relaxed whitespace-pre-wrap">
                {selectedCorporateReq.message || 'No additional message notes.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Status:</span>
                <select
                  value={selectedCorporateReq.status}
                  onChange={(e) => {
                    handleUpdateCorporateStatus(selectedCorporateReq.id, e.target.value);
                    setSelectedCorporateReq({ ...selectedCorporateReq, status: e.target.value });
                  }}
                  className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <button
                onClick={() => setSelectedCorporateReq(null)}
                className="px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CAREER APPLICATION DETAIL MODAL */}
      {selectedCareerApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCareerApp(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-4 space-y-1">
              <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-200">
                Career Application
              </span>
              <h3 className="text-2xl font-black text-slate-900 pt-1">{selectedCareerApp.name}</h3>
              <p className="text-xs text-orange-600 font-extrabold">Applied for: {selectedCareerApp.position}</p>
              <p className="text-xs text-slate-400 font-mono pt-0.5">
                Submitted on {selectedCareerApp.createdAt ? new Date(selectedCareerApp.createdAt).toLocaleString() : 'N/A'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Email Address</span>
                <a href={`mailto:${selectedCareerApp.email}`} className="font-bold text-orange-600 hover:underline block truncate font-sans">
                  {selectedCareerApp.email}
                </a>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Phone Number</span>
                <a href={`tel:${selectedCareerApp.phone}`} className="font-bold text-sky-600 hover:underline block font-sans">
                  {selectedCareerApp.phone}
                </a>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Qualification & Exp</span>
                <span className="font-bold text-slate-900 font-sans block">{selectedCareerApp.qualification} ({selectedCareerApp.experience})</span>
              </div>
            </div>

            {selectedCareerApp.resumeLink && (
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-900 text-xs block">Applicant Resume / Portfolio</span>
                    <span className="text-[11px] text-slate-500 font-mono block truncate max-w-xs sm:max-w-md">{selectedCareerApp.resumeLink}</span>
                  </div>
                </div>

                <a
                  href={safeExternalUrl(selectedCareerApp.resumeLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition-colors shrink-0"
                >
                  View Resume
                </a>
              </div>
            )}

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Cover Note & Summary</span>
              <p className="text-sm text-slate-800 font-medium leading-relaxed whitespace-pre-wrap">
                {selectedCareerApp.message || 'No cover note provided.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Status:</span>
                <select
                  value={selectedCareerApp.status}
                  onChange={(e) => {
                    handleUpdateCareerStatus(selectedCareerApp.id, e.target.value);
                    setSelectedCareerApp({ ...selectedCareerApp, status: e.target.value });
                  }}
                  className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                >
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <button
                onClick={() => setSelectedCareerApp(null)}
                className="px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE / PREVIEW CERTIFICATE MODAL */}
      <AdminCertificateModal
        isOpen={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        certificate={previewCert}
      />
    </div>
  );
}
