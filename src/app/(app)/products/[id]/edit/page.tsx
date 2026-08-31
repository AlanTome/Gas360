import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { updateProduct } from "@/features/products/actions";
import { ProductForm } from "@/features/products/ProductForm";
import { getProductById } from "@/features/products/queries";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const productId = Number(id);
  const product = Number.isNaN(productId) ? undefined : await getProductById(productId);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/products" />
        <h1 className="text-2xl font-semibold">Editar produto</h1>
      </div>
      <ProductForm
        action={updateProduct.bind(null, productId)}
        product={product}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
