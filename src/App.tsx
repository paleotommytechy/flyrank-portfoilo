import { ToastProvider } from '@/components/ui/toast';
import { Header } from '@/components/common/Header';
import { SettingsLayout } from '@/features/settings/components/SettingsLayout';

export function App() {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
        <Header />
        <main className="flex-1">
          <SettingsLayout />
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;
