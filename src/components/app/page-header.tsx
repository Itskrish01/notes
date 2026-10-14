import { cn } from "@/lib/utils";

/** Heading block for dashboard pages: icon tile, title and a one-line description. */
export function PageHeader({
  icon,
  title,
  description,
  actions,
  className,
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {icon && (
          <span className="mb-4 grid size-11 place-items-center rounded-2xl border border-line bg-surface text-primary shadow-card [&_svg]:size-5">
            {icon}
          </span>
        )}
        <h1 className="text-heading font-semibold text-ink">{title}</h1>
        {description && <p className="mt-2 text-[15px] text-body">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}
