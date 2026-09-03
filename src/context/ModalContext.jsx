'use client';

import React, { createContext, useContext, useState } from 'react';
import EnrollModal from '../components/EnrollModal';
import SkillAssessmentModal from '../components/SkillAssessmentModal';

const ModalContext = createContext();

export function ModalProvider({ children }) {
  const [enrollModal, setEnrollModal] = useState({
    isOpen: false,
    courseTitle: 'Python Programming',
    scholarshipData: null
  });

  const [assessmentModal, setAssessmentModal] = useState({
    isOpen: false,
    course: null
  });

  // Open Enroll Modal directly on the current page without unexpected redirects
  const openEnrollModal = (courseTitle = 'Python Programming', scholarshipData = null) => {
    const title = typeof courseTitle === 'string' ? courseTitle : (courseTitle?.title || 'Python Programming');
    setEnrollModal({
      isOpen: true,
      courseTitle: title,
      scholarshipData
    });
  };

  const closeEnrollModal = () => {
    setEnrollModal(prev => ({ ...prev, isOpen: false }));
  };

  // Open Skill Assessment Modal directly without unwanted redirects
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
        openEnrollModal,
        closeEnrollModal,
        openAssessmentModal,
        closeAssessmentModal
      }}
    >
      {children}

      {/* Global Enroll Modal */}
      <EnrollModal
        isOpen={enrollModal.isOpen}
        onClose={closeEnrollModal}
        defaultCourse={enrollModal.courseTitle}
        scholarshipData={enrollModal.scholarshipData}
      />

      {/* Global Skill Assessment Modal */}
      <SkillAssessmentModal
        isOpen={assessmentModal.isOpen}
        onClose={closeAssessmentModal}
        course={assessmentModal.course}
        onEnrollWithDiscount={(courseObj, scoreResult) => {
          closeAssessmentModal();
          openEnrollModal(courseObj.title, scoreResult);
        }}
      />
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    return {
      openEnrollModal: () => {},
      closeEnrollModal: () => {},
      openAssessmentModal: () => {},
      closeAssessmentModal: () => {}
    };
  }
  return context;
}
