import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService, outpassService, notificationService, hostelService } from '../services/localStorage';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [outpasses, setOutpasses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    reason: ''
  });

  useEffect(() => {
    const user = userService.getCurrentUser();
    if (!user) {
      navigate('/');
      return;
    }
    setCurrentUser(user);
    fetchOutpasses(user.id);
    fetchNotifications(user.id);
  }, [navigate]);

  const fetchOutpasses = (studentId) => {
    const studentOutpasses = outpassService.getStudentOutpasses(studentId);
    setOutpasses(studentOutpasses);
  };

  const fetchNotifications = (userId) => {
    const unreadNotifications = notificationService.getUnreadNotifications(userId);
    setNotifications(unreadNotifications);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (new Date(formData.date) < new Date()) {
      alert('Cannot apply for past dates');
      return;
    }
    
    outpassService.create(formData);
    alert('Outpass request submitted successfully!');
    setShowForm(false);
    setFormData({ date: '', time: '', reason: '' });
    fetchOutpasses(currentUser.id);
  };

  const markNotificationAsRead = (notificationId) => {
    notificationService.markAsRead(notificationId);
    fetchNotifications(currentUser.id);
  };
const StudentProfile = ({ user }) => {
  const [hostel, setHostel] = useState(null);

  useEffect(() => {
    if (user.hostelId) {
      const userHostel = hostelService.getHostelById(user.hostelId);
      setHostel(userHostel);
    }
  }, [user.hostelId]);

  return (
    <div className="student-profile">
      <h3>My Profile</h3>
      <div className="profile-info">
        <div className="profile-item">
          <label>Name</label>
          <span>{user.name}</span>
        </div>
        <div className="profile-item">
          <label>Roll Number</label>
          <span>{user.rollNumber}</span>
        </div>
        <div className="profile-item">
          <label>Department</label>
          <span>{user.department}</span>
        </div>
        <div className="profile-item">
          <label>Year</label>
          <span>{user.year}</span>
        </div>
        <div className="profile-item">
          <label>Email</label>
          <span>{user.email || 'Not provided'}</span>
        </div>
        <div className="profile-item">
          <label>Phone</label>
          <span>{user.phone || 'Not provided'}</span>
        </div>
        <div className="profile-item">
          <label>Hostel</label>
          <span>{hostel ? hostel.name : 'Not assigned'}</span>
        </div>
      </div>
    </div>
  );
};
  const handleLogout = () => {
    userService.logout();
    navigate('/');
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      default: return '#ffc107';
    }
  };

  if (!currentUser) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Student Dashboard</h1>
          <p>Welcome, {currentUser.name} (Roll: {currentUser.rollNumber})</p>
        </div>
        <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
      </div>
{currentUser && <StudentProfile user={currentUser} />}
      {notifications.length > 0 && (
        <div className="notification-section">
          <h3>Notifications</h3>
          {notifications.map(notif => (
            <div key={notif.id} className="notification-item">
              <span>{notif.message}</span>
              <button 
                className="btn btn-sm"
                onClick={() => markNotificationAsRead(notif.id)}
              >
                Mark as Read
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="action-section">
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Apply for Outpass'}
        </button>
      </div>

      {showForm && (
        <div className="form-section">
          <h3>New Outpass Request</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Date:</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
                min={new Date().toISOString().split('T')[0]}
                className="form-control"
              />
            </div>
            <div className="form-group">
              <label>Time:</label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                required
                className="form-control"
              />
            </div>
            <div className="form-group">
              <label>Reason:</label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({...formData, reason: e.target.value})}
                required
                className="form-control"
                rows="3"
                placeholder="Please provide a valid reason for the outpass"
              />
            </div>
            <button type="submit" className="btn btn-primary">Submit Request</button>
          </form>
        </div>
      )}

      <div className="table-section">
        <h2>My Outpasses</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Applied On</th>
            </tr>
          </thead>
          <tbody>
            {outpasses.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center">No outpass requests found</td>
              </tr>
            ) : (
              outpasses.map(outpass => (
                <tr key={outpass.id}>
                  <td>{outpass.date}</td>
                  <td>{outpass.time}</td>
                  <td>{outpass.reason}</td>
                  <td>
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: getStatusColor(outpass.status) }}
                    >
                      {outpass.status}
                    </span>
                  </td>
                  <td>{new Date(outpass.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentDashboard;
