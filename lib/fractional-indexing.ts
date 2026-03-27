const SEGMENT_MAX = 9999;
const SEGMENT_PAD = 4;

function parseSegments(position?: string | null): number[] {
  if (!position) {
    return [];
  }

  return position.split(".").map((segment) => {
    const value = Number.parseInt(segment, 10);

    if (Number.isNaN(value) || value < 0 || value > SEGMENT_MAX) {
      throw new Error(`Invalid position segment "${segment}".`);
    }

    return value;
  });
}

function formatSegments(segments: number[]): string {
  return segments.map((segment) => segment.toString().padStart(SEGMENT_PAD, "0")).join(".");
}

export function comparePositions(left: string, right: string): number {
  return left.localeCompare(right);
}

export function generatePositionBetween(
  left?: string | null,
  right?: string | null,
): string {
  if (left && right && comparePositions(left, right) >= 0) {
    throw new Error(`Cannot generate position between "${left}" and "${right}".`);
  }

  const leftSegments = parseSegments(left);
  const rightSegments = parseSegments(right);
  const result: number[] = [];
  let index = 0;

  while (true) {
    const leftValue = index < leftSegments.length ? leftSegments[index]! : 0;
    const rightValue =
      rightSegments.length === 0
        ? SEGMENT_MAX
        : index < rightSegments.length
          ? rightSegments[index]!
          : SEGMENT_MAX;

    if (rightValue - leftValue > 1) {
      result.push(Math.floor((leftValue + rightValue) / 2));
      return formatSegments(result);
    }

    result.push(leftValue);
    index += 1;
  }
}
