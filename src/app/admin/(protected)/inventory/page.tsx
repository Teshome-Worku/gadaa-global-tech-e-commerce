import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import {
  listAdminInventory,
  listStockMovements,
} from "@/lib/services/admin/adminInventoryService";
import { AdminInventoryView } from "@/components/admin/AdminInventoryView";
import { ADMIN_INVENTORY_QUERY_SCHEMA } from "@/lib/validation/admin";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [session, sp] = await Promise.all([
    requireAdminPageSession(),
    searchParams,
  ]);

  const rawQuery = {
    q: typeof sp.q === "string" ? sp.q : undefined,
    category: typeof sp.category === "string" ? sp.category : undefined,
    stockStatus:
      typeof sp.stockStatus === "string" ? sp.stockStatus : undefined,
    sort: typeof sp.sort === "string" ? sp.sort : undefined,
    page: typeof sp.page === "string" ? sp.page : undefined,
  };

  const parsed = ADMIN_INVENTORY_QUERY_SCHEMA.safeParse(rawQuery);
  const effective = parsed.success
    ? parsed.data
    : ADMIN_INVENTORY_QUERY_SCHEMA.parse({});

  const [initialInventory, initialMovements] = await Promise.all([
    listAdminInventory(effective),
    listStockMovements({ page: 1, limit: 20 }),
  ]);

  return (
    <AdminInventoryView
      userRole={session.user.role}
      initialInventory={initialInventory}
      initialMovements={initialMovements}
      initialFilters={{
        q: effective.q,
        category: effective.category,
        stockStatus: effective.stockStatus,
        sort: effective.sort,
        page: effective.page,
      }}
    />
  );
}
