import { BottomNav } from "@/components/bottom-nav";
import { InstallPrompt } from "@/components/install-prompt";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-light-gray">
      <main className="pb-24">{children}</main>
      <BottomNav />
      <InstallPrompt />
    </div>
  );
}
