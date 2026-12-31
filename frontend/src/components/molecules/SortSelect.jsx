import { Label } from "@/components/atoms/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/atoms/ui/select";
import { sortOptions } from "@/data/sortOptions";

export function SortSelect({ value, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <Label htmlFor="sort">Sort by</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="sort" className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          {Object.entries(sortOptions).map(([key, { label }]) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
