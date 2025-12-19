import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getReceiptsByUser } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "csv";

  try {
    const receipts = await getReceiptsByUser(userId);

    if (format === "csv") {
      const headers = ["Date", "Merchant", "Amount", "Category", "Description"];
      const rows = receipts.map((r) => [
        r.date,
        `"${r.merchant.replace(/"/g, '""')}"`,
        r.amount,
        r.category,
        `"${(r.description || "").replace(/"/g, '""')}"`,
      ]);

      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join(
        "\n"
      );

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="receipts-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }

    if (format === "json") {
      const data = receipts.map((r) => ({
        date: r.date,
        merchant: r.merchant,
        amount: r.amount,
        category: r.category,
        description: r.description,
      }));

      return new NextResponse(JSON.stringify(data, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="receipts-${new Date().toISOString().split("T")[0]}.json"`,
        },
      });
    }

    return NextResponse.json({ error: "Invalid format" }, { status: 400 });
  } catch (error) {
    console.error("Error exporting receipts:", error);
    return NextResponse.json(
      { error: "Failed to export receipts" },
      { status: 500 }
    );
  }
}
