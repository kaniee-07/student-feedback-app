import { useState } from 'react';
import axios from 'axios';
import { flushSync } from 'react-dom';

export function useFeedbackForm(initialState, onSuccess) {
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const validate = () => {
    let errs = {};
    if (!form.studentName) errs.studentName = "Name is required";
    if (!form.course) errs.course = "Course is required";
    if (!form.rating) errs.rating = "Please provide a rating";
    if (!form.comment || form.comment.length < 5) errs.comment = "Comment must be at least 5 characters";
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const updateField = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null });
  };

  const setRating = (val) => {
    setForm({ ...form, rating: val });
    setErrors({ ...errors, rating: null });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const baseUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
      await axios.post(`${baseUrl}/api/feedback`, form);
      // Note: Using flushSync to force immediate UI update for the success message
      flushSync(() => {
        setMessage({ type: 'success', text: 'Thank you for your feedback!' });
        setForm(initialState);
      });
      
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Feedback submission error:', err);
      const errorMsg = err.response?.data?.error || `Error: ${err.message}`;
      
      // If server provides field-specific details, merge them into local errors
      if (err.response?.data?.details) {
        setErrors(prev => ({ ...prev, ...err.response.data.details }));
      }
      
      setMessage({ type: 'error', text: errorMsg });
    }
    setSubmitting(false);
  };

  return { form, errors, submitting, message, updateField, setRating, submitForm };
}
