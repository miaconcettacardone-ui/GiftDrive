import { ICONS } from "../lib/icons.js";

// Line icon in the ProjectNEMO style (24px grid, 1.75 stroke).
export default function Icon({ name, className = "" }) {
  const body = ICONS[name];
  if (!body) return null;
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
