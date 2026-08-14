type Props = {
  value: number;
  min?: number;
  max?: number;
  onChange: (n: number) => void;
  testId?: string;
};

export function QuantitySelector({ value, min = 1, max = 99, onChange, testId = "qty" }: Props) {
  return (
    <div className="qty" data-testid={testId}>
      <button
        type="button"
        data-testid={`${testId}-decrease`}
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <input
        data-testid={`${testId}-input`}
        aria-label="Quantity"
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isNaN(n)) return;
          onChange(Math.min(max, Math.max(min, n)));
        }}
      />
      <button
        type="button"
        data-testid={`${testId}-increase`}
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
