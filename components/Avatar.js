// BloodBond Frontend - Avatar (round profile photo)
// Shows the photo if set, otherwise the first letter of the name (initials)
// on a red background. Same everywhere: Navbar, My Profile, and team cards.
// Size can be changed with className: "w-10 h-10 text-sm" or "w-24 h-24 text-3xl".

// "Md. Sabbir Hossain" -> "MS" ; "Rahim" -> "R"
export function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  const first = parts[0][0];
  const last = parts[parts.length - 1][0];
  return (first + last).toUpperCase();
}

export default function Avatar({ photo, name, className }) {
  const base = 'shrink-0 rounded-full object-cover ' + (className || 'w-10 h-10 text-sm');
  if (photo) {
    return <img src={photo} alt={name || 'Profile photo'} className={base} />;
  }
  return (
    <span className={base + ' bg-brand-500 text-white flex items-center justify-center font-bold select-none'}>
      {getInitials(name)}
    </span>
  );
}
