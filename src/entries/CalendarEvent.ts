import { BaseEntry } from "@/entries/BaseEntry.ts";

export class CalendarEvent extends BaseEntry {
  constructor(
    public readonly uid: string,
    public readonly summary: string,
    public override readonly startDate: Date,
    public override readonly endDate: Date,
    public readonly location?: string,
    public readonly description?: string,
    public readonly color?: string,
    public readonly isRecurringInstance: boolean = false,
  ) {
    super(uid, summary, startDate, endDate);
  }
}
