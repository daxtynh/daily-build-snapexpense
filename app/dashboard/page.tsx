"use client";

import { useState, useEffect, useCallback } from "react";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { CATEGORIES } from "@/lib/types";

interface Receipt {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  category: string;
  description: string;
  imageUrl: string;
}

export default function Dashboard() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Receipt>>({});

  const fetchReceipts = useCallback(async () => {
    try {
      const res = await fetch("/api/receipts");
      const data = await res.json();
      if (data.receipts) {
        setReceipts(data.receipts);
      }
    } catch {
      setError("Failed to load receipts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("receipt", file);

    try {
      const res = await fetch("/api/receipts", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.error);
        return;
      }

      await fetchReceipts();
    } catch {
      setError("Failed to upload receipt");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this receipt?")) return;

    try {
      await fetch(`/api/receipts/${id}`, { method: "DELETE" });
      setReceipts(receipts.filter((r) => r.id !== id));
    } catch {
      setError("Failed to delete receipt");
    }
  };

  const handleEdit = (receipt: Receipt) => {
    setEditingId(receipt.id);
    setEditForm({
      merchant: receipt.merchant,
      amount: receipt.amount,
      date: receipt.date,
      category: receipt.category,
      description: receipt.description,
    });
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;

    try {
      const res = await fetch(`/api/receipts/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (res.ok) {
        await fetchReceipts();
        setEditingId(null);
      }
    } catch {
      setError("Failed to update receipt");
    }
  };

  const handleExport = async (format: "csv" | "json") => {
    window.location.href = `/api/export?format=${format}`;
  };

  const handleUpgrade = async () => {
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Failed to start checkout");
    }
  };

  const filteredReceipts =
    filterCategory === "all"
      ? receipts
      : receipts.filter((r) => r.category === filterCategory);

  const totalAmount = filteredReceipts.reduce((sum, r) => sum + Number(r.amount), 0);

  const categoryTotals = receipts.reduce(
    (acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + Number(r.amount);
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            SnapExpense
          </Link>
          <div className="flex items-center gap-4">
            <button
              onClick={handleUpgrade}
              className="px-4 py-2 text-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 transition"
            >
              Upgrade to Pro
            </button>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total Receipts
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {receipts.length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {receipts.length >= 10 && (
                <span className="text-orange-500">Free limit: 10</span>
              )}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total Amount
            </div>
            <div className="text-3xl font-bold text-green-600">
              ${totalAmount.toFixed(2)}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Categories
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {Object.keys(categoryTotals).length}
            </div>
          </div>
        </div>

        {/* Upload & Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <label
                className={`px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition flex items-center gap-2 ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {uploading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    Upload Receipt
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleExport("csv")}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition text-gray-700 dark:text-gray-300"
              >
                Export CSV
              </button>
              <button
                onClick={() => handleExport("json")}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition text-gray-700 dark:text-gray-300"
              >
                Export JSON
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg">
              {error}
              {error.includes("Free limit") && (
                <button
                  onClick={handleUpgrade}
                  className="ml-2 underline font-semibold"
                >
                  Upgrade now
                </button>
              )}
            </div>
          )}
        </div>

        {/* Category Summary */}
        {Object.keys(categoryTotals).length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow mb-8">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              Spending by Category
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(categoryTotals)
                .sort((a, b) => b[1] - a[1])
                .map(([category, total]) => (
                  <div
                    key={category}
                    className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {category}
                    </div>
                    <div className="text-lg font-semibold text-gray-900 dark:text-white">
                      ${total.toFixed(2)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Receipts List */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Receipts ({filteredReceipts.length})
            </h3>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Loading...</div>
          ) : filteredReceipts.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <svg
                className="w-16 h-16 mx-auto mb-4 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p>No receipts yet. Upload your first one!</p>
            </div>
          ) : (
            <div className="divide-y dark:divide-gray-700">
              {filteredReceipts.map((receipt) => (
                <div
                  key={receipt.id}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
                >
                  {editingId === receipt.id ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <input
                          type="text"
                          value={editForm.merchant || ""}
                          onChange={(e) =>
                            setEditForm({ ...editForm, merchant: e.target.value })
                          }
                          placeholder="Merchant"
                          className="px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={editForm.amount || ""}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              amount: parseFloat(e.target.value),
                            })
                          }
                          placeholder="Amount"
                          className="px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                        />
                        <input
                          type="date"
                          value={editForm.date || ""}
                          onChange={(e) =>
                            setEditForm({ ...editForm, date: e.target.value })
                          }
                          className="px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                        />
                        <select
                          value={editForm.category || ""}
                          onChange={(e) =>
                            setEditForm({ ...editForm, category: e.target.value })
                          }
                          className="px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleSaveEdit}
                          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-4 py-2 border rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      {receipt.imageUrl && (
                        <img
                          src={receipt.imageUrl}
                          alt="Receipt"
                          className="w-16 h-20 object-cover rounded"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white truncate">
                            {receipt.merchant}
                          </span>
                          <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                            {receipt.category}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(receipt.date).toLocaleDateString()} •{" "}
                          {receipt.description}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-green-600">
                          ${Number(receipt.amount).toFixed(2)}
                        </div>
                        <div className="flex gap-2 mt-1">
                          <button
                            onClick={() => handleEdit(receipt)}
                            className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(receipt.id)}
                            className="text-sm text-red-500 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
