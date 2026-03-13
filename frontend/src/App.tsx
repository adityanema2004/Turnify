import { BrowserRouter, Routes, Route } from "react-router-dom";

/* ========== AUTH PAGES ========== */
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

/* ========== OWNER PAGES ========== */

import CreateBusinessPage from "./pages/CreateBusinessPage";
import BusinessDashboard from "./pages/BusinessDashboard";
import BusinessPrintQRPage from "./pages/BusinessPrintQRPage";
import QueueViewPage from "./pages/QueueViewPage";
import ResourceManagementPage from "./pages/ResourceManagementPage";
import AddCustomerPage from "./pages/AddCustomerPage";
import BusinessPublicPage from "./pages/BusinessPublicPage";

/* ========== CUSTOMER PAGES ========== */
import CustomerQueueTrackingPage from "./pages/CustomerQueueTrackingPage";

/* ========== ROUTE GUARDS ========== */
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import ServiceManagementPage from "./pages/ServiceManagement";
import LandingPage from "./pages/LandingPage";
import NotFoundPage from "./pages/NotFoundPage";
import RootRoute from "./routes/RootRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ========================= */}
        {/* PUBLIC AUTH ROUTES       */}
        {/* ========================= */}

        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />

        {/* ========================= */}
        {/* CUSTOMER PUBLIC ROUTES   */}
        {/* ========================= */}

        {/* QR will point here via the landing page */}
        <Route
          path="/join/:businessId"
          element={<AddCustomerPage />}
        />

        {/* Public Landing Page */}
        <Route
          path="/b/:businessId"
          element={<BusinessPublicPage />}
        />

        {/* Customer tracking page */}
        <Route
          path="/c/queue/:queueItemId"
          element={<CustomerQueueTrackingPage />}
        />

        {/* ========================= */}
        {/* OWNER PROTECTED ROUTES   */}
        {/* ========================= */}

        {/* Root route */}
        <Route
          path="/"
          element={<RootRoute />}
        />

        <Route
          path="/create-business"
          element={
            <ProtectedRoute>
              <CreateBusinessPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/dashboard"
          element={
            <ProtectedRoute>
              <BusinessDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/print-qr"
          element={
            <ProtectedRoute>
              <BusinessPrintQRPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/queue/:queueId"
          element={
            <ProtectedRoute>
              <QueueViewPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/resources"
          element={
            <ProtectedRoute>
              <ResourceManagementPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/services"
          element={
            <ProtectedRoute>
              <ServiceManagementPage />
            </ProtectedRoute>
          }
        />

        {/* Manual add customer by owner */}
        <Route
          path="/business/:businessId/add-customer"
          element={
            <ProtectedRoute>
              <AddCustomerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/landing"
          element={
            <LandingPage/>
          }
        />

        {/* Catch-all 404 */}
        <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </BrowserRouter>
  );
}

