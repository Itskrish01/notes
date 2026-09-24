import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-5 rounded-card border-2 border-dashed border-stone px-8 py-14 sm:px-12",
        className
      )}
    >
      {icon && (
        <div className="grid size-14 place-items-center rounded-full border-2 border-line bg-lavender text-vast [&_svg]:size-6">
          {icon}
        </div>
      )}
      <div className="max-w-md">
        <h3 className="font-serif text-[36px] leading-none tracking-[-0.02em]">{title}</h3>
        {description && <p className="mt-3 text-[16px] leading-snug text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
