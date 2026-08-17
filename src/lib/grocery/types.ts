export interface GroceryList {
  id: string;
  name: string;
  is_template: boolean;
  created_at: string;
}

export interface GroceryItem {
  id: string;
  list_id: string;
  name: string;
  quantity: string | null;
  category: string | null;
  checked: boolean;
}

export const CATEGORY_SUGGESTIONS = [
  "Produce",
  "Dairy",
  "Meat",
  "Bakery",
  "Frozen",
  "Pantry",
  "Household",
  "Other",
] as const;