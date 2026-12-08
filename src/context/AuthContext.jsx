'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);

  // Sync user from localStorage on mount
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('noolbytes_user');
      if (saved) {
        try {
          setUser(JSON.parse(saved));
        } catch (e) {
          localStorage.removeItem('noolbytes_user');
        }
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('noolbytes_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('noolbytes_user');
      }
    }
  }, [user, mounted]);

  const loginStudent = async (email, password) => {
    const res = await api.loginStudent(email, password);
    if (res.success) {
      const studentUser = { ...res.user, role: 'student' };
      if (typeof window !== 'undefined') {
        localStorage.setItem('noolbytes_user', JSON.stringify(studentUser));
      }
      setUser(studentUser);
      return { success: true, user: studentUser };
    }
    return { success: false, message: res.message || 'Invalid email or password' };
  };

  const registerStudent = async (name, email, password) => {
    const res = await api.registerStudent(name, email, password);
    if (res.success) {
      const studentUser = { ...res.user, role: 'student' };
      if (typeof window !== 'undefined') {
        localStorage.setItem('noolbytes_user', JSON.stringify(studentUser));
      }
      setUser(studentUser);
      return { success: true, user: studentUser };
    }
    return { success: false, message: res.message || 'Account creation failed' };
  };

  const loginAdmin = async (email, password) => {
    const res = await api.loginAdmin(email, password);
    if (res.success && res.user?.role === 'admin') {
      const adminUser = { ...res.user, role: 'admin' };
      if (typeof window !== 'undefined') {
        localStorage.setItem('noolbytes_user', JSON.stringify(adminUser));
      }
      setUser(adminUser);
      return { success: true, user: adminUser };
    }
    return { success: false, message: res.message || 'Invalid admin credentials' };
  };

  const addEnrolledCourse = (courseTitle, discountData = null) => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }
    if (!currentUser) return;

    const courseId = courseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCourseObj = {
      id: courseId,
      title: courseTitle,
      progress: 10,
      modulesCompleted: 1,
      totalModules: 10,
      assignmentsCompleted: 1,
      totalAssignments: 15,
      projectsCompleted: 0,
      totalProjects: 3,
      instructor: 'M.DEEPHAN',
      nextClass: 'Sunday, 10:00 AM IST — Interactive Masterclass'
    };

    const existingCourses = currentUser.enrolledCourses || [];
    const exists = existingCourses.some(c => c.title === courseTitle || c.id === courseId);
    if (!exists) {
      const updatedUser = {
        ...currentUser,
        enrolledCourses: [newCourseObj, ...existingCourses]
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('noolbytes_user', JSON.stringify(updatedUser));
      }
      setUser(updatedUser);
    }
  };

  const addAssessmentResult = (assessmentObj) => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }
    if (!currentUser || !assessmentObj) return;

    const existing = Array.isArray(currentUser.assessments) ? currentUser.assessments : [];
    const targetTrack = String(assessmentObj.track || '').toLowerCase();
    const alreadyExists = existing.some((a) => String(a.track || '').toLowerCase() === targetTrack);
    if (alreadyExists) return;

    const updatedUser = {
      ...currentUser,
      assessments: [assessmentObj, ...existing]
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem('noolbytes_user', JSON.stringify(updatedUser));
    }
    setUser(updatedUser);
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('noolbytes_user');
      fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, mounted, loginStudent, registerStudent, addEnrolledCourse, addAssessmentResult, loginAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext) || { user: null, mounted: false, loginStudent: () => {}, registerStudent: () => {}, addEnrolledCourse: () => {}, addAssessmentResult: () => {}, loginAdmin: () => {}, logout: () => {} };
}
