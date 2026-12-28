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
      </body>
    </html>
  );
}
