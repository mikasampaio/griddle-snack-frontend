import { Link } from "react-router-dom";
import { useToast } from "../../contexts/ToastContext";
import type { Product } from "../../hooks/useCatalog";
import { formatCurrency } from "../../utils/formatCurrency";

type Props = {
  product: Product;
  onOrder?: (product: Product) => void;
};

export function ProductCard({ product, onOrder }: Props) {
  const toast = useToast();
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

      {product.description && (
        <p className="mt-2xs line-clamp-2 font-body text-[14px] leading-[1.4] text-ink/60">
          {product.description}
        </p>
      )}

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
          onClick={() => {
            onOrder?.(product);
            toast("success", `${product.name} no carrinho!`);
          }}
          className="relative z-20 flex h-12 w-[140px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-ink font-display text-[16px] font-medium text-cream transition-colors hover:bg-ink/90"
        >
          pedir agora
        </button>
      </div>
    </div>
  );
}
