import { Suspense } from "react";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import SuccessContent from "./SuccessContent";

export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-cream flex flex-col items-center justify-start px-4 py-10">
      <div className="w-full max-w-md mb-8">
        <a href="/" aria-label="Back to Addakhana home">
          <Logo size={40} />
        </a>
      </div>

      <Suspense fallback={<div className="text-mid text-sm">Loading…</div>}>
        <SuccessContent />
      </Suspense>
    </main>
  );
}
