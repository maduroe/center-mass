import { addWeightEntry } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function WeightEntryForm() {
  return (
    <form action={addWeightEntry} className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="measuredOn">Date</Label>
          <Input
            id="measuredOn"
            name="measuredOn"
            type="date"
            defaultValue={today()}
            className="h-10"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="weightKg">Weight (kg)</Label>
          <Input
            id="weightKg"
            name="weightKg"
            type="number"
            min="0.1"
            max="500"
            step="0.1"
            inputMode="decimal"
            placeholder="80.5"
            className="h-10"
            required
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="note">
          Note <span className="font-normal text-muted-foreground">Optional</span>
        </Label>
        <Input
          id="note"
          name="note"
          type="text"
          maxLength={280}
          placeholder="After breakfast, post-workout, etc."
          className="h-10"
        />
      </div>

      <Button type="submit" size="lg" className="w-fit">
        Save weight
      </Button>
    </form>
  );
}
