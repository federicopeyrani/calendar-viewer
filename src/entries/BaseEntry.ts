export abstract class BaseEntry {
  protected constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly startDate: Date,
    public readonly endDate?: Date,
  ) {}
}
