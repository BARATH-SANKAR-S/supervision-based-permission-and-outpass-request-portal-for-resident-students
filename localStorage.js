// Initialize default data
const initializeData = () => {
  if (!localStorage.getItem('users')) {
    const defaultUsers = [
      {
        id: '1',
        rollNumber: '2021001',
        password: 'student123',
        name: 'John Doe',
        role: 'student',
        department: 'Computer Science',
        year: 3,
        hostelId: 'hostel1',
        email: 'john@example.com',
        phone: '1234567890'
      },
      {
        id: '2',
        rollNumber: '2021002',
        password: 'student123',
        name: 'Jane Smith',
        role: 'student',
        department: 'Electronics',
        year: 2,
        hostelId: 'hostel1',
        email: 'jane@example.com',
        phone: '0987654321'
      },
      {
        id: '3',
        userId: 'warden001',
        password: 'warden123',
        name: 'Dr. Robert Johnson',
        role: 'warden',
        hostelId: 'hostel1',
        email: 'robert@example.com',
        phone: '1122334455'
      },
      {
        id: '4',
        userId: 'admin001',
        password: 'admin123',
        name: 'Admin User',
        role: 'admin',
        email: 'admin@example.com'
      }
    ];
    localStorage.setItem('users', JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem('hostels')) {
    const defaultHostels = [
      {
        id: 'hostel1',
        name: 'Boys Hostel A',
        wardenId: '3',
        capacity: 200,
        occupancy: 150,
        type: 'Boys'
      },
      {
        id: 'hostel2',
        name: 'Girls Hostel A',
        wardenId: null,
        capacity: 200,
        occupancy: 0,
        type: 'Girls'
      }
    ];
    localStorage.setItem('hostels', JSON.stringify(defaultHostels));
  }

  if (!localStorage.getItem('outpasses')) {
    localStorage.setItem('outpasses', JSON.stringify([]));
  }

  if (!localStorage.getItem('notifications')) {
    localStorage.setItem('notifications', JSON.stringify([]));
  }
};

// User management
export const userService = {
  login: (username, password, role) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    let user;
    
    if (role === 'student') {
      user = users.find(u => u.rollNumber === username && u.password === password && u.role === 'student');
    } else {
      user = users.find(u => u.userId === username && u.password === password && u.role === role);
    }
    
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
      return userWithoutPassword;
    }
    return null;
  },

  register: (userData) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if roll number already exists
    if (userData.role === 'student' && users.find(u => u.rollNumber === userData.rollNumber)) {
      throw new Error('Roll number already exists');
    }
    
    // Check if user ID already exists for warden
    if (userData.role === 'warden' && users.find(u => u.userId === userData.userId)) {
      throw new Error('User ID already exists');
    }
    
    const newUser = {
      ...userData,
      id: Date.now().toString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Update hostel occupancy for students
    if (userData.role === 'student' && userData.hostelId) {
      hostelService.updateOccupancy(userData.hostelId, 1);
    }
    
    return newUser;
  },

  logout: () => {
    localStorage.removeItem('currentUser');
  },

  getCurrentUser: () => {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
  },

  getAllUsers: () => {
    return JSON.parse(localStorage.getItem('users') || '[]').map(u => {
      const { password, ...userWithoutPassword } = u;
      return userWithoutPassword;
    });
  },

  getStudentsByHostel: (hostelId) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.filter(u => u.role === 'student' && u.hostelId === hostelId);
  },

  getWardens: () => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.filter(u => u.role === 'warden');
  },

  updateUser: (userId, updates) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const index = users.findIndex(u => u.id === userId);
    
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      localStorage.setItem('users', JSON.stringify(users));
      return users[index];
    }
    return null;
  }
};

// Outpass management
export const outpassService = {
  create: (outpassData) => {
    const outpasses = JSON.parse(localStorage.getItem('outpasses') || '[]');
    const currentUser = userService.getCurrentUser();
    
    const newOutpass = {
      id: Date.now().toString(),
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentRollNumber: currentUser.rollNumber,
      studentDepartment: currentUser.department,
      studentYear: currentUser.year,
      studentHostelId: currentUser.hostelId,
      ...outpassData,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    outpasses.push(newOutpass);
    localStorage.setItem('outpasses', JSON.stringify(outpasses));
    return newOutpass;
  },

  getStudentOutpasses: (studentId) => {
    const outpasses = JSON.parse(localStorage.getItem('outpasses') || '[]');
    return outpasses.filter(o => o.studentId === studentId);
  },

  getPendingOutpassesForWarden: (wardenId) => {
    const outpasses = JSON.parse(localStorage.getItem('outpasses') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const warden = users.find(u => u.id === wardenId);
    
    if (!warden || !warden.hostelId) return [];
    
    return outpasses.filter(o => 
      o.studentHostelId === warden.hostelId && 
      o.status === 'pending'
    );
  },

  updateOutpassStatus: (outpassId, status, wardenId) => {
    const outpasses = JSON.parse(localStorage.getItem('outpasses') || '[]');
    const outpassIndex = outpasses.findIndex(o => o.id === outpassId);
    
    if (outpassIndex !== -1) {
      outpasses[outpassIndex].status = status;
      outpasses[outpassIndex].wardenId = wardenId;
      outpasses[outpassIndex].processedAt = new Date().toISOString();
      localStorage.setItem('outpasses', JSON.stringify(outpasses));
      
      // Create notification
      notificationService.create(
        outpasses[outpassIndex].studentId,
        `Your outpass request for ${outpasses[outpassIndex].date} has been ${status}`
      );
      
      return outpasses[outpassIndex];
    }
    return null;
  },

  getAllOutpasses: () => {
    return JSON.parse(localStorage.getItem('outpasses') || '[]');
  },

  getStudentHistory: (studentId) => {
    const outpasses = JSON.parse(localStorage.getItem('outpasses') || '[]');
    return outpasses.filter(o => o.studentId === studentId);
  }
};

// Notification management
export const notificationService = {
  create: (userId, message) => {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    const newNotification = {
      id: Date.now().toString(),
      userId,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    notifications.push(newNotification);
    localStorage.setItem('notifications', JSON.stringify(notifications));
  },

  getUnreadNotifications: (userId) => {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    return notifications.filter(n => n.userId === userId && !n.read);
  },

  markAsRead: (notificationId) => {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      notifications[index].read = true;
      localStorage.setItem('notifications', JSON.stringify(notifications));
    }
  }
};

// Hostel management
export const hostelService = {
  getAllHostels: () => {
    return JSON.parse(localStorage.getItem('hostels') || '[]');
  },

  getHostelById: (hostelId) => {
    const hostels = JSON.parse(localStorage.getItem('hostels') || '[]');
    return hostels.find(h => h.id === hostelId);
  },

  createHostel: (hostelData) => {
    const hostels = JSON.parse(localStorage.getItem('hostels') || '[]');
    
    const newHostel = {
      ...hostelData,
      id: Date.now().toString(),
      occupancy: 0
    };
    
    hostels.push(newHostel);
    localStorage.setItem('hostels', JSON.stringify(hostels));
    return newHostel;
  },

  updateHostel: (hostelId, updates) => {
    const hostels = JSON.parse(localStorage.getItem('hostels') || '[]');
    const index = hostels.findIndex(h => h.id === hostelId);
    
    if (index !== -1) {
      hostels[index] = { ...hostels[index], ...updates };
      localStorage.setItem('hostels', JSON.stringify(hostels));
      return hostels[index];
    }
    return null;
  },

  assignWarden: (hostelId, wardenId) => {
    const hostels = JSON.parse(localStorage.getItem('hostels') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Remove warden from previous hostel if any
    hostels.forEach(h => {
      if (h.wardenId === wardenId) {
        h.wardenId = null;
      }
    });
    
    // Assign warden to new hostel
    const hostelIndex = hostels.findIndex(h => h.id === hostelId);
    if (hostelIndex !== -1) {
      hostels[hostelIndex].wardenId = wardenId;
      localStorage.setItem('hostels', JSON.stringify(hostels));
      
      // Update warden's hostelId
      userService.updateUser(wardenId, { hostelId });
      
      return hostels[hostelIndex];
    }
    return null;
  },

  updateOccupancy: (hostelId, change) => {
    const hostels = JSON.parse(localStorage.getItem('hostels') || '[]');
    const index = hostels.findIndex(h => h.id === hostelId);
    
    if (index !== -1) {
      hostels[index].occupancy += change;
      localStorage.setItem('hostels', JSON.stringify(hostels));
    }
  },

  getAvailableHostels: () => {
    const hostels = JSON.parse(localStorage.getItem('hostels') || '[]');
    return hostels.filter(h => h.occupancy < h.capacity);
  }
};

// Admin statistics
export const adminService = {
  getStats: () => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const hostels = JSON.parse(localStorage.getItem('hostels') || '[]');
    const outpasses = JSON.parse(localStorage.getItem('outpasses') || '[]');
    
    return {
      totalStudents: users.filter(u => u.role === 'student').length,
      totalWardens: users.filter(u => u.role === 'warden').length,
      totalHostels: hostels.length,
      totalOutpasses: outpasses.length,
      pendingOutpasses: outpasses.filter(o => o.status === 'pending').length,
      approvedOutpasses: outpasses.filter(o => o.status === 'approved').length,
      rejectedOutpasses: outpasses.filter(o => o.status === 'rejected').length,
      totalCapacity: hostels.reduce((sum, h) => sum + h.capacity, 0),
      totalOccupancy: hostels.reduce((sum, h) => sum + h.occupancy, 0)
    };
  }
};

// Initialize data on first load
initializeData();
