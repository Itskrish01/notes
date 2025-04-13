import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, Tag } from "lucide-react";

export default function TagsPage() {
  const tags = [
    { id: "1", name: "React", count: 3 },
    { id: "2", name: "Dev", count: 5 },
    { id: "3", name: "Cooking", count: 2 },
    { id: "4", name: "Travel", count: 2 },
    { id: "5", name: "Health", count: 1 },
    { id: "6", name: "Personal", count: 3 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tags</h1>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Create Tag
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Empty state */}
        {tags.length === 0 && (
          <Card className="col-span-full flex h-60 flex-col items-center justify-center">
            <div className="flex flex-col items-center justify-center space-y-3 p-4 text-center">
              <Tag className="h-10 w-10 text-muted-foreground" />
              <CardTitle className="text-xl">No tags yet</CardTitle>
              <CardDescription>
                Create tags to organize your notes
              </CardDescription>
              <Button className="mt-2 flex items-center gap-2">
                <Plus className="h-4 w-4" /> Create Tag
              </Button>
            </div>
          </Card>
        )}

        {/* Tags */}
        {tags.map((tag) => (
          <Card key={tag.id} className="flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{tag.name}</CardTitle>
            </CardHeader>
            <CardContent className="pb-2 pt-0 flex-grow">
              <p className="text-sm text-muted-foreground">
                {tag.count} {tag.count === 1 ? "note" : "notes"}
              </p>
            </CardContent>
            <CardFooter className="pt-1 flex justify-end gap-2">
              <Button size="sm" variant="outline">
                Edit
              </Button>
              <Button size="sm" variant="destructive">
                Delete
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
