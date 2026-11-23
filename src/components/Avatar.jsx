import { useEffect, useState } from "react";

export default function Avatar({ user, size = 40, className = "" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [user.avatar_url]);

  const style = { width: size, height: size, fontSize: size * 0.42 };
  return user.avatar_url && !failed ? (
    <img
      src={user.avatar_url}
      alt=""
      style={style}
      onError={() => setFailed(true)}
      className={`rounded-full border-2 border-ink object-cover ${className}`}
    />
  ) : (
    <span style={style} className={`grid place-items-center rounded-full border-2 border-ink bg-lilac font-extrabold ${className}`}>
      {user.name[0].toUpperCase()}
    </span>
  );
}