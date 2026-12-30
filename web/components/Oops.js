import { CloudOff, Compass } from 'lucide-react';

const ICONS = { cloud: CloudOff, compass: Compass };

export default function Oops({ icon, title, text, children }) {
  const Icon = ICONS[icon] || Compass;
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col items-center justify-center gap-3 px-6 text-center">
      <Icon className="size-10 text-muted-foreground" />
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      {children}
    </main>
  );
}
