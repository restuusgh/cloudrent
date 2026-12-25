import { Route, Routes, Navigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import Beranda from "../pages/Beranda"
import Paket from "@/pages/Paket"

const PublicRoute = () => {
  const { user } = useAuth()

  // Admin tidak memakai halaman publik
  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />
  }

  return (
    <Routes>
        <Route index element={<Beranda/>} />
        <Route path="plans" element={<Paket />} />
        <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default PublicRoute