export function Flash({ error, ok }: { error?: string; ok?: string }) {
  if (error) {
    return (
      <div className="notice notice-error" role="alert">
        {error.slice(0, 300)}
      </div>
    );
  }
  if (ok) {
    return (
      <div className="notice notice-ok" role="status">
        {ok.slice(0, 300)}
      </div>
    );
  }
  return null;
}
