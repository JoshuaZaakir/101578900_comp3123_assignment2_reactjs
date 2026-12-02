import { imageUrl } from "../api";
export default function Picture({ employee, preview, large = false }) {
  const name = employee.first_name + " " + employee.last_name;
  const source = preview || imageUrl(employee.profile_picture);
  return source ? (
    <img
      className={"avatar" + (large ? " avatar-large" : "")}
      src={source}
      alt={name + " profile"}
    />
  ) : (
    <span
      className={"avatar initials" + (large ? " avatar-large" : "")}
      aria-label="No profile picture"
    >
      {employee.first_name?.[0] || "?"}
      {employee.last_name?.[0] || ""}
    </span>
  );
}
