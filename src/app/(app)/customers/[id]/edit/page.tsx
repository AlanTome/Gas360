import { notFound } from "next/navigation";

import { BackButton } from "@/components/back-button";
import { updateCustomer } from "@/features/customers/actions";
import { CustomerForm } from "@/features/customers/CustomerForm";
import { getCustomerById } from "@/features/customers/queries";

type EditCustomerPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditCustomerPage({ params }: EditCustomerPageProps) {
  const { id } = await params;
  const customerId = Number(id);
  const customer = Number.isNaN(customerId) ? undefined : await getCustomerById(customerId);

  if (!customer) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center gap-2">
        <BackButton href="/customers" />
        <h1 className="text-2xl font-semibold">Editar cliente</h1>
      </div>
      <CustomerForm
        action={updateCustomer.bind(null, customerId)}
        customer={customer}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
