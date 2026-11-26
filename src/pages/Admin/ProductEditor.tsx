import { Link, useNavigate, useParams } from "react-router-dom";
import { useProduct } from "../../hooks/useCatalog";
import ProductForm from "./ProductForm";

export default function ProductEditor() {
  const { id } = useParams();
  const isEdit = id !== undefined;
  const product = useProduct(Number(id));
  const navigate = useNavigate();
  const goBack = () => navigate("/admin/produtos");

  if (isEdit && product.isLoading) {
    return (
      <p className="font-body text-muted-foreground">Carregando produto…</p>
    );
  }

  if (isEdit && (product.isError || !product.data)) {
    return (
      <div className="flex flex-col items-start gap-4 font-body">
        <p className="text-destructive">Não foi possível carregar o produto.</p>
        <Link to="/admin/produtos" className="text-foreground underline">
          Voltar aos produtos
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-5">
      <nav
        aria-label="Caminho da página"
        className="flex items-center gap-2 font-body text-xs text-muted-foreground"
      >
        <Link to="/admin/produtos" className="hover:text-foreground">
          Produtos
        </Link>
        <span>/</span>
        <span className="text-foreground">
          {isEdit ? "Editar produto" : "Novo produto"}
        </span>
      </nav>
      <ProductForm
        key={product.data?.id ?? "new"}
        product={isEdit ? product.data : undefined}
        onSuccess={goBack}
        onCancel={goBack}
      />
    </div>
  );
}
