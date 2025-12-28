import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminHome from './admin/AdminHome';
import AdminCompanies from './admin/AdminCompanies';
import AdminTasks from './admin/AdminTasks';
import AdminAttendance from './admin/AdminAttendance';
import AdminWorkProgress from './admin/AdminWorkProgress';
import AdminVault from './admin/AdminVault';

const AdminDashboard = () => {
  return (
    <Routes>
      <Route path="/" element={<AdminHome />} />
      <Route path="companies" element={<AdminCompanies />} />
      <Route path="companies/:id" element={<AdminCompanies />} />
      <Route path="tasks" element={<AdminTasks />} />
      <Route path="attendance" element={<AdminAttendance />} />
      <Route path="work-progress" element={<AdminWorkProgress />} />
      <Route path="vault" element={<AdminVault />} />
    </Routes>
  );
};

export default AdminDashboard;

