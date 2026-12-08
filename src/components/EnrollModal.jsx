'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  X,
  CheckCircle,
  CheckCircle2,
  GraduationCap,
  Clock,
  Award,
  Sparkles,
  ShieldCheck,
  CreditCard,
  Lock,
  BookOpen,
  Code,
  Loader2,
  AlertCircle,
  ArrowRight,
  Video,
  Wallet
} from 'lucide-react';
import { COURSES } from '../data/mockData';
import { sendRealEmail } from '../services/emailService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { loadRazorpayScript } from '../lib/razorpayClient';

function parsePriceNumber(priceStr) {
  if (typeof priceStr === 'number' && Number.isFinite(priceStr) && priceStr > 0) {
    return Math.round(priceStr);
  }
  const digits = String(priceStr || '').replace(/[^0-9.]/g, '');
  const parsed = Number(digits);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 4999;
}

export default function EnrollModal({
  isOpen,
  onClose,
  course = null,
  defaultCourse = 'Python Programming',
  scholarshipData = null
}) {
  const { showToast } = useToast();
  const { user, addEnrolledCourse } = useAuth();
  const router = useRouter();

  const [catalogCourses, setCatalogCourses] = useState(COURSES);
  const [selectedCourseTitle, setSelectedCourseTitle] = useState(
    course?.title || defaultCourse || COURSES[0].title
  );

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    organization: '',
    experienceLevel: 'Beginner',
    message: ''
  });

  const [paymentOption, setPaymentOption] = useState('FULL'); // 'FULL' | 'PARTIAL'
  const [customAmountInput, setCustomAmountInput] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    api.getCourses().then((list) => {
      if (active && Array.isArray(list) && list.length > 0) {
        setCatalogCourses(list);
      }
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setPaymentReceipt(null);
    setSubmitting(false);
    setVerifyingPayment(false);
    setPaymentOption('FULL');

    const nextTitle = course?.title || defaultCourse || COURSES[0].title;
    setSelectedCourseTitle(nextTitle);

    setFormData((prev) => ({
      ...prev,
      fullName: user?.name || prev.fullName,
      email: user?.email || prev.email,
      phone: user?.phone || prev.phone
    }));
  }, [isOpen, course, defaultCourse, user]);

  const activeCourse = useMemo(() => {
    if (course && (!selectedCourseTitle || course.title === selectedCourseTitle)) {
      const staticFallback = COURSES.find(
        (c) => c.id === course.id || c.slug === course.slug || c.title === course.title
      );
      return {
        ...(staticFallback || {}),
        ...course
      };
    }
    const found = catalogCourses.find((c) => c.title === selectedCourseTitle);
    if (found) return found;
    return course || COURSES[0];
  }, [course, catalogCourses, selectedCourseTitle]);

  const basePriceInr = parsePriceNumber(activeCourse?.price);
  const discountPercent = Number(scholarshipData?.discountPercent) || 0;
  const totalFeeInr = Math.max(1, Math.round(basePriceInr * (1 - discountPercent / 100)));
  const minPartialInr = Math.min(500, totalFeeInr);

  useEffect(() => {
    if (!isOpen) return;
    const halfAmount = Math.max(minPartialInr, Math.round(totalFeeInr / 2));
    setCustomAmountInput(String(halfAmount));
  }, [isOpen, totalFeeInr, minPartialInr]);

  if (!isOpen) return null;

  const parsedCustom = Math.round(Number(customAmountInput) || 0);
  const payNowInr = paymentOption === 'PARTIAL' ? parsedCustom : totalFeeInr;
  const remainingBalanceInr = Math.max(0, totalFeeInr - Math.max(0, payNowInr));

  const totalFeeDisplay = `₹${totalFeeInr.toLocaleString('en-IN')}`;
  const basePriceDisplay = `₹${basePriceInr.toLocaleString('en-IN')}`;
  const payNowDisplay = `₹${Math.max(0, payNowInr).toLocaleString('en-IN')}`;
  const remainingBalanceDisplay = `₹${remainingBalanceInr.toLocaleString('en-IN')}`;

  const techList = Array.isArray(activeCourse?.technologies) ? activeCourse.technologies : [];
  const topicsList = Array.isArray(activeCourse?.topics) ? activeCourse.topics : [];
  const projectsList = Array.isArray(activeCourse?.projects) ? activeCourse.projects : [];
  const curriculumList = Array.isArray(activeCourse?.curriculum) ? activeCourse.curriculum : [];

  const quickInstallments = Array.from(
    new Set([
      minPartialInr,
      Math.max(minPartialInr, Math.round(totalFeeInr * 0.25)),
      Math.max(minPartialInr, Math.round(totalFeeInr * 0.5))
    ])
  ).filter((amt) => amt >= minPartialInr && amt < totalFeeInr);

  const handleChange = (e) => {
    setErrorMessage('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCloseModal = () => {
    setPaymentReceipt(null);
    setErrorMessage('');
    onClose();
  };

  const handleGoToDashboard = () => {
    setPaymentReceipt(null);
    onClose();
    if (user) {
      router.push('/student/dashboard');
    } else {
      router.push('/login');
    }
  };

  const handlePayAndEnroll = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanName = formData.fullName.trim();
    const cleanEmail = formData.email.trim().toLowerCase();
    const cleanPhone = formData.phone.trim();

    if (!cleanName || !cleanEmail || !cleanPhone) {
      setErrorMessage('Please enter your Full Name, Email Address, and Phone Number.');
      return;
    }

    if (paymentOption === 'PARTIAL') {
      if (!Number.isFinite(parsedCustom) || parsedCustom < minPartialInr || parsedCustom > totalFeeInr) {
        setErrorMessage(
          `Please enter an installment amount between ₹${minPartialInr.toLocaleString('en-IN')} and ₹${totalFeeInr.toLocaleString('en-IN')}.`
        );
        return;
      }
    }

    setSubmitting(true);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || typeof window === 'undefined' || !window.Razorpay) {
        setErrorMessage('Unable to load Razorpay payment checkout. Please check your internet connection and try again.');
        setSubmitting(false);
        return;
      }

      const orderRes = await api.createPaymentOrder({
        studentName: cleanName,
        studentEmail: cleanEmail,
        studentPhone: cleanPhone,
        courseId: activeCourse.id || activeCourse.slug,
        courseTitle: activeCourse.title,
        discountPercent,
        paymentPurpose: 'enrollment',
        paymentOption,
        customAmount: paymentOption === 'PARTIAL' ? parsedCustom : totalFeeInr,
        organization: formData.organization,
        experienceLevel: formData.experienceLevel,
        message: formData.message
      });

      if (!orderRes || !orderRes.success) {
        if (orderRes?.alreadyEnrolled) {
          showToast(orderRes.message || `You are already enrolled in ${activeCourse.title}!`, 'info');
          handleGoToDashboard();
          return;
        }
        setErrorMessage(orderRes?.message || 'Unable to initialize online payment. Please try again.');
        setSubmitting(false);
        return;
      }

      const options = {
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'NOOLBYTES',
        description:
          orderRes.paymentType === 'PARTIAL'
            ? `${activeCourse.title} (Partial / Installment)`
            : `${activeCourse.title} Enrollment`,
        order_id: orderRes.orderId,
        prefill: {
          name: cleanName,
          email: cleanEmail,
          contact: cleanPhone
        },
        notes: {
          course_id: activeCourse.id || activeCourse.slug,
          course_title: activeCourse.title,
          student_email: cleanEmail,
          payment_type: orderRes.paymentType
        },
        theme: {
          color: '#EA580C'
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            showToast('Payment was cancelled. Complete payment to enroll in the course.', 'info');
          }
        },
        handler: async (rzpResponse) => {
          setVerifyingPayment(true);
          try {
            const verifyRes = await api.verifyPayment({
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature,
              studentName: cleanName,
              studentEmail: cleanEmail,
              studentPhone: cleanPhone,
              courseId: activeCourse.id || activeCourse.slug,
              courseTitle: activeCourse.title,
              discountApplied: orderRes.discountApplied,
              finalPrice: orderRes.totalCourseFeeDisplay
            });

            if (!verifyRes || !verifyRes.success) {
              setErrorMessage(verifyRes?.message || 'Payment verification failed. Please contact support.');
              showToast('Payment verification failed.', 'error');
              setVerifyingPayment(false);
              setSubmitting(false);
              return;
            }

            if (addEnrolledCourse) {
              addEnrolledCourse(activeCourse.title, scholarshipData);
            }

            sendRealEmail({
              formType:
                verifyRes.balanceAmount > 0
                  ? 'Partial Installment Enrollment (Razorpay)'
                  : 'Paid Course Enrollment (Razorpay)',
              name: cleanName,
              email: cleanEmail,
              phone: cleanPhone,
              course: activeCourse.title,
              collegeOrCompany: formData.organization || 'N/A',
              subject: `Enrollment Payment: ${activeCourse.title} (${cleanName}) - Paid ${verifyRes.amountDisplay}`,
              message: `Payment ID: ${verifyRes.paymentId}\nOrder ID: ${verifyRes.orderId}\nPaid Now: ${verifyRes.amountDisplay}\nTotal Fee: ${verifyRes.totalFeeDisplay}\nRemaining Balance: ${verifyRes.balanceAmountDisplay}\nMode: 100% Live Interactive Online\nExperience: ${formData.experienceLevel}`
            }).catch(() => {});

            setPaymentReceipt({
              paymentId: verifyRes.paymentId,
              orderId: verifyRes.orderId,
              amountDisplay: verifyRes.amountDisplay || orderRes.amountDisplay,
              totalFeeDisplay: verifyRes.totalFeeDisplay || orderRes.totalCourseFeeDisplay,
              balanceAmount: Number(verifyRes.balanceAmount) || 0,
              balanceAmountDisplay: verifyRes.balanceAmountDisplay || '₹0',
              courseTitle: activeCourse.title,
              studentName: cleanName,
              studentEmail: cleanEmail
            });
            showToast(
              verifyRes.balanceAmount > 0
                ? `Installment paid! Enrolled in ${activeCourse.title}. Balance ${verifyRes.balanceAmountDisplay} can be paid in Student Portal.`
                : `Payment successful! Enrolled in ${activeCourse.title}!`,
              'success'
            );
          } catch (verifyErr) {
            setErrorMessage('Error verifying payment. Please contact support with your payment ID.');
            showToast('Payment verification error.', 'error');
          } finally {
            setVerifyingPayment(false);
            setSubmitting(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (failureResp) => {
        const desc = failureResp?.error?.description || 'Payment failed or was declined.';
        setErrorMessage(desc);
        showToast(desc, 'error');
        setSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      console.error('[EnrollModal] Checkout error:', err);
      setErrorMessage('Unable to start Razorpay checkout. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-5 sm:p-8 max-h-[92vh] overflow-y-auto my-4">
        <button
          type="button"
          onClick={handleCloseModal}
          aria-label="Close enrollment modal"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {paymentReceipt ? (
          <div className="py-6 text-center space-y-5 max-w-lg mx-auto">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <CheckCircle className="w-9 h-9" />
            </div>
            <div className="space-y-1.5">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-wider">
                {paymentReceipt.balanceAmount > 0 ? 'Installment Verified' : 'Razorpay Payment Verified'}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">Enrolled Successfully!</h3>
              <p className="text-slate-600 text-xs sm:text-sm font-medium">
                {paymentReceipt.balanceAmount > 0
                  ? `Your installment for ${paymentReceipt.courseTitle} is confirmed. You can pay the remaining balance anytime in installments inside your Student Portal.`
                  : `Your payment for ${paymentReceipt.courseTitle} has been confirmed and your seat is active.`}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-200/70">
                <span className="text-slate-500 font-semibold">Student:</span>
                <span className="font-bold text-slate-900">{paymentReceipt.studentName} ({paymentReceipt.studentEmail})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/70">
                <span className="text-slate-500 font-semibold">Total Course Fee:</span>
                <span className="font-bold text-slate-900 font-mono">{paymentReceipt.totalFeeDisplay}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/70">
                <span className="text-slate-500 font-semibold">Amount Paid Now:</span>
                <span className="font-black text-emerald-600 font-mono">{paymentReceipt.amountDisplay}</span>
              </div>
              {paymentReceipt.balanceAmount > 0 && (
                <div className="flex justify-between py-1 border-b border-slate-200/70">
                  <span className="text-slate-500 font-semibold">Remaining Balance:</span>
                  <span className="font-black text-orange-600 font-mono">{paymentReceipt.balanceAmountDisplay}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-slate-200/70">
                <span className="text-slate-500 font-semibold">Payment ID:</span>
                <span className="font-mono font-bold text-slate-800">{paymentReceipt.paymentId}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 font-semibold">Order ID:</span>
                <span className="font-mono font-bold text-slate-700">{paymentReceipt.orderId}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoToDashboard}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold rounded-2xl transition-all text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{user ? 'Go to My Courses in Student Portal' : 'Sign In to Access Student Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: FULL COURSE DETAILS & FEE SUMMARY */}
            <div className="lg:col-span-5 space-y-4 bg-slate-50/90 border border-slate-200 rounded-2xl p-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200 text-[10px] font-extrabold uppercase">
                    {activeCourse.badge || 'Course Track'}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-orange-500" /> {activeCourse.duration || '8 Weeks'}
                  </span>
                </div>

                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  {activeCourse.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {activeCourse.overview || activeCourse.shortDescription}
                </p>
              </div>

              {/* Meta Badges */}
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Level</span>
                  <span className="font-bold text-slate-800">{activeCourse.level || 'Beginner'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Delivery</span>
                  <span className="font-bold text-emerald-700">100% Live Online</span>
                </div>
              </div>

              {/* Technologies */}
              {techList.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Code className="w-3.5 h-3.5 text-orange-500" /> Skills &amp; Stack Covered
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {techList.slice(0, 8).map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-mono font-semibold text-slate-700"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Topics / Curriculum / Projects preview */}
              {(topicsList.length > 0 || curriculumList.length > 0 || projectsList.length > 0) && (
                <div className="space-y-2 pt-2 border-t border-slate-200/80 text-xs">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-sky-600" /> What&apos;s Included
                  </span>
                  <div className="space-y-1.5 text-slate-700 font-medium">
                    {(topicsList.length > 0
                      ? topicsList.slice(0, 4)
                      : curriculumList.slice(0, 4).map((m) => m.module || m.title)
                    ).map((item, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-xs leading-snug">{item}</span>
                      </div>
                    ))}
                    {projectsList.length > 0 && (
                      <div className="flex items-start gap-2">
                        <Award className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                        <span className="text-xs leading-snug">
                          Projects: <strong>{projectsList.slice(0, 2).join(', ')}</strong> &amp; Verified Certificate
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Fee Summary Box */}
              <div className="rounded-2xl bg-white border border-orange-200 p-4 space-y-2 shadow-sm">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-semibold">Total Course Fee</span>
                  <div className="flex items-center gap-2">
                    {activeCourse.originalPrice && (
                      <span className="text-slate-400 line-through font-mono">{activeCourse.originalPrice}</span>
                    )}
                    <span className="font-bold text-slate-900 font-mono">{basePriceDisplay}</span>
                  </div>
                </div>

                {discountPercent > 0 && (
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-bold">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Scholarship ({discountPercent}% OFF)
                    </span>
                    <span className="font-mono">-₹{(basePriceInr - totalFeeInr).toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    {paymentOption === 'PARTIAL' ? 'Paying Now' : 'Total Payable'}
                  </span>
                  <span className="text-2xl font-black text-orange-600 font-mono">{payNowDisplay}</span>
                </div>

                {paymentOption === 'PARTIAL' && remainingBalanceInr > 0 && (
                  <div className="flex items-center justify-between text-xs pt-1 text-slate-600 font-semibold">
                    <span>Remaining Balance (Student Portal)</span>
                    <span className="font-mono font-bold text-slate-900">{remainingBalanceDisplay}</span>
                  </div>
                )}
              </div>

              <Link
                href={`/courses/${activeCourse.slug || activeCourse.id}`}
                onClick={handleCloseModal}
                className="block text-center text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline"
              >
                View Full Syllabus Page →
              </Link>
            </div>

            {/* RIGHT COLUMN: STUDENT DETAILS, INSTALLMENT OPTION & RAZORPAY PAYMENT */}
            <form onSubmit={handlePayAndEnroll} className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3 pr-8">
                <div className="p-2.5 bg-orange-50 border border-orange-200 rounded-2xl text-orange-600">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">Complete Course Enrollment &amp; Pay</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    100% Online Live Training • Pay in full or in flexible installments
                  </p>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Priya Sundaram"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@example.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98400 12345"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">College / Organization</label>
                  <input
                    type="text"
                    name="organization"
                    value={formData.organization}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Selected Course *</label>
                  <select
                    value={activeCourse.title}
                    onChange={(e) => setSelectedCourseTitle(e.target.value)}
                    disabled={Boolean(scholarshipData)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none disabled:opacity-70"
                  >
                    {catalogCourses.map((c) => (
                      <option key={c.id || c.title} value={c.title}>
                        {c.title} ({c.price || '₹4,999'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Experience Level</label>
                  <select
                    name="experienceLevel"
                    value={formData.experienceLevel}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none"
                  >
                    <option value="Beginner">Beginner (No prior coding)</option>
                    <option value="Intermediate">Intermediate (Know basics)</option>
                    <option value="Advanced">Advanced (Specializing)</option>
                  </select>
                </div>
              </div>

              {/* Online-Only Mode Banner */}
              <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-sky-900 font-bold">
                  <Video className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>Course Mode: 100% Live Interactive Online</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-sky-700 border border-sky-200 text-[10px] font-extrabold uppercase">
                  Online Only
                </span>
              </div>

              {/* Payment Plan Selector: Full vs Partial / Installment */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-orange-500" /> Choose Payment Option
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-500">Total: {totalFeeDisplay}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentOption('FULL');
                      setErrorMessage('');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentOption === 'FULL'
                        ? 'bg-white border-orange-500 ring-2 ring-orange-500/20 shadow-sm'
                        : 'bg-white/70 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900">Pay Full Fee</span>
                      <span className="text-xs font-black text-orange-600 font-mono">{totalFeeDisplay}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                      One-time full payment, zero balance
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentOption('PARTIAL');
                      setErrorMessage('');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentOption === 'PARTIAL'
                        ? 'bg-white border-orange-500 ring-2 ring-orange-500/20 shadow-sm'
                        : 'bg-white/70 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900">Pay Partial / Installment</span>
                      <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Flexible
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                      Enter amount now, pay balance in Student Portal
                    </span>
                  </button>
                </div>

                {paymentOption === 'PARTIAL' && (
                  <div className="pt-2 space-y-2.5 border-t border-slate-200/80 animate-in fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-700">
                        Enter Installment Amount (₹{minPartialInr.toLocaleString('en-IN')} – {totalFeeDisplay})
                      </label>
                      <div className="relative w-full sm:w-44">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-black text-slate-500">₹</span>
                        <input
                          type="number"
                          min={minPartialInr}
                          max={totalFeeInr}
                          step="1"
                          value={customAmountInput}
                          onChange={(e) => {
                            setErrorMessage('');
                            setCustomAmountInput(e.target.value);
                          }}
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-mono font-black text-slate-900 outline-none"
                        />
                      </div>
                    </div>

                    {quickInstallments.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase mr-1">Quick pick:</span>
                        {quickInstallments.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => {
                              setCustomAmountInput(String(amt));
                              setErrorMessage('');
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                              parsedCustom === amt
                                ? 'bg-orange-500 text-white border-orange-600'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-orange-400'
                            }`}
                          >
                            ₹{amt.toLocaleString('en-IN')}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-semibold flex items-center justify-between">
                      <span>Balance payable later inside Student Portal:</span>
                      <strong className="font-mono text-amber-950">{remainingBalanceDisplay}</strong>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Secured by Razorpay — UPI, Cards, Netbanking &amp; Wallets</span>
                </div>
                <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>

              <button
                type="submit"
                disabled={submitting || verifyingPayment}
                className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {verifyingPayment ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Payment &amp; Enrolling...</span>
                  </>
                ) : submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Opening Razorpay Checkout...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>
                      Pay {payNowDisplay} &amp; Enroll Now
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
