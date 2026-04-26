import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CreateBusinessPage from "./pages/CreateBusinessPage";
import BusinessDashboard from "./pages/BusinessDashboard";
import BusinessPrintQRPage from "./pages/BusinessPrintQRPage";
import QueueViewPage from "./pages/QueueViewPage";
import ResourceManagementPage from "./pages/ResourceManagementPage";
import AddCustomerPage from "./pages/AddCustomerPage";
import BusinessPublicPage from "./pages/BusinessPublicPage";
import CustomerQueueTrackingPage from "./pages/CustomerQueueTrackingPage";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import ServiceManagementPage from "./pages/ServiceManagement";
import LandingPage from "./pages/LandingPage";
import NotFoundPage from "./pages/NotFoundPage";
import RootRoute from "./routes/RootRoute";
import StaffManagementPage from "./pages/StaffManagementPage";
import HistoryPage from "./pages/HistoryPage";
import ResourceBookingManagementPage from "./pages/ResourceBookingManagementPage";
import ResourceBookingCustomerPage from "./pages/ResourceBookingCustomerPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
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

        <Route path="/join/:businessId" element={<AddCustomerPage />} />
        <Route path="/b/:businessId" element={<BusinessPublicPage />} />
        <Route path="/rb/business/:businessId" element={<ResourceBookingCustomerPage />} />
        <Route path="/c/queue/:queueItemId" element={<CustomerQueueTrackingPage />} />
        <Route path="/" element={<RootRoute />} />

        <Route
          path="/create-business"
          element={
            <ProtectedRoute allowedRoles={["BUSINESS_OWNER"]}>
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
            <ProtectedRoute allowedRoles={["BUSINESS_OWNER"]}>
              <ResourceManagementPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/resource-booking"
          element={
            <ProtectedRoute>
              <ResourceBookingManagementPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/services"
          element={
            <ProtectedRoute allowedRoles={["BUSINESS_OWNER"]}>
              <ServiceManagementPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/staff"
          element={
            <ProtectedRoute allowedRoles={["BUSINESS_OWNER"]}>
              <StaffManagementPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/history"
          element={
            <ProtectedRoute allowedRoles={["BUSINESS_OWNER"]}>
              <HistoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/business/:businessId/add-customer"
          element={
            <ProtectedRoute>
              <AddCustomerPage />
            </ProtectedRoute>
          }
        />

        <Route path="/landing" element={<LandingPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
