import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

function AdminDashboard() {
  const [employees, setEmployees] = useState([]);
  const [selectedReviewer, setSelectedReviewer] = useState('');
  
  // For demo simplicity, assigning reviewers to a hardcoded Review ID (101 - Bob's Review)
  const HARDCODED_REVIEW_ID = 101; 

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    const res = await axios.get(`${API_URL}/employees`);
    setEmployees(res.data);
  };

  const handleAssign = async (reviewerId) => {
    try {
      await axios.post(`${API_URL}/reviews/assign`, {
        reviewId: HARDCODED_REVIEW_ID,
        reviewerId: parseInt(reviewerId)
      });
      alert('Employee assigned successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to assign.');
    }
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <h3>Employee List</h3>
      <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Role</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr key={emp.id}>
              <td>{emp.id}</td>
              <td>{emp.name}</td>
              <td>{emp.role}</td>
              <td>
                 <button onClick={() => alert('View/Edit/Remove feature placeholder')}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: '20px', padding: '15px', background: '#f0f0f0' }}>
        <h3>Assign Reviewer</h3>
        <p>Assign someone to review <strong>Bob Engineer (Q4 Review)</strong>:</p>
        <select onChange={(e) => setSelectedReviewer(e.target.value)}>
          <option value="">Select Employee</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </select>
        <button 
          onClick={() => handleAssign(selectedReviewer)} 
          disabled={!selectedReviewer}
          style={{ marginLeft: '10px' }}
        >
          Assign
        </button>
      </div>
    </div>
  );
}

export default AdminDashboard;