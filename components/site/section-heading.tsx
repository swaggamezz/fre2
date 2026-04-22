import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  kicker?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  kicker,
  title,
  description,
  align = "left"
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "space-y-3",
        align === "center" ? "text-center" : "text-left"
      )}
    >
      {kicker ? (
        <p className="text-xs uppercase tracking-[0.35em] text-black/40">{kicker}</p>
      ) : null}
      <h2 className="font-serif text-3xl text-brand-dark md:text-4xl">{title}</h2>
      {description ? (
        <p className="text-sm text-black/60 md:text-base">{description}</p>
      ) : null}
    </div>
  );
}

