import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

// Layout Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EmergencyBanner from './components/EmergencyBanner';
import AssistantWidget from './components/AssistantWidget';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Doctors from './pages/Doctors';
import ReportAnalyzer from './pages/ReportAnalyzer';
import AnatomyExplorer from './pages/AnatomyExplorer';
import Facilities from './pages/Facilities';
import Schemes from './pages/Schemes';
import UploadReport from './pages/UploadReport';
import ReportAnalysis from './pages/ReportAnalysis';
import DiseaseInfo from './pages/DiseaseInfo';
import MyReports from './pages/MyReports';
import ProfileSettings from './pages/ProfileSettings';
import BloodFinder from './pages/BloodFinder';

// Protected Route Guards
const ProtectedRoute = ({ children, adminOnly = false, doctorOnly = false }) => {
  const { isAuthenticated, isAdmin, isDoctor, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading your health profile...</p>
        </div>
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  if (doctorOnly && !isDoctor) return <Navigate to="/" replace />;
  return children;
};

function AppRoutes() {
  const { isAuthenticated, isAdmin, isDoctor } = useAuth();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <EmergencyBanner />
      {!isAuthPage && <Navbar />}

      <main className="flex-1">
        <Routes>
          {/* Auth Pages */}
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to={isAdmin ? "/admin" : isDoctor ? "/doctor" : "/dashboard"} replace /> : <Login />}
          />
          <Route
            path="/register"
            element={isAuthenticated ? <Navigate to={isAdmin ? "/admin" : isDoctor ? "/doctor" : "/dashboard"} replace /> : <Register />}
          />

          {/* Core Public Access Pages (Kiosk & Patient Friendly) */}
          <Route path="/" element={<Home />} />
          <Route path="/upload" element={<ReportAnalyzer />} />
          <Route path="/analysis" element={<ReportAnalyzer />} />
          <Route path="/analysis/:reportId" element={<ReportAnalyzer />} />
          <Route path="/anatomy" element={<AnatomyExplorer />} />
          <Route path="/disease-info" element={<DiseaseInfo />} />
          <Route path="/disease-info/:conditionId" element={<DiseaseInfo />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/find-doctor" element={<Doctors />} />
          <Route path="/facilities" element={<Facilities />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/reports" element={<ReportAnalyzer />} />
          <Route path="/report-analyzer" element={<ReportAnalyzer />} />
          <Route path="/my-reports" element={<MyReports />} />
          <Route path="/blood-finder" element={<BloodFinder />} />
          <Route path="/blood-donor" element={<BloodFinder />} />
          <Route path="/blood" element={<BloodFinder />} />
          <Route path="/legacy-upload" element={<UploadReport />} />
          <Route path="/legacy-analysis" element={<ReportAnalysis />} />

          {/* Protected Patient & Admin Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/profile" element={<ProfileSettings />} />

          {/* Doctor-Only Route */}
          <Route
            path="/doctor"
            element={
              <ProtectedRoute doctorOnly>
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin-Only Route */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback to Home */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>

      {!isAuthPage && <Footer />}
      {/* Floating multilingual assistant widget */}
      <AssistantWidget />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
