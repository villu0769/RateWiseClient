import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BackOfficeLoginPage from "./pages/BackOfficeLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import FeedbackPage from "./pages/FeedbackPage";
import ThankYouPage from "./pages/ThankYouPage";
import ProtectedRoute from "./components/ProtectedRoute";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import EmployeeDashboardPage from "./pages/EmployeeDashboardPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import HelpForm from "./components/HelpForm";
import BossDashboardPage from "./pages/BossDashboardPage";
import FillTemplatePage from "./pages/FillTemplatePage";

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<BackOfficeLoginPage />} />
        <Route path="/login" element={<BackOfficeLoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/help-form" element={<HelpForm />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route
          path="/template"
          element={
            <ProtectedRoute requiredRole={"Employee"}>
              <FillTemplatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/thank-you"
          element={
            <ProtectedRoute requiredRole={"Employee"}>
              <ThankYouPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute requiredRole={"Admin"}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/boss-dashboard"
          element={
            <ProtectedRoute requiredRole={"Boss"}>
              <BossDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee-dashboard"
          element={
            <ProtectedRoute requiredRole={"Employee"} >
              <EmployeeDashboardPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
};
export default App;
