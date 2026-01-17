import { BaseEntry } from "@/entries/BaseEntry.ts";

export class Task extends BaseEntry {
  constructor(
    public override readonly id: string,
    public override readonly title: string,
    public override readonly startDate: Date,
  ) {
    super(id, title, startDate);
  }
}
