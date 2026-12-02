import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import Picture from "../components/Picture";

export default function EmployeeDetails() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    setEmployee(null);
    setError("");
    api
      .get("/emp/employees/" + id)
      .then(({ data }) => {
        if (!cancelled) setEmployee(data.data.employee);
      })
      .catch((error) => {
        if (!cancelled) setError(errorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [id]);
  return (
    <div className="form-page">
      <Link className="back-link" to="/employees">
        ← Back to employees
      </Link>
      <div className="page-heading">
        <div>
          <p className="eyebrow">EMPLOYEE RECORD</p>
          <h1>Employee details</h1>
        </div>
      </div>
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : !employee ? (
        <p role="status">Loading employee...</p>
      ) : (
        <section className="panel">
          <div className="d-flex gap-4 align-items-center mb-4">
            <Picture employee={employee} large />
            <div>
              <h2 className="h3 mb-1">
                {employee.first_name} {employee.last_name}
              </h2>
              <p className="text-secondary mb-0">{employee.position}</p>
            </div>
          </div>
          <dl className="details-grid">
            <div>
              <dt>Email</dt>
              <dd>{employee.email}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{employee.department}</dd>
            </div>
            <div>
              <dt>Annual salary</dt>
              <dd>
                {new Intl.NumberFormat("en-CA", {
                  style: "currency",
                  currency: "CAD",
                }).format(employee.salary)}
              </dd>
            </div>
            <div>
              <dt>Date of joining</dt>
              <dd>
                {new Date(employee.date_of_joining).toLocaleDateString(
                  "en-CA",
                  {
                    timeZone: "UTC",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  },
                )}
              </dd>
            </div>
            <div className="wide">
              <dt>Employee ID</dt>
              <dd className="small text-secondary">{employee._id}</dd>
            </div>
          </dl>
          <Link className="btn btn-primary" to={"/employees/" + id + "/edit"}>
            Edit employee
          </Link>
        </section>
      )}
    </div>
  );
}
