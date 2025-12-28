import React from 'react';
import { Routes, Route } from 'react-router-dom';
import EmployeeHome from './employee/EmployeeHome';
import EmployeeAttendance from './employee/EmployeeAttendance';
import EmployeeTasks from './employee/EmployeeTasks';
import EmployeeVault from './employee/EmployeeVault';

const EmployeeDashboard = () => {
  return (
    <Routes>
      <Route path="/" element={<EmployeeHome />} />
      <Route path="attendance" element={<EmployeeAttendance />} />
      <Route path="tasks" element={<EmployeeTasks />} />
      <Route path="vault" element={<EmployeeVault />} />
    </Routes>
  );
};

export default EmployeeDashboard;

