import { AppShell, ToastProvider, ToastViewport } from "@rensaar/ui";
import { AppSidebar } from "@/components/app-sidebar";

// Every section of the app sits in the App shell: the sidebar on desktop, the
// rail on tablet, a sheet behind the menu button on mobile. The layout stays
// mounted across navigations, so only the page below it re-renders.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <ToastProvider>
      <AppShell sidebar={<AppSidebar />}>{children}</AppShell>
      <ToastViewport />
    </ToastProvider>
  );
}
