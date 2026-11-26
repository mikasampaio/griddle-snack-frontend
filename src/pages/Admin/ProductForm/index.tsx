import { zodResolver } from "@hookform/resolvers/zod";
import { ImageSquare, Plus, Trash, UploadSimple } from "@phosphor-icons/react";
import { type DragEvent, useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { AdminInput } from "../../../components/ui/LabeledInput";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Textarea } from "../../../components/ui/textarea";
import { useCreateProduct, useUpdateProduct } from "../../../hooks/useAdmin";
import { type Product, useCategories } from "../../../hooks/useCatalog";

const schema = z
  .object({
    name: z.string().trim().min(1, "Informe o nome do produto."),
    category_id: z.number().int().positive("Selecione uma categoria."),
    price: z
      .number()
      .int("Informe um valor inteiro.")
      .positive("Informe um preço maior que zero."),
    offer: z.boolean(),
    discount_type: z.enum(["percentage", "value", ""]).catch(""),
    discount_value: z.number().int().nonnegative().catch(0),
    discount_expires_at: z.string(),
    description: z.string(),
    ingredients: z.array(
      z.object({ name: z.string().trim().min(1, "Informe o ingrediente.") }),
    ),
  })
  .superRefine((v, ctx) => {
    if (!v.offer) return;
    if (v.discount_type !== "percentage" && v.discount_type !== "value") {
      ctx.addIssue({
        path: ["discount_type"],
        code: "custom",
        message: "Selecione o tipo de desconto.",
      });
    }
    if (!(v.discount_value > 0)) {
      ctx.addIssue({
        path: ["discount_value"],
        code: "custom",
        message: "Informe o valor do desconto.",
      });
    } else if (v.discount_type === "percentage" && v.discount_value > 100) {
      ctx.addIssue({
        path: ["discount_value"],
        code: "custom",
        message: "O percentual não pode passar de 100.",
      });
    } else if (v.discount_type === "value" && v.discount_value >= v.price) {
      ctx.addIssue({
        path: ["discount_value"],
        code: "custom",
        message: "O desconto deve ser menor que o preço.",
      });
    }
  });

type FormValues = z.infer<typeof schema>;

type Props = {
  product?: Product;
  onSuccess: () => void;
  onCancel: () => void;
};

export default function ProductForm({ product, onSuccess, onCancel }: Props) {
  const categories = useCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product?.name ?? "",
      category_id: product?.category?.id ?? 0,
      price: product?.price ?? 0,
      offer: product?.offer ?? false,
      discount_type: product?.discount_type ?? "",
      discount_value: product?.discount_value ?? 0,
      discount_expires_at: product?.discount_expires_at?.slice(0, 10) ?? "",
      description: product?.description ?? "",
      ingredients: (product?.ingredients ?? []).map((name) => ({ name })),
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "ingredients",
  });

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const imageUrl = previewUrl ?? product?.url;
  const saving =
    isSubmitting || createProduct.isPending || updateProduct.isPending;
  const saveError = createProduct.isError || updateProduct.isError;
  const offerOn = watch("offer");

  function chooseFile(selected?: File) {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      setFileError("Selecione um arquivo de imagem.");
      return;
    }
    setFile(selected);
    setFileError("");
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    chooseFile(event.dataTransfer.files[0]);
  }

  async function onSubmit(values: FormValues) {
    if (!product && !file) {
      setFileError("Adicione uma imagem do produto.");
      return;
    }
    const input = {
      ...values,
      ingredients: values.ingredients.map(({ name }) => name.trim()),
      file,
    };
    try {
      if (product) {
        await updateProduct.mutateAsync({ id: product.id, input });
      } else {
        await createProduct.mutateAsync(input);
      }
      onSuccess();
    } catch {
      // A mensagem de erro fica visível no formulário.
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="overflow-hidden rounded-xl border border-border bg-card font-body text-foreground shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-5 sm:px-8">
        <div>
          <h1 className="text-2xl font-semibold">
            {product ? "Editar produto" : "Adicionar produto"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {product
              ? "Atualize as informações do produto no catálogo."
              : "Preencha as informações para adicionar um produto ao catálogo."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving
              ? "Salvando…"
              : product
                ? "Salvar alterações"
                : "Salvar produto"}
          </Button>
        </div>
      </div>

      <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,1fr)]">
        <div className="space-y-8">
          <section className="space-y-5" aria-labelledby="basic-heading">
            <div>
              <h2 id="basic-heading" className="text-lg font-semibold">
                Informações básicas
              </h2>
              <p className="text-sm text-muted-foreground">
                Dados exibidos no catálogo e na página do produto.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <AdminInput
                label="Nome do produto"
                placeholder="Ex.: Hambúrguer artesanal"
                error={errors.name?.message}
                {...register("name")}
              />
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="product-category"
                  className="text-sm font-medium"
                >
                  Categoria
                </label>
                <Controller
                  name="category_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value > 0 ? String(field.value) : undefined}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <SelectTrigger
                        id="product-category"
                        aria-invalid={!!errors.category_id}
                      >
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        {(categories.data ?? []).map((category) => (
                          <SelectItem
                            key={category.id}
                            value={String(category.id)}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.category_id && (
                  <p className="text-xs text-destructive">
                    {errors.category_id.message}
                  </p>
                )}
                {categories.isError && (
                  <p className="text-xs text-destructive">
                    Não foi possível carregar as categorias.
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <AdminInput
                  label="Preço (R$)"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0"
                  error={errors.price?.message}
                  {...register("price", { valueAsNumber: true })}
                />
              </div>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-medium">Produto em oferta</h3>
                  <p className="text-xs text-muted-foreground">
                    Ative para aplicar um desconto neste produto.
                  </p>
                </div>
                <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                  <input
                    type="checkbox"
                    aria-label="Produto em oferta"
                    className="peer sr-only"
                    {...register("offer")}
                  />
                  <span className="h-6 w-11 rounded-full bg-input transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
                </label>
              </div>
              {offerOn && (
                <div className="mt-5 grid gap-5 sm:grid-cols-3">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="discount-type"
                      className="text-sm font-medium"
                    >
                      Tipo de desconto
                    </label>
                    <Controller
                      name="discount_type"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value || undefined}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            id="discount-type"
                            aria-invalid={!!errors.discount_type}
                          >
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="percentage">
                              Porcentagem (%)
                            </SelectItem>
                            <SelectItem value="value">Valor (R$)</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.discount_type && (
                      <p className="text-xs text-destructive">
                        {errors.discount_type.message}
                      </p>
                    )}
                  </div>
                  <AdminInput
                    label="Valor do desconto"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="0"
                    error={errors.discount_value?.message}
                    {...register("discount_value", { valueAsNumber: true })}
                  />
                  <AdminInput
                    label="Validade (opcional)"
                    type="date"
                    error={errors.discount_expires_at?.message}
                    {...register("discount_expires_at")}
                  />
                </div>
              )}
            </div>
          </section>

          <section
            className="space-y-5 border-t border-border pt-8"
            aria-labelledby="details-heading"
          >
            <div>
              <h2 id="details-heading" className="text-lg font-semibold">
                Descrição e ingredientes
              </h2>
              <p className="text-sm text-muted-foreground">
                Ajude o cliente a conhecer o produto antes de comprar.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="product-description"
                className="text-sm font-medium"
              >
                Descrição
              </label>
              <Textarea
                id="product-description"
                rows={5}
                placeholder="Descreva seu produto…"
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium">Ingredientes</h3>
                  <p className="text-xs text-muted-foreground">
                    Adicione um item por linha.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ name: "" })}
                >
                  <Plus size={16} /> Adicionar
                </Button>
              </div>
              {fields.length === 0 && (
                <p className="rounded-md border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                  Nenhum ingrediente adicionado.
                </p>
              )}
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-2">
                  <div className="flex-1">
                    <Input
                      aria-label={`Ingrediente ${index + 1}`}
                      placeholder="Ex.: Pão artesanal"
                      aria-invalid={!!errors.ingredients?.[index]?.name}
                      {...register(`ingredients.${index}.name`)}
                    />
                    {errors.ingredients?.[index]?.name && (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.ingredients[index]?.name?.message}
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remover ingrediente ${index + 1}`}
                    onClick={() => remove(index)}
                  >
                    <Trash size={18} />
                  </Button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5" aria-labelledby="image-heading">
          <div>
            <h2 id="image-heading" className="text-lg font-semibold">
              Imagem do produto
            </h2>
            <p className="text-sm text-muted-foreground">
              Escolha uma imagem que represente bem o produto.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-background p-4">
            {imageUrl ? (
              <div className="mb-4 overflow-hidden rounded-lg border border-border bg-secondary">
                <img
                  src={imageUrl}
                  alt={product?.name ?? "Prévia da imagem do produto"}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ) : (
              <div className="mb-4 flex aspect-[4/3] items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                <ImageSquare size={56} weight="thin" />
              </div>
            )}
            <label
              htmlFor="product-image"
              onDragOver={(event) => event.preventDefault()}
              onDrop={onDrop}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-input px-4 py-6 text-center transition-colors hover:bg-secondary"
            >
              <UploadSimple size={24} className="text-muted-foreground" />
              <span className="text-sm font-medium">
                Arraste uma imagem ou clique para escolher
              </span>
              <span className="text-xs text-muted-foreground">
                JPG, PNG ou WebP
              </span>
            </label>
            <input
              id="product-image"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                chooseFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            {file && (
              <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{file.name}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setFile(null)}
                >
                  Remover
                </Button>
              </div>
            )}
            {fileError && (
              <p className="mt-2 text-xs text-destructive">{fileError}</p>
            )}
          </div>
          {saveError && (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              Não foi possível salvar o produto. Tente novamente.
            </p>
          )}
        </aside>
      </div>
    </form>
  );
}
