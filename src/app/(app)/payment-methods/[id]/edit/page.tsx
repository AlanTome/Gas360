import { notFound } from "next/navigation";

import { updatePaymentMethod } from "@/features/payments/actions";
import { PaymentMethodForm } from "@/features/payments/PaymentMethodForm";
import { getPaymentMethodById } from "@/features/payments/queries";

type EditPaymentMethodPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPaymentMethodPage({ params }: EditPaymentMethodPageProps) {
  const { id } = await params;
  const paymentMethodId = Number(id);
  const paymentMethod = Number.isNaN(paymentMethodId)
    ? undefined
    : await getPaymentMethodById(paymentMethodId);

  if (!paymentMethod) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Editar forma de pagamento</h1>
      <PaymentMethodForm
        action={updatePaymentMethod.bind(null, paymentMethodId)}
        paymentMethod={paymentMethod}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
