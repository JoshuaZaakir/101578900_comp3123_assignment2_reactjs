import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import Auth from "./pages/Auth";
import EmployeeList from "./pages/EmployeeList";
import EmployeeForm from "./pages/EmployeeForm";
import EmployeeDetails from "./pages/EmployeeDetails";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    function expired() {
      setToken(null);
      setNotice("Your session has expired. Please log in again.");
      navigate("/login", { replace: true });
    }
    window.addEventListener("session-expired", expired);
    return () => window.removeEventListener("session-expired", expired);
  }, [navigate]);
  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setNotice("You have logged out.");
    navigate("/login", { replace: true });
  }
  return (
    <>
      <header className="site-header">
        <nav
          className="container d-flex align-items-center justify-content-between py-3"
          aria-label="Main navigation"
        >
          <Link className="brand" to={token ? "/employees" : "/login"}>
            <span className="brand-icon">EM</span> Employee Manager
          </Link>
          <div className="d-flex align-items-center gap-3">
            {token ? (
              <>
                <Link to="/employees">Employees</Link>
                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={logout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/signup">Sign up</Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <main className="container py-4 py-md-5">
        {notice && (
          <div className="alert alert-info" role="status">
            {notice}
          </div>
        )}
        <Routes>
          <Route
            path="/login"
            element={
              token ? (
                <Navigate to="/employees" replace />
              ) : (
                <Auth onLogin={setToken} clearNotice={() => setNotice("")} />
              )
            }
          />
          <Route
            path="/signup"
            element={
              token ? (
                <Navigate to="/employees" replace />
              ) : (
                <Auth
                  signup
                  onLogin={setToken}
                  clearNotice={() => setNotice("")}
                />
              )
            }
          />
          <Route
            element={token ? <Outlet /> : <Navigate to="/login" replace />}
          >
            <Route path="/employees" element={<EmployeeList />} />
            <Route path="/employees/add" element={<EmployeeForm />} />
            <Route path="/employees/:id" element={<EmployeeDetails />} />
            <Route path="/employees/:id/edit" element={<EmployeeForm />} />
          </Route>
          <Route
            path="/"
            element={<Navigate to={token ? "/employees" : "/login"} replace />}
          />
          <Route
            path="*"
            element={
              <div className="panel">
                <h1>Page not found</h1>
                <Link to="/">Return home</Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="container pb-4 text-secondary small">
        COMP 3123 · Assignment 2 · Joshua Zaakir · 101578900
      </footer>
    </>
  );
}
