import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CharacterMark } from "@/components/ui/marks";

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[640px] flex-col items-center justify-center px-5 py-16 text-center">
      <CharacterMark variant={5} size={56} />
      <h1 className="mt-6 text-heading font-bold">Checkout cancelled</h1>
      <p className="mt-3 text-[16px] text-body">No charge was made. Your notes are right where you left them.</p>
      <div className="mt-8 flex gap-2">
        <Button asChild variant="primary">
          <Link href="/dashboard/billing">Try again</Link>
        </Button>
        <Button asChild variant="tint">
          <Link href="/dashboard">Back to notes</Link>
        </Button>
      </div>
    </div>
  );
}
