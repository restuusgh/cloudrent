import { Route, Routes, Navigate } from "react-router-dom"
import Layout from "../components/layouts/Layout"
import PublicRoute from "./PublicRoute"

const AppRoute = () => {
  return (
    <Routes>
        <Route path="/*" element={<Layout/>}>
            <Route path="*" element={<PublicRoute/>}/>
        </Route>
    </Routes>
  )
}

export default AppRoute
