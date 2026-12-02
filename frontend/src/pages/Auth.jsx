import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";
import Field from "../components/Field";
import { emailValid, passwordError } from "../validation";

export default function Auth({ signup = false, onLogin, clearNotice }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    identifier: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    setErrors({});
    setMessage("");
    setForm({ username: "", email: "", password: "", identifier: "" });
  }, [signup]);
  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: "" });
  }
  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (signup) {
      if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim()))
        nextErrors.username = "Use 3-30 letters, numbers or underscores.";
      if (!emailValid(form.email.trim()) || form.email.trim().length > 254)
        nextErrors.email =
          "Enter a valid email address (maximum 254 characters).";
    } else if (!form.identifier.trim())
      nextErrors.identifier = "Enter your username or email.";
    const password = passwordError(form.password);
    if (password) nextErrors.password = password;
    setErrors(nextErrors);
    setMessage("");
    clearNotice();
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      if (signup) {
        await api.post("/user/signup", {
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        navigate("/login", { state: { registered: true } });
      } else {
        const identifier = form.identifier.trim();
        const { data } = await api.post("/user/login", {
          [identifier.includes("@") ? "email" : "username"]: identifier,
          password: form.password,
        });
        localStorage.setItem("token", data.data.token);
        onLogin(data.data.token);
        navigate("/employees", { replace: true });
      }
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="auth-layout">
      <div className="auth-intro">
        <p className="eyebrow">EMPLOYEE MANAGEMENT</p>
        <h1>
          Your team.
          <br />
          One simple place.
        </h1>
        <p>Keep employee information organized, up to date and easy to find.</p>
        <div className="intro-note">
          Your account shows only the employees you manage.
        </div>
      </div>
      <div className="panel auth-panel">
        <h2>{signup ? "Create an account" : "Welcome back"}</h2>
        <p className="text-secondary">
          {signup
            ? "Sign up to start managing your team."
            : "Log in to manage your employees."}
        </p>
        {!signup && location.state?.registered && (
          <div className="alert alert-success" role="status">
            Account created. Please log in.
          </div>
        )}
        {message && (
          <div className="alert alert-danger" role="alert">
            {message}
          </div>
        )}
        <form onSubmit={submit} noValidate>
          {signup ? (
            <>
              <Field
                label="Username"
                name="username"
                value={form.username}
                onChange={change}
                error={errors.username}
                autoComplete="username"
                required
              />
              <Field
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={change}
                error={errors.email}
                autoComplete="email"
                required
              />
            </>
          ) : (
            <Field
              label="Username or email"
              name="identifier"
              value={form.identifier}
              onChange={change}
              error={errors.identifier}
              autoComplete="username"
              required
            />
          )}
          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            error={errors.password}
            autoComplete={signup ? "new-password" : "current-password"}
            required
          />
          {signup && (
            <p className="small text-secondary">
              8-72 characters, including uppercase, lowercase and a number.
            </p>
          )}
          <button className="btn btn-primary w-100" disabled={busy}>
            {busy ? "Please wait..." : signup ? "Create account" : "Login"}
          </button>
        </form>
        <p className="small mt-4 mb-0">
          {signup ? "Already have an account? " : "New here? "}
          <Link to={signup ? "/login" : "/signup"}>
            {signup ? "Login" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
