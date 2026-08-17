export interface List {
  id: string;
  name: string;
  is_template: boolean;
  created_at: string;
}

export interface ListItem {
  id: string;
  list_id: string;
  name: string;
  quantity: string | null;
  category: string | null;
  checked: boolean;
}

export const CATEGORY_SUGGESTIONS = [
  "Food",
  "To-pack",
  "Errands",
  "Books",
  "Gifts",
  "Ideas",
  "To-do",
  "Other",
] as const;