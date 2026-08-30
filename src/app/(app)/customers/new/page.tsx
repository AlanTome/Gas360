import { createCustomer } from "@/features/customers/actions";
import { CustomerForm } from "@/features/customers/CustomerForm";

export default function NewCustomerPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Novo cliente</h1>
      <CustomerForm action={createCustomer} submitLabel="Cadastrar cliente" />
    </div>
  );
}
