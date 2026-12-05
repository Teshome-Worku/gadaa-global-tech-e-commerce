"use client";

import { useState, type KeyboardEvent } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Cpu,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import {
  type CatalogProduct,
  type ProductSpecifications,
  STORE_INFO,
} from "@/lib/types/catalog";

interface ProductTabsProps {
  product: CatalogProduct;
}

type TabId = "overview" | "specs" | "details" | "delivery";

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "specs", label: "Technical Specifications" },
  { id: "details", label: "Product Details" },
  { id: "delivery", label: "Delivery & Pickup Information" },
];

const SPEC_LABELS: {
  key: keyof ProductSpecifications;
  label: string;
  mono?: boolean;
}[] = [
  { key: "processor", label: "Processor / Chipset" },
  { key: "ram", label: "Memory (RAM)", mono: true },
  { key: "storage", label: "Storage Capacity", mono: true },
  { key: "screenSize", label: "Display Size", mono: true },
  { key: "graphics", label: "Graphics" },
  { key: "os", label: "Operating System" },
  { key: "camera", label: "Camera System" },
  { key: "battery", label: "Battery Capacity", mono: true },
  { key: "cameraType", label: "Camera Body Type" },
  { key: "resolution", label: "Sensor Resolution", mono: true },
  { key: "sensorType", label: "Sensor Format" },
  { key: "printerType", label: "Printer / Copier Class" },
  { key: "printTech", label: "Print Technology" },
  { key: "colorMode", label: "Output Mode" },
  { key: "accessoryType", label: "Accessory Category" },
  { key: "connectivity", label: "Connectivity / Ports" },
  { key: "color", label: "Color / Finish" },
];

export function ProductTabs({ product }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const specRows = SPEC_LABELS.flatMap(({ key, label, mono }) => {
    const value = product.specifications[key];
    return value ? [{ key, label, value, mono }] : [];
  });

  const highlightParts = product.shortSpecifications
    .split("•")
    .map((part) => part.trim())
    .filter(Boolean);

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = TABS[(index + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const prev = TABS[(index - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  };

  return (
    <section
      aria-label="Product specifications and fulfillment details"
      className="rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
    >
      {/* Accessible Tab Bar */}
      <div
        role="tablist"
        aria-label="Product information tabs"
        className="flex items-center overflow-x-auto no-scrollbar border-b border-light-outline-variant bg-light-surface-container-low px-2 sm:px-4"
      >
        {TABS.map((tab, index) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative shrink-0 px-3.5 sm:px-5 py-3.5 font-label text-label-md sm:text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                isSelected
                  ? "text-light-secondary"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <span>{tab.label}</span>
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-0.5 bg-light-secondary rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="p-5 sm:p-6 md:p-8">
        {activeTab === "overview" && (
          <div
            id="panel-overview"
            role="tabpanel"
            aria-labelledby="tab-overview"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Product Overview
                </h2>
              </div>
              <p className="font-body text-body-lg text-light-on-surface leading-relaxed">
                {product.description}
              </p>

              {highlightParts.length > 0 && (
                <div className="pt-2">
                  <p className="font-label text-label-md text-light-on-surface-variant mb-2.5">
                    Key Configuration Highlights
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {highlightParts.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 rounded-sm border border-light-surface-container bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-success shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5 flex flex-col gap-3">
              <h3 className="font-title text-title-md text-light-on-surface">
                Quick Summary
              </h3>
              <dl className="divide-y divide-light-outline-variant/60 text-body-md">
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-light-on-surface-variant">Brand</dt>
                  <dd className="font-label text-label-lg text-light-on-surface">
                    {product.brand}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-light-on-surface-variant">Condition</dt>
                  <dd className="font-label text-label-lg text-light-on-surface">
                    {product.condition}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-light-on-surface-variant">Category</dt>
                  <dd className="font-label text-label-lg text-light-on-surface">
                    {product.categoryLabel}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-light-on-surface-variant">SKU</dt>
                  <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {product.sku}
                  </dd>
                </div>
                <div className="pt-2 flex items-center justify-between gap-4">
                  <dt className="text-light-on-surface-variant">Status</dt>
                  <dd className="font-label text-label-lg text-light-on-surface">
                    {product.availability}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {activeTab === "specs" && (
          <div
            id="panel-specs"
            role="tabpanel"
            aria-labelledby="tab-specs"
            className="flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-light-secondary" aria-hidden="true" />
              <h2 className="font-title text-title-lg text-light-on-surface">
                Technical Specifications
              </h2>
            </div>

            {specRows.length > 0 ? (
              <div className="overflow-hidden rounded border border-light-outline-variant">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-light-outline-variant">
                    {specRows.map((row, idx) => (
                      <tr
                        key={row.key}
                        className={
                          idx % 2 === 0
                            ? "bg-light-surface-container-low/70"
                            : "bg-light-surface-container-lowest"
                        }
                      >
                        <th
                          scope="row"
                          className="w-2/5 sm:w-1/3 px-4 py-3 font-label text-label-md text-light-on-surface-variant align-top"
                        >
                          {row.label}
                        </th>
                        <td
                          className={`px-4 py-3 text-light-on-surface align-top ${
                            row.mono
                              ? "font-mono text-mono-sm tabular-nums"
                              : "font-body text-body-md"
                          }`}
                        >
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant">
                {product.shortSpecifications}
              </p>
            )}
          </div>
        )}

        {activeTab === "details" && (
          <div
            id="panel-details"
            role="tabpanel"
            aria-labelledby="tab-details"
            className="flex flex-col gap-5"
          >
            <div className="flex items-center gap-2">
              <ClipboardList
                className="w-4 h-4 text-light-secondary"
                aria-hidden="true"
              />
              <h2 className="font-title text-title-lg text-light-on-surface">
                Product Record &amp; Tags
              </h2>
            </div>

            <div className="overflow-hidden rounded border border-light-outline-variant">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-light-outline-variant">
                  <tr className="bg-light-surface-container-low/70">
                    <th
                      scope="row"
                      className="w-2/5 sm:w-1/3 px-4 py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Full Model Name
                    </th>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {product.name}
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="px-4 py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Catalog SKU
                    </th>
                    <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-light-on-surface">
                      {product.sku}
                    </td>
                  </tr>
                  <tr className="bg-light-surface-container-low/70">
                    <th
                      scope="row"
                      className="px-4 py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Condition Grade
                    </th>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {product.condition}
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="px-4 py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Department
                    </th>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {product.categoryLabel}
                    </td>
                  </tr>
                  <tr className="bg-light-surface-container-low/70">
                    <th
                      scope="row"
                      className="px-4 py-3 font-label text-label-md text-light-on-surface-variant"
                    >
                      Availability Status
                    </th>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {product.availability}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {product.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-md text-light-on-surface-variant mr-1">
                  Tags:
                </span>
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <p className="font-body text-body-sm text-light-on-surface-variant">
              Note: Product specifications, SKU identifiers, and ETB pricing on
              this page represent illustrative catalog demonstration entries for
              Gadaa Global Technologies and are subject to real-time in-store
              verification.
            </p>
          </div>
        )}

        {activeTab === "delivery" && (
          <div
            id="panel-delivery"
            role="tabpanel"
            aria-labelledby="tab-delivery"
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <MapPin
                  className="w-5 h-5 text-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-title text-title-md text-light-on-surface">
                  Bole Showroom Store Pickup
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Inspect hardware configurations in person and complete your
                purchase directly at our Addis Ababa showroom:
              </p>
              <p className="font-label text-label-lg text-light-on-surface">
                {STORE_INFO.address}
              </p>
              <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant pt-1">
                <ShieldCheck
                  className="w-4 h-4 text-success shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Device inspection and spec confirmation available prior to pickup.
                </span>
              </div>
            </div>

            <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <MessageCircle
                  className="w-5 h-5 text-whatsapp shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-title text-title-md text-light-on-surface">
                  Local Dispatch &amp; Order Coordination
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Delivery logistics, corporate invoicing, and Addis Ababa dispatch
                availability depend on stock location and order volume. Contact
                our team directly before ordering:
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="tel:+251900011333"
                  className="inline-flex items-center gap-1.5 font-mono text-mono-sm tabular-nums text-light-secondary hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>0900 011 333</span>
                </a>
                <a
                  href="tel:+251917669119"
                  className="inline-flex items-center gap-1.5 font-mono text-mono-sm tabular-nums text-light-secondary hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>0917 669 119</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
