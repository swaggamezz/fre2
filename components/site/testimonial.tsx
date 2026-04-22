export default function Testimonial({ quote, author }: { quote: string; author: string }) {
  return (
    <div className="rounded-3xl border border-brand/10 bg-white px-8 py-10 shadow-soft">
      <p className="text-lg text-black/70">&ldquo;{quote}&rdquo;</p>
      <p className="mt-4 text-sm uppercase tracking-[0.3em] text-black/40">{author}</p>
    </div>
  );
}
