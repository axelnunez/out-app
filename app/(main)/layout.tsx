import { BottomNav } from "@/components/bottom-nav";
import { InstallPrompt } from "@/components/install-prompt";
import { WelcomeGuide } from "@/components/welcome-guide";
import { OfflineBanner } from "@/components/offline-banner";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <OfflineBanner />
      <main className="pb-24">{children}</main>
      <BottomNav />
      <InstallPrompt />
      <WelcomeGuide />
    </div>
  );
}
