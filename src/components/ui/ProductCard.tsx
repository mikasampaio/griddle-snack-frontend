import { Link } from "react-router-dom";
import type { Product } from "../../hooks/useCatalog";
import { formatCurrency } from "../../utils/formatCurrency";

type Props = {
  product: Product;
  onOrder?: (product: Product) => void;
};

export function ProductCard({ product, onOrder }: Props) {
  return (
    <div className="relative flex w-full max-w-[400px] flex-col rounded-[28px] border border-ink/5 bg-cream p-[20px] sm:p-[30px]">
      <Link
        to={`/produto/${product.id}`}
        aria-label={`Ver detalhes de ${product.name}`}
        className="absolute inset-0 z-10 rounded-[28px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      />
      <div className="mb-md h-[200px] w-full overflow-hidden rounded-[20px] sm:h-[260px]">
        <img
          src={product.url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>

      <h3 className="font-display text-[24px] font-semibold text-ink">
        {product.name}
      </h3>

      <div className="mt-auto flex items-center justify-between gap-sm pt-md">
        <span className="flex flex-col leading-none">
          {product.priceFinal < product.price && (
            <span className="font-body text-[14px] text-ink/40 line-through sm:text-[16px]">
              {formatCurrency(product.price)}
            </span>
          )}
          <span className="font-display text-[26px] font-semibold leading-none text-accent sm:text-[42px]">
            {formatCurrency(product.priceFinal)}
          </span>
        </span>
        <button
          type="button"
          onClick={() => onOrder?.(product)}
          className="relative z-20 shrink-0 whitespace-nowrap rounded-xl bg-ink px-[18px] py-3 font-display text-[15px] font-medium text-cream transition-colors hover:bg-ink/90 sm:px-[24px] sm:text-[18px]"
        >
          pedir agora
        </button>
      </div>
    </div>
  );
}
