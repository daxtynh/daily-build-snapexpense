import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { insertReceipt, getReceiptsByUser, getReceiptCount } from "@/lib/db";
import { extractReceiptData } from "@/lib/openai";

const FREE_LIMIT = 10;

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const receipts = await getReceiptsByUser(userId);
    return NextResponse.json({ receipts });
  } catch (error) {
    console.error("Error fetching receipts:", error);
    return NextResponse.json(
      { error: "Failed to fetch receipts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Check receipt limit for free users
    const count = await getReceiptCount(userId);
    // TODO: Check if user is pro via Stripe subscription
    const isPro = false;

    if (!isPro && count >= FREE_LIMIT) {
      return NextResponse.json(
        {
          error: "Free limit reached",
          message: `You've reached the free limit of ${FREE_LIMIT} receipts. Upgrade to Pro for unlimited receipts.`,
        },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("receipt") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const mimeType = file.type || "image/jpeg";
    const dataUrl = `data:${mimeType};base64,${base64}`;

    // Extract data using AI
    const extractedData = await extractReceiptData(base64);

    // Store the image as base64 (in production, use Vercel Blob)
    const receipt = await insertReceipt({
      userId,
      imageUrl: dataUrl,
      merchant: extractedData.merchant,
      amount: extractedData.amount,
      date: extractedData.date,
      category: extractedData.category,
      description: extractedData.description,
    });

    return NextResponse.json({ receipt, extracted: extractedData });
  } catch (error) {
    console.error("Error processing receipt:", error);
    return NextResponse.json(
      { error: "Failed to process receipt" },
      { status: 500 }
    );
  }
}
