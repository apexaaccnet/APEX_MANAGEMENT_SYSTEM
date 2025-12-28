import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ManagerHome from './manager/ManagerHome';
import ManagerCompanies from './manager/ManagerCompanies';
import ManagerPayments from './manager/ManagerPayments';
import ManagerWorkProgress from './manager/ManagerWorkProgress';
import ManagerUsers from './manager/ManagerUsers';
import ManagerVault from './manager/ManagerVault';

const ManagerDashboard = () => {
  return (
    <Routes>
      <Route path="/" element={<ManagerHome />} />
      <Route path="companies" element={<ManagerCompanies />} />
      <Route path="companies/:id" element={<ManagerCompanies />} />
      <Route path="payments" element={<ManagerPayments />} />
      <Route path="work-progress" element={<ManagerWorkProgress />} />
      <Route path="users" element={<ManagerUsers />} />
      <Route path="vault" element={<ManagerVault />} />
    </Routes>
  );
};

export default ManagerDashboard;

