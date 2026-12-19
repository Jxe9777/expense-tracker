import {
  Package,
  Plane,
  Receipt,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { CATEGORY_META } from '../../lib/constants';
import type { ExpenseCategory } from '../../types/expense';

const CATEGORY_ICONS: Record<ExpenseCategory, typeof Utensils> = {
  Food: Utensils,
  Travel: Plane,
  Bills: Receipt,
  Shopping: ShoppingBag,
  Other: Package,
};

interface CategoryBadgeProps {
  category: ExpenseCategory;
  showIcon?: boolean;
}

export function CategoryBadge({ category, showIcon = true }: CategoryBadgeProps) {
  const meta = CATEGORY_META[category];
  const Icon = CATEGORY_ICONS[category];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide ring-1 ring-inset ${meta.badgeClass}`}
    >
      {showIcon && <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />}
      <span>{meta.label}</span>
    </span>
  );
}
