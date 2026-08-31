import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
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
      <div className="flex items-center gap-2">
        <BackButton href="/payment-methods" />
        <h1 className="text-2xl font-semibold">Editar forma de pagamento</h1>
      </div>
      <PaymentMethodForm
        action={updatePaymentMethod.bind(null, paymentMethodId)}
        paymentMethod={paymentMethod}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
