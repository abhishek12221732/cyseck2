import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:3000/api';

export function EmployeesView() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', role: 'employee' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => { fetchEmps(); }, []);

  const fetchEmps = async () => {
    const res = await axios.get(`${API}/employees`);
    setEmployees(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    editingId ? await axios.put(`${API}/employees/${editingId}`, form) : await axios.post(`${API}/employees`, form);
    setForm({ name: '', email: '', role: 'employee' });
    setEditingId(null);
    fetchEmps();
  };

  const handleEdit = (emp) => {
    setForm({ name: emp.name, email: emp.email, role: emp.role });
    setEditingId(emp.id);
  };

  const handleDelete = async (id) => {
    if(window.confirm("Delete employee?")) {
      await axios.delete(`${API}/employees/${id}`);
      fetchEmps();
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="form-group">
        <input placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        <input placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
        <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
          <option value="employee">Employee</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit">{editingId ? 'Update' : 'Add Employee'}</button>
        {editingId && <button type="button" className="btn-secondary" onClick={() => {setEditingId(null); setForm({ name: '', email: '', role: 'employee' })}}>Cancel</button>}
      </form>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
          <tbody>
            {employees.map(e => (
              <tr key={e.id}>
                <td>{e.name}</td><td>{e.email}</td><td><span style={{ padding: '2px 8px', background: '#e0e7ff', borderRadius: '10px', fontSize: '12px' }}>{e.role}</span></td>
                <td>
                  <button className="btn-sm btn-secondary" onClick={() => handleEdit(e)} style={{ marginRight: 5 }}>Edit</button>
                  <button className="btn-sm btn-danger" onClick={() => handleDelete(e.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReviewsView() {
  const [reviews, setReviews] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ revieweeId: '', title: '', description: '' });
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  const [assignReviewerId, setAssignReviewerId] = useState('');
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => { fetchReviews(); fetchEmployees(); }, []);
  const fetchReviews = async () => { const res = await axios.get(`${API}/reviews`); setReviews(res.data); };
  const fetchEmployees = async () => { const res = await axios.get(`${API}/employees`); setEmployees(res.data); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    editingReviewId ? await axios.put(`${API}/reviews/${editingReviewId}`, form) : await axios.post(`${API}/reviews`, form);
    setForm({ revieweeId: '', title: '', description: '' });
    setEditingReviewId(null);
    fetchReviews();
  };

  const handleEdit = (r) => {
    setEditingReviewId(r.id);
    setForm({ revieweeId: r.revieweeId, title: r.title, description: r.description });
  };

  const openAssignModal = async (r) => {
    setSelectedReview(r);
    const res = await axios.get(`${API}/reviews/${r.id}/feedbacks`);
    setFeedbacks(res.data);
  };

  const handleAssign = async () => {
    if(!assignReviewerId) return;
    try {
      await axios.post(`${API}/reviews/${selectedReview.id}/assign`, { reviewerId: assignReviewerId });
      const res = await axios.get(`${API}/reviews/${selectedReview.id}/feedbacks`);
      setFeedbacks(res.data);
    } catch(err) { alert(err.response.data.error); }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="form-group" style={{ background: editingReviewId ? '#fff7ed' : undefined }}>
        <select value={form.revieweeId} onChange={e => setForm({...form, revieweeId: e.target.value})} disabled={!!editingReviewId} required>
          <option value="">Select Reviewee</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <input placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
        <input placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
        <button type="submit">{editingReviewId ? 'Save' : 'Create Cycle'}</button>
        {editingReviewId && <button type="button" className="btn-secondary" onClick={() => {setEditingReviewId(null); setForm({revieweeId:'', title:'', description:''})}}>Cancel</button>}
      </form>

      {reviews.map(r => (
        <div key={r.id} className="card" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <h3>{r.title}</h3>
            <p className="text-muted">Reviewee: <strong>{r.revieweeName}</strong> &mdash; {r.description}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <button className="btn-secondary btn-sm" onClick={() => handleEdit(r)}>Edit</button>
            <button className="btn-sm" onClick={() => openAssignModal(r)}>Assignments</button>
          </div>
        </div>
      ))}

      {selectedReview && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Assign Reviewers: {selectedReview.title}</h3>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <select onChange={e => setAssignReviewerId(e.target.value)} value={assignReviewerId}>
                <option value="">Select Employee</option>
                {employees.filter(e => e.id !== selectedReview.revieweeId).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <button onClick={handleAssign}>Add</button>
            </div>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px' }}>
              {feedbacks.map(f => (
                <li key={f.id} style={{ marginBottom: '5px' }}>
                  {f.reviewerName} - <span style={{ color: f.status==='submitted'?'green':'orange', fontWeight:'bold', fontSize:'0.85em' }}>{f.status.toUpperCase()}</span>
                </li>
              ))}
            </ul>
            <button className="btn-secondary" style={{ width: '100%' }} onClick={() => setSelectedReview(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}