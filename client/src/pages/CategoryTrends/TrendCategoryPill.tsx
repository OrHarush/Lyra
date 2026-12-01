import CategoryPill from '@/components/features/categories/CategoryPill';
import TrendArrow from '@/components/features/categoryTrends/TrendArrow';
import { TrendPill } from '@/pages/CategoryTrends/useCategoryTrendsPage';

interface TrendCategoryPillProps {
  pill: TrendPill;
  isSelected: boolean;
  onSelect: (categoryId: string) => void;
}

const PILL_NAME_MAX_WIDTH = 120;

const TrendCategoryPill = ({ pill, isSelected, onSelect }: TrendCategoryPillProps) => (
  <CategoryPill
    name={pill.name}
    color={pill.color}
    icon={pill.icon}
    size="small"
    isSelected={isSelected}
    aria-pressed={isSelected}
    nameMaxWidth={PILL_NAME_MAX_WIDTH}
    endAdornment={<TrendArrow delta={pill.delta} />}
    onClick={() => onSelect(pill.id)}
  />
);

export default TrendCategoryPill;
