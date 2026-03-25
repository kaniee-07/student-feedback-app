import React, { useEffect, useRef, useMemo } from 'react';
import { useFeedbackForm } from '../hooks/useFeedbackForm';
import { useNavigate } from 'react-router-dom';

const courseList = [
  'Introduction to Programming',
  'Data Structures and Algorithms',
  'Web Development',
  'Database Management',
  'Machine Learning'
];

export default function FeedbackForm() {
  const navigate = useNavigate();
  const nameRef = useRef(null);

  const availableCourses = useMemo(() => {
    return courseList.filter(c => c.trim() !== '').sort();
  }, []);

  const { form, errors, submitting, message, updateField, setRating, submitForm } = useFeedbackForm(
    { studentName: '', course: '', rating: 0, comment: '' },
    () => setTimeout(() => navigate('/'), 1000)
  );

  useEffect(() => {
    if (nameRef.current) {
      nameRef.current.focus();
    }
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2>Submit Feedback</h2>
        <p>Let us know how your course went.</p>
        
        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={submitForm}>
          <div className="form-group">
            <label>Student Name</label>
            <input 
              type="text" 
              name="studentName" 
              ref={nameRef}
              value={form.studentName} 
              onChange={updateField}
            />
            {errors.studentName && <span className="error">{errors.studentName}</span>}
          </div>

          <div className="form-group">
            <label>Course</label>
            <select name="course" value={form.course} onChange={updateField}>
              <option value="">-- Choose a Course --</option>
              {availableCourses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.course && <span className="error">{errors.course}</span>}
          </div>

          <div className="form-group">
            <label>Rating</label>
            <div className="stars">
              {[1, 2, 3, 4, 5].map(num => (
                <span 
                  key={num} 
                  onClick={() => setRating(num)} 
                  className={form.rating >= num ? 'star active' : 'star'}
                >
                  ★
                </span>
              ))}
            </div>
            {errors.rating && <span className="error">{errors.rating}</span>}
          </div>

          <div className="form-group">
            <label>Comment</label>
            <textarea 
              name="comment" 
              rows="4" 
              value={form.comment} 
              onChange={updateField}
            ></textarea>
            {errors.comment && <span className="error">{errors.comment}</span>}
          </div>

          <button type="submit" disabled={submitting} className="btn block">
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
}
