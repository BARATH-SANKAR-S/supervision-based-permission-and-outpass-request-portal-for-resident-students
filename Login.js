import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userService } from '../services/localStorage';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'student'
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const user = userService.login(formData.username, formData.password, formData.role);
    
    if (user) {
      switch(user.role) {
        case 'student':
          navigate('/student-dashboard');
          break;
        case 'warden':
          navigate('/warden-dashboard');
          break;
        case 'admin':
          navigate('/admin-dashboard');
          break;
        default:
          navigate('/');
      }
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Hostel Outpass System</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Role:</label>
            <select 
              name="role" 
              value={formData.role} 
              onChange={handleChange}
              className="form-control"
            >
              <option value="student">Student</option>
              <option value="warden">Warden</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>{formData.role === 'student' ? 'Roll Number:' : 'User ID:'}</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className="form-control"
              placeholder={formData.role === 'student' ? 'Enter roll number' : 'Enter user ID'}
            />
          </div>
          
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="form-control"
              placeholder="Enter password"
            />
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <button type="submit" className="btn btn-primary">Login</button>
        </form>

        {formData.role === 'student' && (
          <div className="register-link">
            <p>New student? <Link to="/register">Register here</Link></p>
          </div>
        )}
        
        <div className="demo-credentials">
          <h4>Demo Credentials:</h4>
          <p><strong>Student:</strong> Roll: 2021001, Pass: student123</p>
          <p><strong>Warden:</strong> ID: warden001, Pass: warden123</p>
          <p><strong>Admin:</strong> ID: admin001, Pass: admin123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
