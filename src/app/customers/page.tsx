import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CustomersTable } from "@/features/customers/CustomersTable";
import { getCustomers } from "@/features/customers/queries";

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <Button nativeButton={false} render={<Link href="/customers/new">Novo cliente</Link>} />
      </div>
      <CustomersTable customers={customers} />
    </div>
  );
}
