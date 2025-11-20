import React from 'react';
import { Navigate } from 'react-router-dom';
import { userService } from '../services/localStorage';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const currentUser = userService.getCurrentUser();
  
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

export default ProtectedRoute;
