import { Navbar } from "@/components/layout/Navbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { SplashScreen } from "@/components/layout/SplashScreen";
import { OfflineBanner } from "@/components/layout/OfflineBanner";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SplashScreen />
      <OfflineBanner />
      <Navbar />
      {children}
      <BottomNav />
    </>
  );
}
