export function traceQuickSort(values) {
  const order = values.map((_, id) => id);
  const frames = [];

  function record(kind, state) {
    frames.push({ kind, order: order.slice(), ...state });
  }

  function partition(lo, hi) {
    const pivot = order[Math.floor((lo + hi) / 2)];
    const pivotValue = values[pivot];
    let left = lo - 1;
    let right = hi + 1;
    const capture = (kind, state) => record(kind, { lo, hi, pivot, left, right, ...state });
    capture("pivot", { left: null, right: null });

    while (true) {
      do {
        left += 1;
        capture("left");
      } while (values[order[left]] < pivotValue);

      do {
        right -= 1;
        capture("right");
      } while (values[order[right]] > pivotValue);

      if (left >= right) {
        capture("split", { split: right });
        return right;
      }
      [order[left], order[right]] = [order[right], order[left]];
      capture("swap");
    }
  }

  function sort(lo, hi) {
    if (lo >= hi) return;
    const middle = partition(lo, hi);
    sort(lo, middle);
    sort(middle + 1, hi);
  }

  record("start");
  sort(0, values.length - 1);
  record("done");
  return frames;
}
