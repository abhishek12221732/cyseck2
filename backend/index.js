const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app= express();
const PORT=3000;

app.use(cors());
app.use(bodyParser.json());

// In-memory data store
let employees = [
  { id: 1, name: 'Alice Admin', email: 'alice@company.com', role: 'admin' },
  { id: 2, name: 'Bob Engineer', email: 'bob@company.com', role: 'employee' },
  { id: 3, name: 'Charlie Designer', email: 'charlie@company.com', role: 'employee' },
  { id: 4, name: 'David Manager', email: 'david@company.com', role: 'admin' }
];

let reviews = [
  { id: 1, revieweeId: 2, title: 'Bob Q4 Performance Review', description: 'Year end evaluation' }
];

let feedbacks = [
  { id: 1, reviewId: 1, reviewerId: 3, feedbackText: '', status: 'pending' }
];

const getNextId=(arr) => (arr.length > 0 ? Math.max(...arr.map(i => i.id)) + 1 : 1);

// Employee endpoints
app.get('/api/employees', (req, res) => res.json(employees));

app.post('/api/employees', (req, res) => {
  const { name, email, role } = req.body;
  if (!name || !email || !role) return res.status(400).json({ error: 'Missing fields' });
  const newEmp = { id: getNextId(employees), name, email, role };
  employees.push(newEmp);
  res.json(newEmp);
});

app.put('/api/employees/:id', (req, res) => {
  const id =parseInt(req.params.id);
  const index = employees.findIndex(e => e.id === id);
  if (index === -1) return res.status(404).json({ error: 'Not found' });
  employees[index] = { ...employees[index], ...req.body };
  res.json(employees[index]);
});

app.delete('/api/employees/:id', (req, res) => {
  const id= parseInt(req.params.id);
  employees = employees.filter(e => e.id !== id);
  // Cleanup related data when employee is deleted
  feedbacks=feedbacks.filter(f => f.reviewerId !== id);
  reviews = reviews.filter(r => r.revieweeId !== id);
  res.json({ success: true });
});

// Review endpoints
app.get('/api/reviews', (req, res) => {
  const populatedReviews = reviews.map(r => {
    const reviewee = employees.find(e => e.id === r.revieweeId);
    return { ...r, revieweeName: reviewee ? reviewee.name : 'Unknown' };
  });
  res.json(populatedReviews);
});

app.post('/api/reviews', (req, res) => {
  const { revieweeId, title, description } = req.body;
  const newReview = {
    id: getNextId(reviews),
    revieweeId: parseInt(revieweeId),
    title,
    description
  };
  reviews.push(newReview);
  res.json(newReview);
});

app.put('/api/reviews/:id', (req, res) => {
  const id =parseInt(req.params.id);
  const idx = reviews.findIndex(r => r.id === id);
  if (idx !== -1) {
    reviews[idx] = { ...reviews[idx], ...req.body };
    res.json(reviews[idx]);
  } else {
    res.status(404).json({ error: 'Review not found' });
  }
});

// Feedback/Assignment endpoints
app.post('/api/reviews/:id/assign', (req, res) => {
  const reviewId= parseInt(req.params.id);
  const { reviewerId } = req.body;
  const exists = feedbacks.find(f => f.reviewId === reviewId && f.reviewerId === parseInt(reviewerId));
  if (exists) return res.status(400).json({ error: 'User already assigned' });
  const newFeedback = {
    id: getNextId(feedbacks),
    reviewId,
    reviewerId: parseInt(reviewerId),
    feedbackText: '',
    status: 'pending'
  };
  feedbacks.push(newFeedback);
  res.json(newFeedback);
});

app.get('/api/reviews/:id/feedbacks', (req, res) => {
  const reviewId =parseInt(req.params.id);
  const reviewFeedbacks = feedbacks
    .filter(f => f.reviewId === reviewId)
    .map(f => {
      const reviewer = employees.find(e => e.id === f.reviewerId);
      return { ...f, reviewerName: reviewer ? reviewer.name : 'Unknown' };
    });
  res.json(reviewFeedbacks);
});

// Get pending review requests for an employee
app.get('/api/my-requests/:userId', (req, res) => {
  const userId= parseInt(req.params.userId);
  const myTasks = feedbacks
    .filter(f => f.reviewerId === userId && f.status === 'pending')
    .map(f => {
      const review = reviews.find(r => r.id === f.reviewId);
      const reviewee = employees.find(e => e.id === review.revieweeId);
      return {
        ...f,
        reviewTitle: review.title,
        revieweeName: reviewee ? reviewee.name : 'Unknown'
      };
    });
  res.json(myTasks);
});

app.post('/api/feedbacks/:id/submit', (req, res) => {
  const id =parseInt(req.params.id);
  const { feedbackText } = req.body;
  const idx = feedbacks.findIndex(f => f.id === id);
  if (idx !== -1) {
    feedbacks[idx].feedbackText = feedbackText;
    feedbacks[idx].status = 'submitted';
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});