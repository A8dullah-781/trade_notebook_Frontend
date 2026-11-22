export default function Avatar({ user, size = 40, className = "" }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  return user.avatar_url ? (
    <img src={user.avatar_url} alt="" style={style} className={`rounded-full border-2 border-ink object-cover ${className}`} />
  ) : (
    <span style={style} className={`grid place-items-center rounded-full border-2 border-ink bg-lilac font-extrabold ${className}`}>
      {user.name[0].toUpperCase()}
    </span>
  );
}