import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userService, hostelService } from '../services/localStorage';

const StudentRegistration = () => {
  const navigate = useNavigate();
  const [hostels, setHostels] = useState([]);
  const [formData, setFormData] = useState({
    rollNumber: '',
    password: '',
    confirmPassword: '',
    name: '',
    email: '',
    phone: '',
    department: '',
    year: '',
    hostelId: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const availableHostels = hostelService.getAvailableHostels();
    setHostels(availableHostels);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setErrors({
      ...errors,
      [e.target.name]: ''
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.rollNumber) newErrors.rollNumber = 'Roll number is required';
    if (formData.rollNumber && !/^\d{7}$/.test(formData.rollNumber)) {
      newErrors.rollNumber = 'Roll number must be 7 digits';
    }
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
    }
    if (!formData.department) newErrors.department = 'Department is required';
    if (!formData.year) newErrors.year = 'Year is required';
    if (!formData.hostelId) newErrors.hostelId = 'Please select a hostel';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const { confirmPassword, ...userData } = formData;
      userService.register({
        ...userData,
        role: 'student',
        year: parseInt(userData.year)
      });

      alert('Registration successful! Please login with your credentials.');
      navigate('/');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="registration-container">
      <div className="registration-box">
        <h2>Student Registration</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Roll Number:</label>
              <input
                type="text"
                name="rollNumber"
                value={formData.rollNumber}
                onChange={handleChange}
                className={`form-control ${errors.rollNumber ? 'error' : ''}`}
                placeholder="e.g., 2021001"
              />
              {errors.rollNumber && <span className="error-text">{errors.rollNumber}</span>}
            </div>

            <div className="form-group">
              <label>Full Name:</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`form-control ${errors.name ? 'error' : ''}`}
                placeholder="Enter your full name"
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label>Email:</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`form-control ${errors.email ? 'error' : ''}`}
                placeholder="Enter your email"
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label>Phone Number:</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`form-control ${errors.phone ? 'error' : ''}`}
                placeholder="10-digit phone number"
              />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label>Department:</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={`form-control ${errors.department ? 'error' : ''}`}
              >
                <option value="">Select Department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
                <option value="Electrical">Electrical</option>
              </select>
              {errors.department && <span className="error-text">{errors.department}</span>}
            </div>

            <div className="form-group">
              <label>Year:</label>
              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                className={`form-control ${errors.year ? 'error' : ''}`}
              >
                <option value="">Select Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
              {errors.year && <span className="error-text">{errors.year}</span>}
            </div>

            <div className="form-group">
              <label>Select Hostel:</label>
              <select
                name="hostelId"
                value={formData.hostelId}
                onChange={handleChange}
                className={`form-control ${errors.hostelId ? 'error' : ''}`}
              >
                <option value="">Select Hostel</option>
                {hostels.map(hostel => (
                  <option key={hostel.id} value={hostel.id}>
                    {hostel.name} ({hostel.occupancy}/{hostel.capacity} occupied)
                  </option>
                ))}
              </select>
              {errors.hostelId && <span className="error-text">{errors.hostelId}</span>}
            </div>

            <div className="form-group">
              <label>Password:</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`form-control ${errors.password ? 'error' : ''}`}
                placeholder="Minimum 6 characters"
              />
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label>Confirm Password:</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`form-control ${errors.confirmPassword ? 'error' : ''}`}
                placeholder="Re-enter password"
              />
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Register</button>
            <Link to="/" className="btn btn-secondary">Back to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentRegistration;
