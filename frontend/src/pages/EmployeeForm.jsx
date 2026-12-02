import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import Field from "../components/Field";
import Picture from "../components/Picture";
import { employeeErrors } from "../validation";

const empty = {
  first_name: "",
  last_name: "",
  email: "",
  position: "",
  department: "",
  salary: "",
  date_of_joining: "",
};
export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [existingPicture, setExistingPicture] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setForm(empty);
    setExistingPicture("");
    setFile(null);
    setErrors({});
    setMessage("");
    setLoadFailed(false);
    setLoading(Boolean(id));
    if (!id) return;
    let cancelled = false;
    api
      .get("/emp/employees/" + id)
      .then(({ data }) => {
        if (cancelled) return;
        const employee = data.data.employee;
        setForm(
          Object.fromEntries(
            Object.keys(empty).map((key) => [
              key,
              key === "date_of_joining"
                ? employee[key].slice(0, 10)
                : String(employee[key]),
            ]),
          ),
        );
        setExistingPicture(employee.profile_picture);
      })
      .catch((error) => {
        if (!cancelled) {
          setMessage(errorMessage(error));
          setLoadFailed(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: "" });
  }
  function choosePicture(event) {
    const selected = event.target.files[0];
    setFile(null);
    setErrors({ ...errors, profile_picture: "" });
    if (!selected) return;
    let error = "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type))
      error = "Choose a JPEG, PNG or WebP image.";
    else if (selected.size > 2 * 1024 * 1024)
      error = "Image must be 2 MB or smaller.";
    if (error) {
      setErrors({ ...errors, profile_picture: error });
      event.target.value = "";
    } else setFile(selected);
  }
  async function submit(event) {
    event.preventDefault();
    const nextErrors = employeeErrors(form);
    if (errors.profile_picture)
      nextErrors.profile_picture = errors.profile_picture;
    setErrors(nextErrors);
    setMessage("");
    if (Object.keys(nextErrors).length) return;
    const body = new FormData();
    for (const [key, value] of Object.entries(form))
      body.append(key, value.trim());
    if (file) body.append("profile_picture", file);
    setBusy(true);
    try {
      if (id) await api.put("/emp/employees/" + id, body);
      else await api.post("/emp/employees", body);
      navigate("/employees", {
        state: {
          message: id
            ? "Employee updated successfully."
            : "Employee added successfully.",
        },
      });
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="form-page">
      <Link className="back-link" to="/employees">
        ← Back to employees
      </Link>
      <div className="page-heading">
        <div>
          <p className="eyebrow">EMPLOYEE RECORD</p>
          <h1>{id ? "Edit employee" : "Add employee"}</h1>
          <p className="text-secondary">
            {id
              ? "Update the details below and save your changes."
              : "Enter the details for your new employee."}
          </p>
        </div>
      </div>
      {message && (
        <div className="alert alert-danger" role="alert">
          {message}
        </div>
      )}
      {loading ? (
        <p role="status">Loading employee...</p>
      ) : (
        !loadFailed && (
          <form className="panel" onSubmit={submit} noValidate>
            <h2 className="h5 mb-4">Personal and employment details</h2>
            <div className="row">
              <div className="col-md-6">
                <Field
                  label="First name"
                  name="first_name"
                  value={form.first_name}
                  onChange={change}
                  error={errors.first_name}
                  maxLength={50}
                  required
                />
              </div>
              <div className="col-md-6">
                <Field
                  label="Last name"
                  name="last_name"
                  value={form.last_name}
                  onChange={change}
                  error={errors.last_name}
                  maxLength={50}
                  required
                />
              </div>
              <div className="col-12">
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={change}
                  error={errors.email}
                  maxLength={254}
                  required
                />
              </div>
              <div className="col-md-6">
                <Field
                  label="Position"
                  name="position"
                  value={form.position}
                  onChange={change}
                  error={errors.position}
                  maxLength={100}
                  required
                />
              </div>
              <div className="col-md-6">
                <Field
                  label="Department"
                  name="department"
                  value={form.department}
                  onChange={change}
                  error={errors.department}
                  maxLength={100}
                  required
                />
              </div>
              <div className="col-md-6">
                <Field
                  label="Annual salary (CAD)"
                  name="salary"
                  type="number"
                  value={form.salary}
                  onChange={change}
                  error={errors.salary}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>
              <div className="col-md-6">
                <Field
                  label="Date of joining"
                  name="date_of_joining"
                  type="date"
                  value={form.date_of_joining}
                  onChange={change}
                  error={errors.date_of_joining}
                  required
                />
              </div>
            </div>
            <div className="picture-input">
              <Picture
                employee={{ ...form, profile_picture: existingPicture }}
                preview={preview}
                large
              />
              <div className="flex-grow-1">
                <label htmlFor="profile_picture" className="form-label">
                  Profile picture (optional)
                </label>
                <input
                  id="profile_picture"
                  className="form-control"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={choosePicture}
                  aria-describedby="picture-help picture-error"
                  aria-invalid={Boolean(errors.profile_picture)}
                />
                <div id="picture-help" className="form-text">
                  JPEG, PNG or WebP. Maximum 2 MB.
                </div>
                {errors.profile_picture && (
                  <div
                    id="picture-error"
                    className="text-danger small"
                    role="alert"
                  >
                    {errors.profile_picture}
                  </div>
                )}
              </div>
            </div>
            <div className="d-flex gap-2 pt-4 border-top mt-4">
              <button className="btn btn-primary" disabled={busy}>
                {busy ? "Saving..." : id ? "Save changes" : "Add employee"}
              </button>
              <Link className="btn btn-outline-secondary" to="/employees">
                Cancel
              </Link>
            </div>
          </form>
        )
      )}
    </div>
  );
}
