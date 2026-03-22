import "./App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar.jsx";
import AuthPage from "./Pages/AuthPage";
import AdminDashboard from "./Pages/AdminDashboard";
import AdminOrderDetails from "./Pages/AdminOrderDetails";
import EmployeeDashboard from "./Pages/EmployeeDashboard";
import CreateOrder from "./Pages/CreateOrder";

function RoleRoute({ isAuthenticated, userRole, allowedRoles, children }) {
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to={userRole === "admin" ? "/admin" : "/employee"} replace />;
  }

  return children;
}

function HomeRedirect({ isAuthenticated, userRole }) {
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <Navigate to={userRole === "admin" ? "/admin" : "/employee"} replace />;
}

function App() {
  const [authenticatedUser, setAuthenticatedUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("authenticatedUser");

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser?.role) {
        setAuthenticatedUser(parsedUser);
      } else {
        localStorage.removeItem("authenticatedUser");
      }
    }
  }, []);

  const handleAuthSuccess = (user) => {
    localStorage.setItem("authenticatedUser", JSON.stringify(user));
    setAuthenticatedUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem("authenticatedUser");
    setAuthenticatedUser(null);
  };

  return (
    <BrowserRouter>
      <div className="App">
        <Navbar
          isAuthenticated={Boolean(authenticatedUser)}
          onLogout={handleLogout}
          userRole={authenticatedUser?.role}
        />
        <Routes>
          <Route
            path="/"
            element={
              <HomeRedirect
                isAuthenticated={Boolean(authenticatedUser)}
                userRole={authenticatedUser?.role}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <RoleRoute
                isAuthenticated={Boolean(authenticatedUser)}
                userRole={authenticatedUser?.role}
                allowedRoles={["admin"]}
              >
                <AdminDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/orders/new"
            element={
              <RoleRoute
                isAuthenticated={Boolean(authenticatedUser)}
                userRole={authenticatedUser?.role}
                allowedRoles={["admin"]}
              >
                <CreateOrder />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/orders/:orderId"
            element={
              <RoleRoute
                isAuthenticated={Boolean(authenticatedUser)}
                userRole={authenticatedUser?.role}
                allowedRoles={["admin"]}
              >
                <AdminOrderDetails />
              </RoleRoute>
            }
          />
          <Route
            path="/employee"
            element={
              <RoleRoute
                isAuthenticated={Boolean(authenticatedUser)}
                userRole={authenticatedUser?.role}
                allowedRoles={["employee"]}
              >
                <EmployeeDashboard authenticatedUser={authenticatedUser} />
              </RoleRoute>
            }
          />
          <Route
            path="/auth"
            element={
              <AuthPage
                isAuthenticated={Boolean(authenticatedUser)}
                onAuthSuccess={handleAuthSuccess}
              />
            }
          />
          <Route
            path="*"
            element={
              <HomeRedirect
                isAuthenticated={Boolean(authenticatedUser)}
                userRole={authenticatedUser?.role}
              />
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
