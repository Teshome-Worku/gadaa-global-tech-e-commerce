"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, AlertTriangle, ArrowDownRight, ArrowRight, Boxes, CheckCircle2, Clock3, Package, RefreshCw, ShoppingBag, XCircle } from "lucide-react";
import type { AuthenticatedStaffUser } from "@/lib/auth/adminAuth";
import type { AdminDashboardMetrics, AdminOrderTrendPoint } from "@/lib/services/admin/adminDashboardService";
import { formatEtbExact } from "@/lib/money";
import { getOrderStatusBadgeClasses, ORDER_STATUS_LABELS, type AdminOrderStatus } from "@/lib/orders/orderLifecycle";

type Range = "7" | "30" | "90" | "all";
const statusSegments = [
  { key: "pendingConfirmation", label: "Pending confirmation", color: "#f59e0b" },
  { key: "confirmed", label: "Confirmed", color: "#2563eb" },
  { key: "processing", label: "Processing", color: "#7c3aed" },
  { key: "readyOrOutForDelivery", label: "Ready / delivery", color: "#06b6d4" },
  { key: "completed", label: "Completed", color: "#10b981" },
  { key: "cancelled", label: "Cancelled", color: "#ef4444" },
] as const;

function OrderTrendChart({ points }: { points: AdminOrderTrendPoint[] }) {
  const normalized = points;
  const max = Math.max(1, ...normalized.map((point) => point.count));
  const maxOrderValue = Math.max(1, ...points.map((point) => Number(point.orderValue)));
  const coords = normalized.map((point, index) => ({
    ...point,
    x: normalized.length === 1 ? 390 : 44 + (index / (normalized.length - 1)) * 700,
    y: 178 - (point.count / max) * 142,
  }));
  const path = coords.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ");
  const area = coords.length ? `${path} L${coords[coords.length - 1].x},184 L${coords[0].x},184 Z` : "";
  const step = Math.max(1, Math.ceil(points.length / 5));
  return (
    <div>
      {points.length === 0 ? <div className="flex h-56 items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">No order activity in this period.</div> : <>
        <div className="relative h-56">
          <div className="absolute inset-0 flex flex-col justify-between pb-6 text-[11px] text-slate-400" aria-hidden="true">
            {[max, Math.round(max * .66), Math.round(max * .33), 0].map((value, i) => <div key={i} className="flex items-center gap-3"><span className="w-6 text-right tabular-nums">{value}</span><span className="h-px flex-1 border-t border-dashed border-slate-200" /></div>)}
          </div>
          <svg viewBox="0 0 780 200" preserveAspectRatio="none" className="absolute inset-0 h-[calc(100%-24px)] w-full overflow-visible" role="img" aria-label="Order count by date">
            <defs><linearGradient id="order-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity=".2"/><stop offset="100%" stopColor="#2563eb" stopOpacity="0"/></linearGradient></defs>
            {area && <path d={area} fill="url(#order-area)" />}
            {path && <path d={path} fill="none" stroke="#2563eb" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />}
            {coords.length < 35 && coords.map((point, i) => <circle key={`${point.date}-${i}`} cx={point.x} cy={point.y} r="3.5" fill="white" stroke="#2563eb" strokeWidth="2" vectorEffect="non-scaling-stroke"><title>{point.date}: {point.count} orders</title></circle>)}
          </svg>
        </div>
        <div className="ml-10 flex justify-between text-[11px] text-slate-500">
          {points.filter((_, i) => i % step === 0 || i === points.length - 1).map((point, i) => <span key={`${point.date}-${i}`}>{new Date(`${point.date}T12:00:00`).toLocaleDateString("en", { month: "short", day: "numeric" })}</span>)}
        </div>
        {points.length > 0 && <div className="mt-5 border-t border-slate-100 pt-4"><div className="mb-2 flex items-center justify-between"><p className="text-xs font-medium text-slate-600">Order value placed</p><p className="text-xs text-slate-400">ETB · not payments received</p></div><svg viewBox={`0 0 ${Math.max(1, points.length) * 8} 64`} preserveAspectRatio="none" className="h-14 w-full" role="img" aria-label="Order value by date in Ethiopian birr">{points.map((point, index) => { const height = Number(point.orderValue) / maxOrderValue * 54; return <rect key={`${point.date}-${index}`} x={index * 8 + 1} y={58 - height} width="5" height={Math.max(1, height)} rx="1.5" fill="#93c5fd"><title>{point.date}: {formatEtbExact(point.orderValue)} order value</title></rect>; })}</svg><p className="mt-1 text-[10px] text-slate-400">Daily order totals. Hover a bar for its date and value.</p></div>}
      </>}
    </div>
  );
}

export function AdminDashboardView({ user, metrics, initialTrend, forbidden }: { user: AuthenticatedStaffUser; metrics: AdminDashboardMetrics; initialTrend: AdminOrderTrendPoint[]; forbidden: boolean }) {
  const router = useRouter();
  const [range, setRange] = useState<Range>("30");
  const [trend, setTrend] = useState(initialTrend);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const total = metrics.orders.total;
  const segments = statusSegments.map((item) => ({ ...item, value: metrics.orders[item.key] }));
  let offset = 0;
  const stops = segments.map((item) => {
    const start = offset;
    offset += total ? (item.value / total) * 100 : 0;
    return `${item.color} ${start}% ${offset}%`;
  });
  const refresh = async (nextRange = range) => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/admin/dashboard?range=${nextRange}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not refresh analytics.");
      setTrend(result.trend); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not refresh analytics."); }
    finally { setLoading(false); }
  };
  const chooseRange = (value: Range) => { setRange(value); void refresh(value); };
  const kpis = [
    { label: "Total orders", value: total.toLocaleString(), icon: ShoppingBag, color: "text-blue-600 bg-blue-50", sub: "All order statuses", href: "/admin/orders" },
    { label: "Pending confirmation", value: metrics.orders.pendingConfirmation.toLocaleString(), icon: Clock3, color: "text-amber-600 bg-amber-50", sub: "Awaiting review", href: "/admin/orders?status=PENDING_CONFIRMATION" },
    { label: "Completed orders", value: metrics.orders.completed.toLocaleString(), icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50", sub: "Fulfilled orders", href: "/admin/orders?status=COMPLETED" },
    { label: "Total order value", value: formatEtbExact(metrics.orders.totalOrderValue), icon: Boxes, color: "text-violet-600 bg-violet-50", sub: "Placed order value · not payments received", href: "/admin/orders" },
  ];
  return <div className="space-y-6">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-medium text-blue-700">Operations overview</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Welcome back, {user.name.split(" ")[0]}</h1><p className="mt-1 text-sm text-slate-500">{new Date().toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} <span className="mx-1.5">·</span> Live data from your store</p></div>
      <div className="flex flex-wrap gap-2"><Link href="/admin/orders" className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"><Package className="h-4 w-4"/>Manage orders</Link><Link href="/admin/inventory" className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Boxes className="h-4 w-4"/>Inventory</Link></div>
    </header>
    {forbidden && <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Administrator privileges are required to access that section.</div>}
    {error && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
    <section aria-label="Order key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{kpis.map(({ label, value, icon: Icon, color, sub, href }) => <Link key={label} href={href} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900">{value}</p></div><span className={`rounded-lg p-2.5 ${color}`}><Icon className="h-5 w-5"/></span></div><p className="mt-3 text-xs text-slate-500">{sub}</p></Link>)}</section>
    <section className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
      <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><Activity className="h-4 w-4 text-blue-600"/><h2 className="font-semibold text-slate-900">Order activity</h2></div><p className="mt-1 text-xs text-slate-500">Orders created by day</p></div><div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">{(["7", "30", "90", "all"] as Range[]).map((value) => <button key={value} type="button" onClick={() => chooseRange(value)} className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${range === value ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>{value === "all" ? "All time" : `${value} days`}</button>)}</div></div>{loading ? <div className="h-56 animate-pulse rounded-lg bg-slate-100"/> : <OrderTrendChart points={trend}/>}<div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-blue-600"/>Orders placed</div></article>
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5"><h2 className="font-semibold text-slate-900">Order status</h2><p className="mt-1 text-xs text-slate-500">Current distribution across all orders</p></div><div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row"><div className="relative h-44 w-44 shrink-0 rounded-full" style={{ background: total ? `conic-gradient(${stops.join(",")})` : "#e2e8f0" }} role="img" aria-label={`Order status distribution for ${total} orders`}><div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-white"><span className="text-3xl font-bold text-slate-900">{total}</span><span className="text-xs text-slate-500">Total orders</span></div></div><ul className="w-full space-y-2">{segments.map((item) => <li key={item.key} className="flex items-center justify-between gap-3 text-xs"><span className="flex items-center gap-2 text-slate-600"><i className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }}/>{item.label}</span><span className="font-semibold tabular-nums text-slate-900">{item.value} <span className="font-normal text-slate-400">{total ? `${Math.round(item.value / total * 100)}%` : "0%"}</span></span></li>)}</ul></div></article>
    </section>
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Inventory health</h2><p className="mt-1 text-xs text-slate-500">Current product availability</p></div><Link href="/admin/inventory" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800">Manage inventory<ArrowRight className="h-4 w-4"/></Link></div><div className="grid grid-cols-2 gap-3 md:grid-cols-5">{[{label:"Total products",value:metrics.inventory.totalProducts,icon:Boxes,color:"text-blue-600"},{label:"In stock",value:metrics.inventory.inStockProducts,icon:CheckCircle2,color:"text-emerald-600"},{label:"Low stock",value:metrics.inventory.lowStockProducts,icon:AlertTriangle,color:"text-amber-600"},{label:"Out of stock",value:metrics.inventory.outOfStockProducts,icon:XCircle,color:"text-rose-600"},{label:"On request",value:metrics.inventory.onRequestProducts,icon:ArrowDownRight,color:"text-violet-600"}].map((item)=><div key={item.label} className="rounded-lg bg-slate-50 p-3"><item.icon className={`h-4 w-4 ${item.color}`}/><p className="mt-2 text-xs text-slate-500">{item.label}</p><p className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">{item.value}</p></div>)}</div></section>
    <section className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Recent orders</h2><p className="mt-1 text-xs text-slate-500">Latest customer activity</p></div><Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700">View all<ArrowRight className="h-4 w-4"/></Link></div>{metrics.recentOrders.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Order", "Customer", "Items", "Total", "Status", "Date"].map(x=><th key={x} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{metrics.recentOrders.map(order=><tr key={order.id} className="hover:bg-slate-50"><td className="px-4 py-3"><Link href={`/admin/orders/${order.id}`} className="font-mono text-xs font-semibold text-blue-700 hover:underline">{order.orderNumber}</Link></td><td className="px-4 py-3"><div className="font-medium text-slate-800">{order.customerName}</div><div className="text-xs text-slate-500">{order.customerPhone}</div></td><td className="px-4 py-3 text-slate-600">{order.itemCount}</td><td className="px-4 py-3 font-semibold text-slate-800">{formatEtbExact(order.total)}</td><td className="px-4 py-3"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusBadgeClasses(order.status as AdminOrderStatus)}`}>{ORDER_STATUS_LABELS[order.status as AdminOrderStatus]}</span></td><td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString("en", {month:"short",day:"numeric",year:"numeric"})}</td></tr>)}</tbody></table></div> : <div className="p-10 text-center text-sm text-slate-500">No orders have been placed yet.</div>}</article>
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Inventory alerts</h2><p className="mt-1 text-xs text-slate-500">Products needing attention</p></div><Link href="/admin/inventory?stockStatus=LOW_STOCK" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700">View inventory<ArrowRight className="h-4 w-4"/></Link></div>{metrics.attentionProducts.length ? <ul className="divide-y divide-slate-100">{metrics.attentionProducts.map(product=><li key={product.productId} className="flex items-center gap-3 px-4 py-3"><div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50"><Image src={product.imageUrl} alt="" fill sizes="44px" className="object-contain p-1"/></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{product.name}</p><p className="truncate text-xs text-slate-500">{product.sku} · {product.categoryName}</p></div><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${product.stockStatus === "OUT_OF_STOCK" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{product.stockStatus === "OUT_OF_STOCK" ? "Out of stock" : `${product.availableQuantity} left`}</span></li>)}</ul> : <div className="p-10 text-center"><CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500"/><p className="mt-2 text-sm font-medium text-slate-700">Stock levels look good</p><p className="mt-1 text-xs text-slate-500">No products currently need attention.</p></div>}</article>
    </section>
    <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500"><span>Signed in as {user.name} · {user.role}</span><button type="button" onClick={()=>void refresh()} disabled={loading} className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-blue-700 disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}/>Refresh data</button></div>
  </div>;
}
