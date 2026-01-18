export abstract class BaseEntry {
  protected constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly startDate: Date,
    public readonly endDate?: Date,
  ) {}

  isDayEvent(): boolean {
    const isStartAtMidnight =
      this.startDate.getHours() === 0 &&
      this.startDate.getMinutes() === 0 &&
      this.startDate.getSeconds() === 0 &&
      this.startDate.getMilliseconds() === 0;

    if (!this.endDate) {
      return isStartAtMidnight;
    }

    const isEndAtMidnight =
      this.endDate.getHours() === 0 &&
      this.endDate.getMinutes() === 0 &&
      this.endDate.getSeconds() === 0 &&
      this.endDate.getMilliseconds() === 0;

    return isStartAtMidnight && isEndAtMidnight;
  }

  isAllDayEvent(): boolean {
    return this.endDate !== undefined && this.isDayEvent();
  }
}
