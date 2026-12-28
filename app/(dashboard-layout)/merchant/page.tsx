"use client";

import { useState } from "react";
import Link from "next/link";
import {
  getProducts,
  updateInventory,
  markCollected,
  resetDemo,
} from "@/lib/demo-store";
import { useDemoState } from "@/hooks/use-demo-state";
import { predictSurplus } from "@/lib/prediction";
import { getForecastContext } from "@/lib/prediction/context";
import type { Product } from "@/types/foodrescue";

// Identifies the saved inputs, so a notice disappears once they change.
function inventoryKey(product: Product) {
  return JSON.stringify([product.currentStock, getForecastContext(product)]);
}

function clockTime() {
  return new Date().toLocaleTimeString("en-MY");
}

export default function MerchantPage() {
  const { products, offers, reservations, error: loadError, loading, refresh } = useDemoState();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<{ key: string; at: string } | null>(null);
  const [resetAt, setResetAt] = useState("");
  // Remounts the form on reset so unsaved edits are discarded too.
  const [resetCount, setResetCount] = useState(0);

  function handleStockUpdate(
    productId: string,
    form: HTMLFormElement
  ) {
    setSaved(null);
    setResetAt("");
    try {
      const formData = new FormData(form);
      const value = String(formData.get("stock") ?? "").trim();

      if (value === "") {
        throw new Error("Enter a stock quantity.");
      }

      const sales = String(formData.get("salesSoFar") ?? "").trim();
      if (!sales) throw new Error("Enter sales so far.");
      updateInventory(productId, Number(value), {
        date: String(formData.get("date") ?? ""),
        time: String(formData.get("time") ?? ""),
        salesSoFar: Number(sales),
      });

      refresh();
      const product = getProducts().find((item) => item.id === productId);
      if (product) setSaved({ key: inventoryKey(product), at: clockTime() });
      setError("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Cannot update stock."
      );
    }
  }

  function handleConfirmPickup(reservationId: string) {
    try {
      markCollected(reservationId);

      refresh();
      setError("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Cannot confirm pickup."
      );
    }
  }

  function handleResetDemo() {
    try {
      resetDemo();

      refresh();
      setSaved(null);
      setResetCount((count) => count + 1);
      setResetAt(clockTime());
      setError("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Cannot reset demo."
      );
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Merchant Dashboard</h1>

      <nav className="flex flex-wrap gap-4">
        <Link href="/merchant/predictions" className="underline">
          Predictions
        </Link>

        <Link href="/merchant/recommendations" className="underline">
          Recommendations
        </Link>

        <Link href="/rescue" className="underline">
          Resident view
        </Link>
      </nav>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleResetDemo}
          className="rounded-md border px-4 py-2 hover:bg-muted"
        >
          Reset demo
        </button>
        {resetAt && offers.length === 0 && (
          <p role="status" className="text-sm font-medium text-emerald-800">
            Demo reset at {resetAt}. Offers and reservations cleared.
          </p>
        )}
      </div>

      {(error || loadError) && (
        <p role="alert" className="text-destructive">
          {error || loadError}
        </p>
      )}

      {loading && <p>Loading inventory...</p>}
      {/* Inventory */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Inventory</h2>

        {products.map((product) => {
          const context = getForecastContext(product);
          const productKey = inventoryKey(product);
          const hasPublishedOffer = offers.some(
            (offer) => offer.productId === product.id
          );

          return (
            <div key={product.id} className="rounded-lg border p-4">
              <h3 className="font-semibold">{product.name}</h3>
              <p>Stock: {product.currentStock}</p>
              <p>Price: RM{product.originalPrice.toFixed(2)}</p>

              {hasPublishedOffer && (
                <p className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                  Inventory is locked because an offer is published. Use Reset demo to edit it again.
                </p>
              )}

              <form
                key={`${resetCount}-${productKey}`}
                className="mt-3 flex flex-wrap items-end gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleStockUpdate(product.id, event.currentTarget);
                }}
              >
                <label className="space-y-1 text-sm">Current stock
                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={product.currentStock}
                  disabled={hasPublishedOffer}
                  aria-label={`Stock for ${product.name}`}
                  className="block w-28 rounded-md border px-3 py-2 disabled:opacity-50"
                />
                </label>
                <label className="space-y-1 text-sm">Sales so far
                  <input name="salesSoFar" aria-label="Sales so far" type="number" min="0" step="1" required defaultValue={context.salesSoFar} disabled={hasPublishedOffer} className="block w-28 rounded-md border px-3 py-2 disabled:opacity-50" />
                </label>
                <label className="space-y-1 text-sm">Demo date
                  <input name="date" aria-label="Demo date" type="date" required defaultValue={context.date} disabled={hasPublishedOffer} className="block rounded-md border px-3 py-2 disabled:opacity-50" />
                </label>
                <label className="space-y-1 text-sm">Demo time
                  <select name="time" aria-label="Demo time" defaultValue={context.time} disabled={hasPublishedOffer} className="block rounded-md border px-3 py-2 disabled:opacity-50">
                    {["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"].map((time) => <option key={time} value={time}>{time}</option>)}
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={hasPublishedOffer}
                  className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save inventory
                </button>
              </form>
              {!hasPublishedOffer && saved?.key === productKey && (
                <p role="status" className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950">
                  <strong>Inventory saved at {saved.at}.</strong>{" "}
                  Forecast: {predictSurplus(product).predictedUnsold} likely leftovers from {product.currentStock} in stock.{" "}
                  <Link href="/merchant/predictions" className="font-semibold underline">View prediction</Link>
                </p>
              )}
              <p className="mt-2 text-sm text-muted-foreground">The trained forecast uses sales so far, weekday and time until closing. These are demo inputs, not live transactions. Closing time: 21:00.</p>

              <Link href="/merchant/recommendations" className="mt-3 inline-block rounded-md border px-4 py-2">
                Review rescue recommendation →
              </Link>
              <p className="mt-2 text-sm text-muted-foreground">
                Publish from Recommendations so the offer follows the current stock and prediction.
              </p>
            </div>
          );
        })}
      </section>

      {/* Offers */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Published offers</h2>

        {offers.length === 0 && (
          <p className="text-muted-foreground">
            No offers published yet.
          </p>
        )}

        {offers.map((offer) => (
          <div key={offer.id} className="rounded-lg border p-4">
            <h3 className="font-semibold">{offer.productName}</h3>

            <p>
              RM{offer.originalPrice.toFixed(2)} →{" "}
              RM{offer.discountedPrice.toFixed(2)}
            </p>

            <p>Available: {offer.quantityRemaining}</p>
            <p>Pickup before: {offer.pickupDeadline}</p>

            <Link href="/rescue" className="mt-3 inline-block underline">View resident offer</Link>
          </div>
        ))}
      </section>

      {/* Reservations */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Reservations</h2>

        {reservations.length === 0 && (
          <p className="text-muted-foreground">
            No reservations yet.
          </p>
        )}

        {reservations.map((reservation) => {
          const offer = offers.find(
            (offer) => offer.id === reservation.offerId
          );

          return (
            <div
              key={reservation.id}
              className="rounded-lg border p-4"
            >
              <h3 className="font-semibold">
                {offer?.productName ?? "Unknown offer"}
              </h3>

              <p>Quantity: {reservation.quantity}</p>
              <p className="capitalize">
                Status: {reservation.status}
              </p>

              <button
                type="button"
                onClick={() => handleConfirmPickup(reservation.id)}
                disabled={reservation.status !== "reserved"}
                className="mt-3 rounded-md border px-4 py-2 disabled:opacity-50"
              >
                Confirm pickup
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
