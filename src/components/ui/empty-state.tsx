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
  character?: number;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center overflow-hidden rounded-3xl border border-line bg-surface px-6 py-16 text-center shadow-sm",
        className
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-wash to-transparent" />
      {icon && (
        <span className="relative grid size-12 place-items-center rounded-2xl border border-line bg-surface text-primary shadow-card [&_svg]:size-5">
          {icon}
        </span>
      )}
      <h3 className="relative mt-5 text-heading-sm font-semibold text-ink">{title}</h3>
      {description && <p className="relative mt-1.5 max-w-sm text-[15px] text-body">{description}</p>}
      {action && <div className="relative mt-6">{action}</div>}
    </div>
  );
}
