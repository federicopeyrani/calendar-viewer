const weightsToGridTemplate = (weights: number[]): string => {
  if (weights.length === 0) {
    return "";
  }

  interface Accumulator {
    result: string;
    currentWeight: number | null;
    count: number;
  }

  const { result, currentWeight, count } = weights.reduce<Accumulator>(
    (acc, weight) => {
      if (acc.currentWeight === null) {
        return {
          result: "",
          currentWeight: weight,
          count: 1,
        };
      }

      if (weight === acc.currentWeight) {
        return {
          ...acc,
          count: acc.count + 1,
        };
      }

      return {
        result: acc.result
          ? `${acc.result} repeat(${acc.count}, ${acc.currentWeight}fr)`
          : `repeat(${acc.count}, ${acc.currentWeight}fr)`,
        currentWeight: weight,
        count: 1,
      };
    },
    { result: "", currentWeight: null, count: 0 },
  );

  const finalPart = `repeat(${count}, ${currentWeight}fr)`;
  return result ? `${result} ${finalPart}` : finalPart;
};

export { weightsToGridTemplate };
