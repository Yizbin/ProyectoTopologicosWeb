interface ProfileAvatarProps {
  name: string;
  photoUrl: string | null;
}

export function ProfileAvatar({ name, photoUrl }: ProfileAvatarProps) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "CN";
  return (
    <div className="profile-avatar">
      {photoUrl ? (
        <img src={photoUrl} alt="Foto de perfil del cliente" />
      ) : (
        <span aria-label="Perfil sin foto">{initials}</span>
      )}
    </div>
  );
}
