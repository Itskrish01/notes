import { ServerTagsList } from "@/components/tags/server-tags-list";

export async function SidebarTags() {
  return (
    <div className="mt-4 px-2">
      <div className="flex items-center opacity-70 gap-2 mb-2 px-2">
        <span className="text-sm font-medium">Tags</span>
      </div>
      <div className="overflow-y-auto max-h-[30vh]">
        <ServerTagsList />
      </div>
    </div>
  );
}
