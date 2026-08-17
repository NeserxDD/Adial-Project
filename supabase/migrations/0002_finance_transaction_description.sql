-- Transactions gain a description so bill payments and manual entries
-- are readable in the history ("Rent -$1,200" instead of "Bills -$1,200").
alter table public.transactions add column description text;