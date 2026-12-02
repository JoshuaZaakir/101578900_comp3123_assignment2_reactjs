export const emailValid = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export function passwordError(value) {
  if (
    value.length < 8 ||
    value.length > 72 ||
    new TextEncoder().encode(value).length > 72
  )
    return "Use 8-72 characters (maximum 72 UTF-8 bytes).";
  if (!/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/[0-9]/.test(value))
    return "Include an uppercase letter, a lowercase letter and a number.";
  return "";
}
export function employeeErrors(form) {
  const errors = {};
  for (const field of [
    "first_name",
    "last_name",
    "email",
    "position",
    "department",
    "date_of_joining",
  ]) {
    if (!form[field].trim()) errors[field] = "This field is required.";
  }
  if (form.email && !emailValid(form.email))
    errors.email = "Enter a valid email address.";
  for (const field of [
    "first_name",
    "last_name",
    "position",
    "department",
    "email",
  ]) {
    const max = field === "email" ? 254 : field.endsWith("_name") ? 50 : 100;
    if (form[field].trim().length > max)
      errors[field] = "Maximum " + max + " characters.";
  }
  if (
    !form.salary ||
    !Number.isFinite(Number(form.salary)) ||
    Number(form.salary) < 0.01 ||
    Number(form.salary) > Number.MAX_SAFE_INTEGER
  )
    errors.salary = "Enter a salary greater than zero.";
  return errors;
}
