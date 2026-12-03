'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { api } from '../services/api';

const SkillAssessmentModal = dynamic(() => import('../components/SkillAssessmentModal'), {
  ssr: false
});

const ModalContext = createContext();

export function ModalProvider({ children }) {
  const router = useRouter();
  const { user, addEnrolledCourse } = useAuth();
  const { showToast } = useToast();

  const [assessmentModal, setAssessmentModal] = useState({
    isOpen: false,
    course: null
  });

  // Direct enrollment logic — No forms to fill!
  const enrollInCourse = useCallback(async (courseTitle = 'Python Programming', scholarshipData = null) => {
    const title = typeof courseTitle === 'string' ? courseTitle : (courseTitle?.title || 'Python Programming');
    const courseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }

    // 1. If not logged in, route to login with course enrollment intent
    if (!currentUser) {
      showToast(`Please sign in to enroll in ${title}`, 'info');
      router.push(`/login?action=enroll&course=${encodeURIComponent(title)}`);
      return;
    }

    // Prevent admins from accidentally enrolling as students
    if (currentUser.role === 'admin') {
      showToast('Please sign in with a student account to enroll in courses.', 'info');
      return;
    }

    // 2. Check if already enrolled
    const existing = currentUser.enrolledCourses || [];
    const alreadyEnrolled = existing.some(c => c.title === title || c.id === courseSlug);

    if (alreadyEnrolled) {
      showToast(`You are already enrolled in ${title}!`, 'info');
      router.push('/student/dashboard');
      return;
    }

    // 3. Direct Enrollment: Save to MySQL and add to session
    try {
      const res = await api.submitEnrollment({
        studentName: currentUser.name || 'Student',
        studentEmail: currentUser.email,
        studentPhone: currentUser.phone || '',
        courseId: courseSlug,
        courseTitle: title,
        discountApplied: scholarshipData ? `${scholarshipData.discountPercent}% OFF` : 'None',
        finalPrice: scholarshipData ? scholarshipData.finalPrice : 'Standard Fee'
      });

      if (!res || res.success === false) {
        showToast(res?.message || 'Unable to complete enrollment right now. Please try again.', 'error');
        return;
      }

      if (addEnrolledCourse) {
        addEnrolledCourse(title, scholarshipData);
      }
      showToast(`Successfully enrolled in ${title}! Welcome to the course! 🎉`, 'success');
      router.push('/student/dashboard');
    } catch (err) {
      showToast('Unable to complete enrollment right now. Please try again.', 'error');
    }
  }, [user, addEnrolledCourse, showToast, router]);

  const openEnrollModal = useCallback((courseTitle, scholarshipData = null) => {
    enrollInCourse(courseTitle, scholarshipData);
  }, [enrollInCourse]);

  const closeEnrollModal = useCallback(() => {}, []);

  const openAssessmentModal = useCallback((course) => {
    setAssessmentModal({
      isOpen: true,
      course: course || { title: 'Python Programming' }
    });
  }, []);

  const closeAssessmentModal = useCallback(() => {
    setAssessmentModal({
      isOpen: false,
      course: null
    });
  }, []);

  return (
    <ModalContext.Provider
      value={{
        enrollInCourse,
        openEnrollModal,
        closeEnrollModal,
        openAssessmentModal,
        closeAssessmentModal
      }}
    >
      {children}

      {/* Global Skill Assessment Modal (Lazy-loaded) */}
      {assessmentModal.isOpen && (
        <SkillAssessmentModal
          isOpen={assessmentModal.isOpen}
          onClose={closeAssessmentModal}
          course={assessmentModal.course}
          onEnrollWithDiscount={(courseObj, scoreResult) => {
            closeAssessmentModal();
            enrollInCourse(courseObj.title, scoreResult);
          }}
        />
      )}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    return {
      enrollInCourse: () => {},
      openEnrollModal: () => {},
      closeEnrollModal: () => {},
      openAssessmentModal: () => {},
      closeAssessmentModal: () => {}
    };
  }
  return context;
}
