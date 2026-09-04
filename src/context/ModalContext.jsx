'use client';

import React, { createContext, useContext, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { api } from '../services/api';
import SkillAssessmentModal from '../components/SkillAssessmentModal';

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
  const enrollInCourse = async (courseTitle = 'Python Programming', scholarshipData = null) => {
    const title = typeof courseTitle === 'string' ? courseTitle : (courseTitle?.title || 'Python Programming');

    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }

    // 1. If student is not logged in, route to login with course enrollment intent
    if (!currentUser) {
      showToast(`Please sign in to enroll in ${title}`, 'info');
      router.push(`/login?action=enroll&course=${encodeURIComponent(title)}`);
      return;
    }

    // 2. Check if already enrolled
    const existing = currentUser.enrolledCourses || [];
    const courseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const alreadyEnrolled = existing.some(c => c.title === title || c.id === courseSlug);

    if (alreadyEnrolled) {
      showToast(`You are already enrolled in ${title}!`, 'info');
      router.push('/student/dashboard');
      return;
    }

    // 3. Direct Enrollment: Save to MySQL and add to session without any forms
    try {
      await api.submitEnrollment({
        studentName: currentUser.name || 'Student',
        studentEmail: currentUser.email,
        studentPhone: currentUser.phone || '',
        courseTitle: title,
        discountApplied: scholarshipData ? `${scholarshipData.discountPercent}% OFF` : 'None',
        finalPrice: scholarshipData ? scholarshipData.finalPrice : 'Standard Fee'
      });

      if (addEnrolledCourse) {
        addEnrolledCourse(title, scholarshipData);
      }
      showToast(`Successfully enrolled in ${title}! Welcome to the course! 🎉`, 'success');
      router.push('/student/dashboard');
    } catch (err) {
      // Fallback local session enrollment even on network timeout
      if (addEnrolledCourse) {
        addEnrolledCourse(title, scholarshipData);
      }
      showToast(`Enrolled in ${title}!`, 'success');
      router.push('/student/dashboard');
    }
  };

  // Alias for backwards compatibility with any existing openEnrollModal calls
  const openEnrollModal = (courseTitle, scholarshipData = null) => {
    enrollInCourse(courseTitle, scholarshipData);
  };

  const closeEnrollModal = () => {};

  // Open Skill Assessment Modal
  const openAssessmentModal = (course) => {
    setAssessmentModal({
      isOpen: true,
      course: course || { title: 'Python Programming' }
    });
  };

  const closeAssessmentModal = () => {
    setAssessmentModal({
      isOpen: false,
      course: null
    });
  };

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

      {/* Global Skill Assessment Modal */}
      <SkillAssessmentModal
        isOpen={assessmentModal.isOpen}
        onClose={closeAssessmentModal}
        course={assessmentModal.course}
        onEnrollWithDiscount={(courseObj, scoreResult) => {
          closeAssessmentModal();
          enrollInCourse(courseObj.title, scoreResult);
        }}
      />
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
