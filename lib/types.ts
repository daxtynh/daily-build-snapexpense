export interface Receipt {
  id: string;
  userId: string;
  imageUrl: string;
  merchant: string;
  amount: number;
  date: string;
  category: string;
  description: string;
  createdAt: string;
}

export interface ReceiptExtraction {
  merchant: string;
  amount: number;
  date: string;
  category: string;
  description: string;
}

export const CATEGORIES = [
  "Office Supplies",
  "Travel",
  "Meals & Entertainment",
  "Software & Subscriptions",
  "Equipment",
  "Marketing",
  "Professional Services",
  "Utilities",
  "Insurance",
  "Other",
] as const;

export type Category = typeof CATEGORIES[number];
