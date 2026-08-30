import { createProduct } from "@/features/products/actions";
import { ProductForm } from "@/features/products/ProductForm";

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Novo produto</h1>
      <ProductForm action={createProduct} submitLabel="Cadastrar produto" />
    </div>
  );
}
