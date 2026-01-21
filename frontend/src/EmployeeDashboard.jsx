import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

function EmployeeDashboard({ currentUser }) {
  const [assignments, setAssignments] = useState([]);
  const [feedbackText, setFeedbackText] = useState('');
  const [activeAssignmentId, setActiveAssignmentId] = useState(null);

  useEffect(() => {
    if (currentUser) {
      fetchAssignments();
    }
  }, [currentUser]);

  const fetchAssignments = async () => {
    const res = await axios.get(`${API_URL}/assignments/${currentUser.id}`);
    setAssignments(res.data);
  };

  const handleSubmit = async (id) => {
    try {
      await axios.post(`${API_URL}/assignments/${id}/submit`, { feedbackText });
      alert('Feedback submitted!');
      setFeedbackText('');
      setActiveAssignmentId(null);
      fetchAssignments(); 
    } catch (err) {
      alert('Error submitting feedback');
    }
  };

  return (
    <div>
      <h2>Employee Dashboard</h2>
      <p>Welcome, {currentUser.name}</p>

      {assignments.length === 0 ? (
        <p>You have no pending feedback requests.</p>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {assignments.map(assignment => (
            <div key={assignment.id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '5px' }}>
              <h4>Review for: {assignment.revieweeName}</h4>
              <p>Cycle: {assignment.reviewTitle}</p>
              
              {activeAssignmentId === assignment.id ? (
                <div>
                  <textarea 
                    rows="4" 
                    style={{ width: '100%' }}
                    placeholder="Write your feedback here..."
                    value={feedbackText}
                    onChange={e => setFeedbackText(e.target.value)}
                  />
                  <div style={{ marginTop: '10px' }}>
                    <button onClick={() => handleSubmit(assignment.id)}>Submit</button>
                    <button onClick={() => setActiveAssignmentId(null)} style={{ marginLeft: '10px' }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setActiveAssignmentId(assignment.id)}>Write Feedback</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EmployeeDashboard;