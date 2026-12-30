import { Shell } from '@/components/app/ui';

// Everything inside the app shares the tab bar
export default function AppLayout({ children }) {
  return <Shell>{children}</Shell>;
}
