type TimelineItem = {
  year: string;
  title: string;
  description: string;
};

export default function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <div className="space-y-6">
      {items.map((item) => (
        <div key={`${item.year}-${item.title}`} className="grid gap-2 md:grid-cols-[80px_1fr]">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
            {item.year}
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-brand-dark">{item.title}</h3>
            <p className="text-sm text-black/60">{item.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

