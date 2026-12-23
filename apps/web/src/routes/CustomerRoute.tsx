import { Route, Routes, Navigate } from "react-router-dom";

import Dashboard from "@/pages/customers/Dashboard";

const CustomerRoute = () => {
  return (
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
};

export default CustomerRoute;
