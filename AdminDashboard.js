import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService, outpassService, hostelService, adminService } from '../services/localStorage';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [stats, setStats] = useState({});
  const [activeTab, setActiveTab] = useState('stats');
  const [hostels, setHostels] = useState([]);
  const [users, setUsers] = useState([]);
  const [outpasses, setOutpasses] = useState([]);
  const [wardens, setWardens] = useState([]);
  
  // Forms state
  const [showHostelForm, setShowHostelForm] = useState(false);
  const [showWardenForm, setShowWardenForm] = useState(false);
  const [hostelFormData, setHostelFormData] = useState({
    name: '',
    type: '',
    capacity: ''
  });
  const [wardenFormData, setWardenFormData] = useState({
    userId: '',
    password: '',
    name: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    const user = userService.getCurrentUser();
    if (!user) {
      navigate('/');
      return;
    }
    setCurrentUser(user);
    fetchData();
  }, [navigate]);

  const fetchData = () => {
    // Fetch stats
    const statistics = adminService.getStats();
    setStats(statistics);

    // Fetch hostels
    const allHostels = hostelService.getAllHostels();
    setHostels(allHostels);

    // Fetch users
    const allUsers = userService.getAllUsers();
    setUsers(allUsers);
    
    // Fetch wardens
    const allWardens = userService.getWardens();
    setWardens(allWardens);

    // Fetch outpasses
    const allOutpasses = outpassService.getAllOutpasses();
    setOutpasses(allOutpasses);
  };

  const handleLogout = () => {
    userService.logout();
    navigate('/');
  };

  const handleCreateHostel = (e) => {
    e.preventDefault();
    
    try {
      hostelService.createHostel({
        ...hostelFormData,
        capacity: parseInt(hostelFormData.capacity)
      });
      
      alert('Hostel created successfully!');
      setShowHostelForm(false);
      setHostelFormData({ name: '', type: '', capacity: '' });
      fetchData();
    } catch (error) {
      alert('Error creating hostel: ' + error.message);
    }
  };

  const handleCreateWarden = (e) => {
    e.preventDefault();
    
    try {
      userService.register({
        ...wardenFormData,
        role: 'warden'
      });
      
      alert('Warden created successfully!');
      setShowWardenForm(false);
      setWardenFormData({ userId: '', password: '', name: '', email: '', phone: '' });
      fetchData();
    } catch (error) {
      alert('Error creating warden: ' + error.message);
    }
  };

  const handleAssignWarden = (hostelId) => {
    const selectedWardenId = window.prompt('Enter Warden ID to assign:');
    if (!selectedWardenId) return;
    
    const warden = wardens.find(w => w.userId === selectedWardenId);
    if (!warden) {
      alert('Warden not found!');
      return;
    }
    
    try {
      hostelService.assignWarden(hostelId, warden.id);
      alert('Warden assigned successfully!');
      fetchData();
    } catch (error) {
      alert('Error assigning warden: ' + error.message);
    }
  };

  const renderStats = () => (
    <div className="stats-container">
      <h2>System Overview</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.totalHostels || 0}</h3>
          <p>Total Hostels</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalStudents || 0}</h3>
          <p>Total Students</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalWardens || 0}</h3>
          <p>Total Wardens</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalOutpasses || 0}</h3>
          <p>Total Outpasses</p>
        </div>
        <div className="stat-card pending">
          <h3>{stats.pendingOutpasses || 0}</h3>
          <p>Pending Outpasses</p>
        </div>
        <div className="stat-card approved">
          <h3>{stats.approvedOutpasses || 0}</h3>
          <p>Approved Outpasses</p>
        </div>
        <div className="stat-card rejected">
          <h3>{stats.rejectedOutpasses || 0}</h3>
          <p>Rejected Outpasses</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalOccupancy || 0}/{stats.totalCapacity || 0}</h3>
          <p>Total Occupancy</p>
        </div>
      </div>
    </div>
  );

  const renderHostels = () => (
    <div className="table-section">
      <div className="section-header">
        <h2>Hostel Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowHostelForm(!showHostelForm)}
        >
          {showHostelForm ? 'Cancel' : 'Add New Hostel'}
        </button>
      </div>

      {showHostelForm && (
        <form onSubmit={handleCreateHostel} className="admin-form">
          <h3>Create New Hostel</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Hostel Name:</label>
              <input
                type="text"
                value={hostelFormData.name}
                onChange={(e) => setHostelFormData({...hostelFormData, name: e.target.value})}
                required
                className="form-control"
              />
            </div>
            <div className="form-group">
              <label>Type:</label>
              <select
                value={hostelFormData.type}
                onChange={(e) => setHostelFormData({...hostelFormData, type: e.target.value})}
                required
                className="form-control"
              >
                <option value="">Select Type</option>
                <option value="Boys">Boys</option>
                <option value="Girls">Girls</option>
              </select>
            </div>
            <div className="form-group">
              <label>Capacity:</label>
              <input
                type="number"
                value={hostelFormData.capacity}
                onChange={(e) => setHostelFormData({...hostelFormData, capacity: e.target.value})}
                required
                min="1"
                className="form-control"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-success">Create Hostel</button>
        </form>
      )}

      <table className="data-table">
        <thead>
          <tr>
            <th>Hostel Name</th>
            <th>Type</th>
            <th>Warden</th>
            <th>Capacity</th>
            <th>Occupancy</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {hostels.map(hostel => {
            const warden = users.find(u => u.id === hostel.wardenId);
            return (
              <tr key={hostel.id}>
                <td>{hostel.name}</td>
                <td>{hostel.type}</td>
                <td>{warden ? warden.name : 'Not Assigned'}</td>
                <td>{hostel.capacity}</td>
                <td>{hostel.occupancy || 0}</td>
                <td>
                  <button 
                    className="btn btn-info btn-sm"
                    onClick={() => handleAssignWarden(hostel.id)}
                  >
                    Assign Warden
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderWardens = () => (
    <div className="table-section">
      <div className="section-header">
        <h2>Warden Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowWardenForm(!showWardenForm)}
        >
          {showWardenForm ? 'Cancel' : 'Add New Warden'}
        </button>
      </div>

      {showWardenForm && (
        <form onSubmit={handleCreateWarden} className="admin-form">
          <h3>Create New Warden</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>User ID:</label>
              <input
                type="text"
                value={wardenFormData.userId}
                onChange={(e) => setWardenFormData({...wardenFormData, userId: e.target.value})}
                required
                className="form-control"
              />
            </div>
            <div className="form-group">
              <label>Name:</label>
              <input
                type="text"
                value={wardenFormData.name}
                onChange={(e) => setWardenFormData({...wardenFormData, name: e.target.value})}
                required
                className="form-control"
              />
            </div>
            <div className="form-group">
              <label>Email:</label>
              <input
                type="email"
                value={wardenFormData.email}
                onChange={(e) => setWardenFormData({...wardenFormData, email: e.target.value})}
                required
                className="form-control"
              />
            </div>
            <div className="form-group">
              <label>Phone:</label>
              <input
                type="tel"
                value={wardenFormData.phone}
                onChange={(e) => setWardenFormData({...wardenFormData, phone: e.target.value})}
                required
                className="form-control"
              />
            </div>
            <div className="form-group">
              <label>Password:</label>
              <input
                type="password"
                value={wardenFormData.password}
                onChange={(e) => setWardenFormData({...wardenFormData, password: e.target.value})}
                required
                className="form-control"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-success">Create Warden</button>
        </form>
      )}

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>User ID</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Assigned Hostel</th>
          </tr>
        </thead>
        <tbody>
          {wardens.map(warden => {
            const hostel = hostels.find(h => h.wardenId === warden.id);
            return (
              <tr key={warden.id}>
                <td>{warden.name}</td>
                <td>{warden.userId}</td>
                <td>{warden.email}</td>
                <td>{warden.phone}</td>
                <td>{hostel ? hostel.name : 'Not Assigned'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderUsers = () => (
    <div className="table-section">
      <h2>User Management</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>ID</th>
            <th>Department</th>
            <th>Hostel</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => {
                        const hostel = hostels.find(h => h.id === user.hostelId);
            return (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.role}</td>
                <td>{user.rollNumber || user.userId || '-'}</td>
                <td>{user.department || '-'}</td>
                <td>{hostel ? hostel.name : '-'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderOutpasses = () => (
    <div className="table-section">
      <h2>Outpass Management</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Date</th>
            <th>Time</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Processed By</th>
          </tr>
        </thead>
        <tbody>
          {outpasses.map(outpass => {
            const warden = outpass.wardenId ? users.find(u => u.id === outpass.wardenId) : null;
            return (
              <tr key={outpass.id}>
                <td>{outpass.studentName} ({outpass.studentRollNumber})</td>
                <td>{outpass.date}</td>
                <td>{outpass.time}</td>
                <td>{outpass.reason}</td>
                <td>
                  <span className={`status-badge status-${outpass.status}`}>
                    {outpass.status}
                  </span>
                </td>
                <td>{warden ? warden.name : '-'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  if (!currentUser) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {currentUser.name}</p>
        </div>
        <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
      </div>

      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Statistics
        </button>
        <button 
          className={`tab-btn ${activeTab === 'hostels' ? 'active' : ''}`}
          onClick={() => setActiveTab('hostels')}
        >
          Hostels
        </button>
        <button 
          className={`tab-btn ${activeTab === 'wardens' ? 'active' : ''}`}
          onClick={() => setActiveTab('wardens')}
        >
          Wardens
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button 
          className={`tab-btn ${activeTab === 'outpasses' ? 'active' : ''}`}
          onClick={() => setActiveTab('outpasses')}
        >
          Outpasses
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'stats' && renderStats()}
        {activeTab === 'hostels' && renderHostels()}
        {activeTab === 'wardens' && renderWardens()}
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'outpasses' && renderOutpasses()}
      </div>
    </div>
  );
};

export default AdminDashboard;
