import PortfolioForm from "@/components/admin/portfolio-form";
import { createPortfolioItem } from "@/app/admin/actions";

export default function NewPortfolioPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-black/40">Nieuw portfolio-item</p>
        <h1 className="mt-2 font-serif text-3xl text-brand-dark">Maak een nieuw item</h1>
      </div>
      <PortfolioForm action={createPortfolioItem} />
    </div>
  );
}

