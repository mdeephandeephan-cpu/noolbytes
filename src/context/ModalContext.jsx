'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { COURSES } from '../data/mockData';
import { api } from '../services/api';

const SkillAssessmentModal = dynamic(() => import('../components/SkillAssessmentModal'), {
  ssr: false
});

const EnrollModal = dynamic(() => import('../components/EnrollModal'), {
  ssr: false
});

const ModalContext = createContext();

export function ModalProvider({ children }) {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [assessmentModal, setAssessmentModal] = useState({
    isOpen: false,
    course: null
  });

  const [enrollModal, setEnrollModal] = useState({
    isOpen: false,
    course: null,
    scholarshipData: null
  });

  const openEnrollModal = useCallback(async (courseOrTitle = 'Python Programming', scholarshipData = null) => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }

    if (!currentUser) {
      const targetTitle =
        typeof courseOrTitle === 'object'
          ? courseOrTitle?.title || 'Python Programming'
          : String(courseOrTitle || 'Python Programming');
      showToast(`Please sign in to enroll in ${targetTitle}.`, 'info');
      router.push(`/login?action=enroll&course=${encodeURIComponent(targetTitle)}`);
      return;
    }

    if (currentUser?.role === 'admin') {
      showToast('Please sign in with a student account to enroll in courses.', 'info');
      return;
    }

    let resolvedCourse = null;
    if (courseOrTitle && typeof courseOrTitle === 'object') {
      resolvedCourse = courseOrTitle;
    } else {
      const targetStr = String(courseOrTitle || 'Python Programming').trim().toLowerCase();
      resolvedCourse = COURSES.find(
        (c) =>
          c.title.toLowerCase() === targetStr ||
          c.slug.toLowerCase() === targetStr ||
          c.id.toLowerCase() === targetStr
      );

      if (!resolvedCourse) {
        try {
          const allCourses = await api.getCourses();
          resolvedCourse = (allCourses || []).find(
            (c) =>
              String(c.title || '').toLowerCase() === targetStr ||
              String(c.slug || '').toLowerCase() === targetStr ||
              String(c.id || '').toLowerCase() === targetStr
          );
        } catch (e) {}
      }

      if (!resolvedCourse) {
        resolvedCourse = {
          id: targetStr.replace(/[^a-z0-9]+/g, '-'),
          slug: targetStr.replace(/[^a-z0-9]+/g, '-'),
          title: typeof courseOrTitle === 'string' ? courseOrTitle : 'Python Programming',
          price: '₹4,999',
          originalPrice: '₹8,999',
          level: 'Beginner to Advanced',
          duration: '8 Weeks'
        };
      }
    }

    const existing = currentUser?.enrolledCourses || [];
    const courseSlug = (resolvedCourse.slug || resolvedCourse.id || '').toLowerCase();
    const alreadyEnrolled = existing.some(
      (c) =>
        String(c.title || '').toLowerCase() === String(resolvedCourse.title || '').toLowerCase() ||
        String(c.id || '').toLowerCase() === courseSlug
    );

    if (alreadyEnrolled) {
      showToast(`You are already enrolled in ${resolvedCourse.title}!`, 'info');
      router.push('/student/dashboard');
      return;
    }

    setEnrollModal({
      isOpen: true,
      course: resolvedCourse,
      scholarshipData: scholarshipData || null
    });
  }, [user, showToast, router]);

  const enrollInCourse = useCallback((courseOrTitle = 'Python Programming', scholarshipData = null) => {
    return openEnrollModal(courseOrTitle, scholarshipData);
  }, [openEnrollModal]);

  const closeEnrollModal = useCallback(() => {
    setEnrollModal({
      isOpen: false,
      course: null,
      scholarshipData: null
    });
  }, []);

  const openAssessmentModal = useCallback((course) => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }

    const targetCourse = course || { title: 'Python Programming' };
    const targetTitle = targetCourse.title || 'Python Programming';

    if (!currentUser) {
      showToast(`Please sign in to take the assessment for ${targetTitle}.`, 'info');
      router.push(`/login?action=test&course=${encodeURIComponent(targetTitle)}`);
      return;
    }

    if (currentUser.role === 'admin') {
      showToast('Please sign in with a student account to take assessments.', 'info');
      return;
    }

    setAssessmentModal({
      isOpen: true,
      course: targetCourse
    });
  }, [user, showToast, router]);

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

      {/* Course Details & Razorpay Payment Enrollment Modal */}
      {enrollModal.isOpen && (
        <EnrollModal
          isOpen={enrollModal.isOpen}
          onClose={closeEnrollModal}
          course={enrollModal.course}
          defaultCourse={enrollModal.course?.title || 'Python Programming'}
          scholarshipData={enrollModal.scholarshipData}
        />
      )}

      {/* Global Skill Assessment Modal (Lazy-loaded) */}
      {assessmentModal.isOpen && (
        <SkillAssessmentModal
          isOpen={assessmentModal.isOpen}
          onClose={closeAssessmentModal}
          course={assessmentModal.course}
          onEnrollWithDiscount={(courseObj, scoreResult) => {
            closeAssessmentModal();
            openEnrollModal(courseObj, scoreResult);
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
