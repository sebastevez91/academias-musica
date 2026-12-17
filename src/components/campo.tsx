// Input con label y mensaje de error, compartido por los formularios.
type CampoProps = {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
};

export function Campo({ label, name, type = "text", value, onChange, error, autoComplete }: CampoProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        className="rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-900 aria-invalid:border-red-600"
      />
      {error && <span className="text-red-600">{error}</span>}
    </label>
  );
}
