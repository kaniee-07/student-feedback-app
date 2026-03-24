const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');

// Note: Using req.baseUrl to show current mounting point
router.use((req, res, next) => {
  console.log(`[Route Info] Base URL: ${req.baseUrl}`);
  next();
});

// GET /api/feedback/analytics
router.get('/analytics', async (req, res, next) => {
  try {
    const totalCount = await Feedback.countDocuments();
    const feedbacks = await Feedback.find();
    const sum = feedbacks.reduce((acc, curr) => acc + (Number(curr.rating) || 0), 0);
    const averageRating = totalCount > 0 ? (sum / totalCount).toFixed(1) : 0;

    res.json({ totalCount, averageRating });
  } catch (err) {
    next(err);
  }
});

// GET /api/feedback/:id
router.get('/:id', async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.json(feedback);
  } catch (err) {
    next(err);
  }
});

// GET /api/feedback
router.get('/', async (req, res, next) => {
  try {
    const { sort, order, course, page, limit } = req.query;
    let filter = {};
    if (course) filter.course = course;

    let sortObj = {};
    if (sort) {
      sortObj[sort] = order === 'asc' ? 1 : -1;
    } else {
      sortObj = { createdAt: -1 };
    }

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 0;
    const skipNum = (pageNum - 1) * limitNum;

    const feedbacks = await Feedback.find(filter)
      .sort(sortObj)
      .skip(skipNum)
      .limit(limitNum);
    
    res.json(feedbacks);
  } catch (err) {
    next(err);
  }
});

// POST /api/feedback
router.post('/', async (req, res, next) => {
  try {
    // Note: Using structuredClone() to demonstrate modern deep cloning
    const bodyClone = structuredClone(req.body);
    const { studentName, course, rating, comment } = bodyClone;
    
    if (!studentName || !course || !rating || !comment) {
      console.warn('Feedback submission rejected: Missing fields', { studentName, course, rating, comment });
      return res.status(400).json({ 
        error: 'Missing required fields', 
        details: { 
          studentName: !studentName ? 'required' : 'ok',
          course: !course ? 'required' : 'ok',
          rating: !rating ? 'required' : 'ok',
          comment: !comment ? 'required' : 'ok'
        }
      });
    }

    const newFeedback = new Feedback({
      studentName,
      course,
      rating: Number(rating),
      comment
    });

    const result = await newFeedback.save();
    console.log('Feedback saved successfully:', result._id);
    res.status(201).json(result);
  } catch (err) {
    console.error('Error saving feedback:', err);
    next(err);
  }
});

// PUT /api/feedback/:id (Example of updateOne)
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { studentName, course, rating, comment } = req.body;
    
    const updateData = {};
    if (studentName) updateData.studentName = studentName;
    if (course) updateData.course = course;
    if (rating) updateData.rating = Number(rating);
    if (comment) updateData.comment = comment;

    // Note: Using Mongoose updateOne() as requested
    const result = await Feedback.updateOne({ _id: id }, { $set: updateData });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    res.json({ message: 'Feedback updated successfully' });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/feedback/bulk-update (Example of updateMany)
router.patch('/bulk-update', async (req, res, next) => {
  try {
    const { fromCourse, toCourse } = req.body;
    // Note: Using Mongoose updateMany() as requested
    const result = await Feedback.updateMany({ course: fromCourse }, { $set: { course: toCourse } });
    res.json({ message: `Updated ${result.modifiedCount} feedbacks from ${fromCourse} to ${toCourse}` });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/feedback/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await Feedback.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.json({ message: 'Feedback deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
