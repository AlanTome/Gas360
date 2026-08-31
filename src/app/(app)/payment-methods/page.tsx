import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PaymentMethodsTable } from "@/features/payments/PaymentMethodsTable";
import { getPaymentMethods } from "@/features/payments/queries";
import { getCurrentPermissionKeys } from "@/lib/require-permission";

export default async function PaymentMethodsPage() {
  const [paymentMethods, permissionKeys] = await Promise.all([
    getPaymentMethods(),
    getCurrentPermissionKeys(),
  ]);
  const canManageSensitive = permissionKeys.has("manage_sensitive");

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Formas de pagamento</h1>
        <Button nativeButton={false} render={<Link href="/payment-methods/new">Nova forma de pagamento</Link>} />
      </div>
      <Card className="p-4 shadow-sm">
        <PaymentMethodsTable paymentMethods={paymentMethods} canManageSensitive={canManageSensitive} />
      </Card>
    </div>
  );
}
