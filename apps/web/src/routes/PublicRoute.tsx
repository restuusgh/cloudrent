import { Route, Routes, Navigate } from "react-router-dom"
import Beranda from "../pages/Beranda"
import Paket from "@/pages/Paket"

const PublicRoute = () => {
  return (
    <Routes>
        <Route index element={<Beranda/>} />
        <Route path="plans" element={<Paket />} />
        <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default PublicRoute
