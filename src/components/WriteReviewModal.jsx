'use client';

import React, { useState } from 'react';
import { X, Star, Upload, Send, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export default function WriteReviewModal({ isOpen, onClose, onReviewSubmitted }) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    course: 'Python Programming',
    rating: 5,
    testimonial: '',
    photo: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.testimonial.trim()) {
      showToast('Please fill in your name and review text.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const newReview = {
        name: formData.name,
        course: formData.course,
        rating: Number(formData.rating),
        testimonial: formData.testimonial,
        photo: formData.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        verified: false,
        status: 'pending' // Admin approval required
      };

      await api.submitReview(newReview);
      setSubmitted(true);
      if (onReviewSubmitted) onReviewSubmitted(newReview);
      showToast('Review submitted! It will appear publicly after admin approval.', 'success');
    } catch (err) {
      showToast('Error submitting review. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          type="button"
          aria-label="Close review modal"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Review Submitted!</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium max-w-md mx-auto">
              Thank you for sharing your experience with NOOLBYTES. Your review has been sent to our admin team for verification and approval.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({ name: '', course: 'Python Programming', rating: 5, testimonial: '', photo: '' });
                onClose();
              }}
              className="mt-4 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl text-xs shadow-md"
            >
              Done & Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-2xl font-black text-slate-900">✍️ Write a Review</h3>
              <p className="text-xs text-slate-500 font-medium">Share your learning experience with the NOOLBYTES community</p>
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Arun Kumar"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
              />
            </div>

            {/* Course Select */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Select Your Course *</label>
              <select
                value={formData.course}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none"
              >
                <option value="Python Programming">Python Programming</option>
                <option value="Python & AI Course">Python & AI Course</option>
                <option value="Full Stack Development">Full Stack Development</option>
                <option value="Data Science & AI">Data Science & AI</option>
                <option value="Java & SQL Masterclass">Java & SQL Masterclass</option>
                <option value="AI & Machine Learning Engineering">AI & Machine Learning Engineering</option>
                <option value="Weekly Sunday Free Workshop">Weekly Sunday Free Workshop</option>
              </select>
            </div>

            {/* Rating Star Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Rating *</label>
              <div className="flex items-center gap-2 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5 stars`}
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="p-1 text-amber-400 hover:scale-125 transition-transform"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= formData.rating ? 'fill-current text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-sm font-bold text-slate-700 ml-2">{formData.rating} / 5 Stars</span>
              </div>
            </div>

            {/* Review Text */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Review *</label>
              <textarea
                rows="4"
                required
                value={formData.testimonial}
                onChange={(e) => setFormData({ ...formData, testimonial: e.target.value })}
                placeholder="Write your genuine learning experience, course feedback, or mentor review here..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none resize-none"
              ></textarea>
            </div>

            {/* Profile Photo URL / Avatar Option */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Profile Photo URL (Optional)</label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={formData.photo}
                  onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-xs font-medium text-slate-900 placeholder-slate-400 outline-none"
                />
                <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                  <Upload className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting Review...' : 'Submit Review for Admin Approval'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
