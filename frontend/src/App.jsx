import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { EmployeesView, ReviewsView } from './AdminComponents';
import './index.css'; 

const API = 'http://localhost:3000/api';

function App() {
  const [view, setView] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    axios.get(`${API}/employees`).then(res => setUsers(res.data));
  }, [view]);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setView(user.role === 'admin' ? 'admin' : 'employee');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Employee Reviews</h1>
        {currentUser && (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span>{currentUser.name} <span className="text-muted">({currentUser.role})</span></span>
            <button className="btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        )}
      </header>

      {view === 'login' && (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h2>Select User to Login</h2>
          <p className="text-muted">Click on a user card below to simulate login</p>
          <div className="login-grid">
            {users.map(u => (
              <button key={u.id} onClick={() => handleLogin(u)} className="login-card">
                <strong>{u.name}</strong>
                <span className="text-muted" style={{fontSize: '12px'}}>{u.role}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'admin' && currentUser && <AdminDashboard user={currentUser} />}
      {view === 'employee' && currentUser && <EmployeeDashboard user={currentUser} />}
    </div>
  );
}

function AdminDashboard({ user }) {
  const [tab, setTab] = useState('employees');

  return (
    <div>
      <div className="tabs">
        <button className={`tab-btn ${tab === 'employees' ? 'active' : ''}`} onClick={() => setTab('employees')}>Employees</button>
        <button className={`tab-btn ${tab === 'reviews' ? 'active' : ''}`} onClick={() => setTab('reviews')}>Reviews</button>
        <button className={`tab-btn ${tab === 'todo' ? 'active' : ''}`} onClick={() => setTab('todo')}>My To-Do</button>
      </div>

      {tab === 'employees' && <EmployeesView />}
      {tab === 'reviews' && <ReviewsView />}
      {tab === 'todo' && <EmployeeDashboard user={user} />}
    </div>
  );
}

function EmployeeDashboard({ user }) {
  const [tasks, setTasks] = useState([]);
  const [feedbackInput, setFeedbackInput] = useState({});

  useEffect(() => { if(user) fetchTasks(); }, [user]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API}/my-requests/${user.id}`);
      setTasks(res.data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (taskId) => {
    if(!feedbackInput[taskId]) return alert("Please write something.");
    await axios.post(`${API}/feedbacks/${taskId}/submit`, { feedbackText: feedbackInput[taskId] });
    alert("Feedback submitted!");
    fetchTasks();
  };

  return (
    <div>
      <h3>Pending Feedback Requests</h3>
      {tasks.length === 0 && <p className="text-muted">No pending requests.</p>}
      
      <div style={{ display: 'grid', gap: '15px' }}>
        {tasks.map(task => (
          <div key={task.id} className="card">
            <h4>Review for: {task.revieweeName}</h4>
            <p className="text-muted" style={{ marginBottom: '15px' }}>Cycle: {task.reviewTitle}</p>
            <textarea 
              rows="3" 
              placeholder="Write your feedback here..."
              onChange={(e) => setFeedbackInput({...feedbackInput, [task.id]: e.target.value})}
            />
            <div style={{ marginTop: '10px' }}>
              <button onClick={() => handleSubmit(task.id)}>Submit Feedback</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;