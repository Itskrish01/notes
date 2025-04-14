import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NoteNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="text-center max-w-md space-y-6">
        <h1 className="text-4xl font-bold tracking-tight">Note not found</h1>
        <p className="text-muted-foreground">
          The note you are looking for does not exist, is private, or has been
          deleted.
        </p>
        <div className="flex justify-center">
          <Link href="/">
            <Button className="shadow-sm hover:shadow transition-all duration-200">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
