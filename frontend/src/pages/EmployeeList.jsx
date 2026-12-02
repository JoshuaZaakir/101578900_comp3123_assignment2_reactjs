import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api, { errorMessage } from "../api";
import Picture from "../components/Picture";

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState({ department: "", position: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(useLocation().state?.message || "");
  const [activeSearch, setActiveSearch] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  async function load(filters = {}) {
    setLoading(true);
    setError("");
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value.trim()),
    );
    const searching = Object.keys(params).length > 0;
    try {
      const { data } = await api.get(
        "/emp/employees" + (searching ? "/search" : ""),
        { params },
      );
      setEmployees(data.data.employees);
      setActiveSearch(searching);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function remove() {
    setDeleting(true);
    setError("");
    try {
      await api.delete("/emp/employees", {
        params: { eid: pendingDelete._id },
      });
      setMessage(
        pendingDelete.first_name +
          " " +
          pendingDelete.last_name +
          " was deleted.",
      );
      setPendingDelete(null);
      await load(activeSearch ? search : {});
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setDeleting(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR TEAM</p>
          <h1>Employees</h1>
          <p className="text-secondary mb-0">
            View and manage your employee records.
          </p>
        </div>
        <Link className="btn btn-primary" to="/employees/add">
          + Add employee
        </Link>
      </div>
      {message && (
        <div className="alert alert-success" role="status">
          {message}
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {pendingDelete && (
        <div className="alert alert-warning" role="alert">
          <p>
            Delete{" "}
            <strong>
              {pendingDelete.first_name} {pendingDelete.last_name}
            </strong>
            ? This permanently removes the employee and profile picture.
          </p>
          <button
            className="btn btn-danger me-2"
            onClick={remove}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Confirm delete"}
          </button>
          <button
            className="btn btn-outline-secondary"
            onClick={() => setPendingDelete(null)}
            disabled={deleting}
          >
            Cancel
          </button>
        </div>
      )}
      <section className="panel mb-4">
        <h2 className="h5 mb-3">Find an employee</h2>
        <form
          className="row g-3 align-items-end"
          onSubmit={(event) => {
            event.preventDefault();
            load(search);
          }}
        >
          <div className="col-md-4">
            <label htmlFor="department" className="form-label">
              Department
            </label>
            <input
              id="department"
              className="form-control"
              placeholder="e.g. Engineering"
              maxLength={100}
              value={search.department}
              onChange={(event) =>
                setSearch({ ...search, department: event.target.value })
              }
            />
          </div>
          <div className="col-md-4">
            <label htmlFor="position" className="form-label">
              Position
            </label>
            <input
              id="position"
              className="form-control"
              placeholder="e.g. Developer"
              maxLength={100}
              value={search.position}
              onChange={(event) =>
                setSearch({ ...search, position: event.target.value })
              }
            />
          </div>
          <div className="col-md-4 d-flex gap-2">
            <button className="btn btn-primary" disabled={loading}>
              Search
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={loading}
              onClick={() => {
                setSearch({ department: "", position: "" });
                load();
              }}
            >
              Clear
            </button>
          </div>
        </form>
      </section>
      <section
        className="panel p-0 overflow-hidden"
        aria-label="Employee records"
      >
        <div className="table-heading">
          <h2 className="h5 mb-0">
            {activeSearch ? "Search results" : "All employees"}
          </h2>
          <span className="badge text-bg-light">
            {employees.length} {employees.length === 1 ? "record" : "records"}
          </span>
        </div>
        {loading ? (
          <p className="p-4" role="status">
            Loading employees...
          </p>
        ) : error ? (
          <p className="p-4">Could not load employees. Please try again.</p>
        ) : employees.length === 0 ? (
          <p className="p-4 text-secondary">
            {activeSearch
              ? "No employees match your search."
              : "No employees yet. Add your first employee to get started."}
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee._id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <Picture employee={employee} />
                        <div>
                          <strong>
                            {employee.first_name} {employee.last_name}
                          </strong>
                          <div className="small text-secondary">
                            {employee.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{employee.position}</td>
                    <td>
                      <span className="department-tag">
                        {employee.department}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <Link
                          className="btn btn-sm btn-outline-primary"
                          to={"/employees/" + employee._id}
                        >
                          View
                        </Link>
                        <Link
                          className="btn btn-sm btn-outline-secondary"
                          to={"/employees/" + employee._id + "/edit"}
                        >
                          Edit
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          aria-label={
                            "Delete " +
                            employee.first_name +
                            " " +
                            employee.last_name
                          }
                          onClick={() => {
                            setPendingDelete(employee);
                            setMessage("");
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
