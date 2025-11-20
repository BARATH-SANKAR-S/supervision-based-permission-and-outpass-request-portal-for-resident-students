import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService, outpassService, hostelService } from '../services/localStorage';

const WardenDashboard = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentHistory, setStudentHistory] = useState([]);
  const [hostelInfo, setHostelInfo] = useState(null);

  useEffect(() => {
    const user = userService.getCurrentUser();
    if (!user) {
      navigate('/');
      return;
    }
    setCurrentUser(user);
    fetchPendingRequests(user.id);
    fetchHostelInfo(user.hostelId);
  }, [navigate]);

  const fetchPendingRequests = (wardenId) => {
    const requests = outpassService.getPendingOutpassesForWarden(wardenId);
    setPendingRequests(requests);
  };

  const fetchHostelInfo = (hostelId) => {
    if (hostelId) {
      const hostel = hostelService.getHostelById(hostelId);
      setHostelInfo(hostel);
    }
  };

  const handleApprove = (outpassId) => {
    const reason = window.prompt('Any remarks for approval?');
    outpassService.updateOutpassStatus(outpassId, 'approved', currentUser.id);
    alert('Outpass approved successfully!');
    fetchPendingRequests(currentUser.id);
  };

  const handleReject = (outpassId) => {
    const reason = window.prompt('Please provide reason for rejection:');
    if (!reason) {
      alert('Rejection reason is required');
      return;
    }
    outpassService.updateOutpassStatus(outpassId, 'rejected', currentUser.id);
    alert('Outpass rejected!');
    fetchPendingRequests(currentUser.id);
  };

  const viewStudentHistory = (studentId, studentName) => {
    const history = outpassService.getStudentHistory(studentId);
    setStudentHistory(history);
    setSelectedStudent(studentName);
  };

  const handleLogout = () => {
    userService.logout();
    navigate('/');
  };

  if (!currentUser) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Warden Dashboard</h1>
          <p>Welcome, {currentUser.name}</p>
          {hostelInfo && <p>Hostel: {hostelInfo.name}</p>}
        </div>
        <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
      </div>

      <div className="table-section">
        <h2>Pending Outpass Requests</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Roll No</th>
              <th>Department</th>
              <th>Year</th>
              <th>Date</th>
              <th>Time</th>
              <th>Reason</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingRequests.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center">No pending requests</td>
              </tr>
            ) : (
              pendingRequests.map(request => (
                <tr key={request.id}>
                  <td>{request.studentName}</td>
                  <td>{request.studentRollNumber}</td>
                  <td>{request.studentDepartment}</td>
                  <td>{request.studentYear}</td>
                  <td>{request.date}</td>
                  <td>{request.time}</td>
                  <td>{request.reason}</td>
                  <td className="action-buttons">
                    <button 
                      className="btn btn-success btn-sm"
                      onClick={() => handleApprove(request.id)}
                    >
                      Approve
                    </button>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleReject(request.id)}
                    >
                      Reject
                    </button>
                    <button 
                      className="btn btn-info btn-sm"
                      onClick={() => viewStudentHistory(request.studentId, request.studentName)}
                    >
                      History
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedStudent && (
        <div className="table-section">
          <h3>{selectedStudent}'s Outpass History</h3>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => setSelectedStudent(null)}
          >
            Close History
          </button>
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
              {studentHistory.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">No history found</td>
                </tr>
              ) : (
                studentHistory.map(history => (
                  <tr key={history.id}>
                    <td>{history.date}</td>
                    <td>{history.time}</td>
                    <td>{history.reason}</td>
                    <td>
                      <span className={`status-badge status-${history.status}`}>
                        {history.status}
                      </span>
                    </td>
                    <td>{new Date(history.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default WardenDashboard;
