import { NextResponse } from "next/server";
import { createReceiptsTable } from "@/lib/db";

export async function GET() {
  try {
    await createReceiptsTable();
    return NextResponse.json({ success: true, message: "Database initialized" });
  } catch (error) {
    console.error("Error initializing database:", error);
    return NextResponse.json(
      { error: "Failed to initialize database" },
      { status: 500 }
    );
  }
}
