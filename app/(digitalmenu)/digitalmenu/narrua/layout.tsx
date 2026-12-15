import EngagementTracker, { type MenuCategoryOutline } from './engagement-tracker';
import { NARRUA_MENU_CATEGORIES } from './menu-data';
import VisitTracker from './visit-tracker';

const MENU_OUTLINE: MenuCategoryOutline[] = NARRUA_MENU_CATEGORIES.map((category) => ({
  id: category.id,
  productIds: category.items.map((item) => item.id),
}));

export default function NarruaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <VisitTracker />
      <EngagementTracker categories={MENU_OUTLINE} />
    </>
  );
}
