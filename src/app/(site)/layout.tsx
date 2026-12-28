import { Navbar } from "@/components/layout/Navbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { FirstLaunchGate } from "@/components/layout/FirstLaunchGate";
import { OfflineBanner } from "@/components/layout/OfflineBanner";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FirstLaunchGate>
      <OfflineBanner />
      <Navbar />
      {children}
      <BottomNav />
    </FirstLaunchGate>
  );
}
