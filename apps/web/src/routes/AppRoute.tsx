import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ForgetPassword from "@/pages/auth/ForgetPassword";
import PasswordReset from "@/pages/auth/PasswordReset";
import VerifyOtp from "@/pages/auth/VerifyOtp";

import AdminLayout from "@/components/layouts/AdminLayout";
import AdminRoute from "./AdminRoute";

import CustomerLayout from "@/components/layouts/CustomerLayout";
import CustomerRoute from "./CustomerRoute";

import Layout from "../components/layouts/Layout";
import PublicRoute from "./PublicRoute";

const AppRoute = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forget-password" element={<ForgetPassword />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/password-reset" element={<PasswordReset />} />

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin/*" element={<AdminLayout />}>
          <Route path="*" element={<AdminRoute />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
        <Route path="/customer/*" element={<CustomerLayout />}>
          <Route path="*" element={<CustomerRoute />} />
        </Route>
      </Route>

      <Route path="/*" element={<Layout />}>
        <Route path="*" element={<PublicRoute />} />
      </Route>
    </Routes>
  );
};

export default AppRoute;
