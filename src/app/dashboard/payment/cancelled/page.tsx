import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[900px] flex-col justify-center px-5 py-16 sm:px-8">
      <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted">Checkout cancelled</p>
      <h1 className="mt-4 font-serif text-heading-lg">
        No charge was made.
        <br />
        <span className="text-muted">Your notes are right where you left them.</span>
      </h1>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild variant="primary" size="lg">
          <Link href="/dashboard/billing">Try again</Link>
        </Button>
        <Button asChild variant="secondary" size="lg">
          <Link href="/dashboard">Back to notes</Link>
        </Button>
      </div>
    </div>
  );
}
