import { SessionRefresh } from "@/components/common/session-refresh";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata = { title: "Coral" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
        <SessionRefresh />
      </body>
    </html>
  );
}
