import { sql } from "@vercel/postgres";
import { Receipt } from "./types";

export async function createReceiptsTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS receipts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id VARCHAR(255) NOT NULL,
      image_url TEXT NOT NULL,
      merchant VARCHAR(255) NOT NULL,
      amount DECIMAL(10, 2) NOT NULL,
      date DATE NOT NULL,
      category VARCHAR(100) NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_receipts_user_id ON receipts(user_id)
  `;
}

export async function insertReceipt(receipt: Omit<Receipt, "id" | "createdAt">) {
  const result = await sql`
    INSERT INTO receipts (user_id, image_url, merchant, amount, date, category, description)
    VALUES (${receipt.userId}, ${receipt.imageUrl}, ${receipt.merchant}, ${receipt.amount}, ${receipt.date}, ${receipt.category}, ${receipt.description})
    RETURNING *
  `;
  return result.rows[0];
}

export async function getReceiptsByUser(userId: string) {
  const result = await sql`
    SELECT * FROM receipts
    WHERE user_id = ${userId}
    ORDER BY date DESC
  `;
  return result.rows as Receipt[];
}

export async function getReceiptById(id: string, userId: string) {
  const result = await sql`
    SELECT * FROM receipts
    WHERE id = ${id} AND user_id = ${userId}
  `;
  return result.rows[0] as Receipt | undefined;
}

export async function deleteReceipt(id: string, userId: string) {
  await sql`
    DELETE FROM receipts
    WHERE id = ${id} AND user_id = ${userId}
  `;
}

export async function updateReceipt(
  id: string,
  userId: string,
  updates: Partial<Pick<Receipt, "merchant" | "amount" | "date" | "category" | "description">>
) {
  const result = await sql`
    UPDATE receipts
    SET
      merchant = COALESCE(${updates.merchant}, merchant),
      amount = COALESCE(${updates.amount}, amount),
      date = COALESCE(${updates.date}, date),
      category = COALESCE(${updates.category}, category),
      description = COALESCE(${updates.description}, description)
    WHERE id = ${id} AND user_id = ${userId}
    RETURNING *
  `;
  return result.rows[0] as Receipt | undefined;
}

export async function getReceiptStats(userId: string) {
  const result = await sql`
    SELECT
      COUNT(*) as total_receipts,
      COALESCE(SUM(amount), 0) as total_amount,
      category,
      COALESCE(SUM(amount), 0) as category_total
    FROM receipts
    WHERE user_id = ${userId}
    GROUP BY category
    ORDER BY category_total DESC
  `;
  return result.rows;
}

export async function getReceiptCount(userId: string) {
  const result = await sql`
    SELECT COUNT(*) as count FROM receipts WHERE user_id = ${userId}
  `;
  return parseInt(result.rows[0].count);
}
