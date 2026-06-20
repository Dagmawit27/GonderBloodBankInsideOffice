import './App.css'
import Layout from './Layout/Layout'
import Login from './page/Login'
import Dashboard from './page/Dashboard'
import ProtectedPage from './controller/ProtectedPage'
import { HashRouter, Routes, Route } from 'react-router-dom'
import UserPage from './page/Donors'
import UserManagement from './page/UserManagement'
import ReceptionDashboard from './page/reception/ReceptionDashboard'
import Appointments from './page/reception/Appointments'
import DonorCheckIn from './page/reception/DonorCheckIn'
import WalkInDonation from './page/reception/WalkInDonation'
import HospitalManagement from './page/hospital/HospitalManagement'
import RequestHistory from './page/hospital/RequestHistory'
import Request from './page/hospital/Request'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        {/* Admin */}
        <Route path="/admin" element={
            <ProtectedPage allowedRoles={['admin']}>
              <Layout />
            </ProtectedPage>
        }>
          <Route path="dashboard"       element={<Dashboard />} />
          <Route path="users"           element={<UserPage />} />
          <Route path="user-management" element={<UserManagement />} />
          <Route path="hospitals"       element={<HospitalManagement />} />
          <Route path="requests"        element={<RequestHistory />} />
          <Route path = "requests"      element = {<Request />} />
        </Route>

        {/* Reception */}
        <Route path="/reception" element={
            <ProtectedPage allowedRoles={['reception']}>
              <Layout />
            </ProtectedPage>
        }>
          <Route path="dashboard"    element={<ReceptionDashboard />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="checkin"      element={<DonorCheckIn />} />
          <Route path="walkin"       element={<WalkInDonation />} />
        </Route>

      </Routes>
    </HashRouter>
  );
}

export default App
