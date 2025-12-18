import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { EventProvider } from "@/lib/event-context";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Builder from "@/pages/builder";
import Forms from "@/pages/forms";
import Tickets from "@/pages/tickets";
import Scanner from "@/pages/scanner";
import Submissions from "@/pages/submissions";
import Settings from "@/pages/settings";
import PublicEvent from "@/pages/public-event";

function AppLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-hidden">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <AppLayout>
          <Dashboard />
        </AppLayout>
      </Route>
      <Route path="/builder">
        <AppLayout>
          <Builder />
        </AppLayout>
      </Route>
      <Route path="/forms">
        <AppLayout>
          <Forms />
        </AppLayout>
      </Route>
      <Route path="/tickets">
        <AppLayout>
          <Tickets />
        </AppLayout>
      </Route>
      <Route path="/scanner">
        <AppLayout>
          <Scanner />
        </AppLayout>
      </Route>
      <Route path="/submissions">
        <AppLayout>
          <Submissions />
        </AppLayout>
      </Route>
      <Route path="/settings">
        <AppLayout>
          <Settings />
        </AppLayout>
      </Route>
      <Route path="/event/:slug">
        <PublicEvent />
      </Route>
      <Route>
        <AppLayout>
          <NotFound />
        </AppLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <EventProvider>
          <Toaster />
          <Router />
        </EventProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
