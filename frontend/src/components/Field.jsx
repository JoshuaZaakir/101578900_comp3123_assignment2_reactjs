export default function Field({
  label,
  name,
  value,
  onChange,
  error,
  ...props
}) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={"form-control" + (error ? " is-invalid" : "")}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? name + "-error" : undefined}
        {...props}
      />
      {error && (
        <div id={name + "-error"} className="invalid-feedback">
          {error}
        </div>
      )}
    </div>
  );
}
