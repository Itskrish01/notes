import { cn } from "@/lib/utils";
import { CharacterMark } from "./marks";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  character = 2,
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
        "flex flex-col items-center rounded-xl border border-line bg-surface px-6 py-14 text-center",
        className
      )}
    >
      <div className="relative">
        <CharacterMark variant={character} size={52} className="animate-bob" />
        {icon && (
          <span className="absolute -bottom-1 -right-2 grid size-6 place-items-center rounded-full border border-line bg-surface text-ink/70 [&_svg]:size-3.5">
            {icon}
          </span>
        )}
      </div>
      <h3 className="mt-5 text-heading-sm font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-[15px] text-body">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
