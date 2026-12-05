import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import { listAdminOrders } from "@/lib/services/admin/adminOrderService";
import { AdminOrdersView } from "@/components/admin/AdminOrdersView";
import { ADMIN_ORDERS_QUERY_SCHEMA } from "@/lib/validation/admin";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPageSession();
  const sp = await searchParams;

  const rawQuery = {
    q: typeof sp.q === "string" ? sp.q : undefined,
    status: typeof sp.status === "string" ? sp.status : undefined,
    paymentStatus:
      typeof sp.paymentStatus === "string" ? sp.paymentStatus : undefined,
    fulfillmentMethod:
      typeof sp.fulfillmentMethod === "string"
        ? sp.fulfillmentMethod
        : undefined,
    dateFrom: typeof sp.dateFrom === "string" ? sp.dateFrom : undefined,
    dateTo: typeof sp.dateTo === "string" ? sp.dateTo : undefined,
    sort: typeof sp.sort === "string" ? sp.sort : undefined,
    page: typeof sp.page === "string" ? sp.page : undefined,
  };

  const parsed = ADMIN_ORDERS_QUERY_SCHEMA.safeParse(rawQuery);
  const effectiveFilters = parsed.success
    ? parsed.data
    : ADMIN_ORDERS_QUERY_SCHEMA.parse({});

  const initialData = await listAdminOrders(effectiveFilters);

  return (
    <AdminOrdersView
      initialData={initialData}
      initialFilters={{
        q: effectiveFilters.q,
        status: effectiveFilters.status,
        paymentStatus: effectiveFilters.paymentStatus,
        fulfillmentMethod: effectiveFilters.fulfillmentMethod,
        dateFrom: effectiveFilters.dateFrom,
        dateTo: effectiveFilters.dateTo,
        sort: effectiveFilters.sort,
        page: effectiveFilters.page,
      }}
    />
  );
}
