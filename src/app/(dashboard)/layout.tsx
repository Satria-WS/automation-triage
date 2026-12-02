import { Suspense, type ReactNode } from "react";
import { getServerSession } from "@/lib/auth";
import { DashboardNavbar } from "@/components/shared/navbar";

async function DashboardHeader() {
  const session = await getServerSession();
  return <DashboardNavbar userEmail={session?.user?.email} />;
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/*
       * Auth redirects are handled in `src/proxy.ts` so they happen before
       * rendering. Reading the session here only fills in the navbar, so it
       * streams in behind its own boundary instead of holding `children`
       * (and the instant-navigation validation) behind the request.
       */}
      <Suspense
        fallback={
          <div
            aria-hidden
            className="h-14 border-b border-border bg-card/80"
          />
        }
      >
        <DashboardHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
