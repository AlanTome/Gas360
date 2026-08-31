import { BackButton } from "@/components/back-button";
import { createProduct } from "@/features/products/actions";
import { ProductForm } from "@/features/products/ProductForm";

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/products" />
        <h1 className="text-2xl font-semibold">Novo produto</h1>
      </div>
      <ProductForm action={createProduct} submitLabel="Cadastrar produto" />
    </div>
  );
}
