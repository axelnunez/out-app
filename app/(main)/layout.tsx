import { BottomNav } from "@/components/bottom-nav";
import { InstallPrompt } from "@/components/install-prompt";
import { WelcomeGuide } from "@/components/welcome-guide";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <main className="pb-24">{children}</main>
      <BottomNav />
      <InstallPrompt />
      <WelcomeGuide />
    </div>
  );
}
