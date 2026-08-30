import { createPaymentMethod } from "@/features/payments/actions";
import { PaymentMethodForm } from "@/features/payments/PaymentMethodForm";

export default function NewPaymentMethodPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Nova forma de pagamento</h1>
      <PaymentMethodForm action={createPaymentMethod} submitLabel="Cadastrar" />
    </div>
  );
}
