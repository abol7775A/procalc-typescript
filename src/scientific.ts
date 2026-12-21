
export type AngleMode = "DEG" | "RAD";

export function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("Factorial requires an integer from 0 to 170");
  }

  let result = 1;

  for (let i = 2; i <= n; i++) {
    result *= i;
  }

  return result;
}

export function scientificFunction(
  name: string,
  args: number[],
  mode: AngleMode
): number {
  const x = args[0];
  const toRadians = (v: number) =>
    mode === "DEG" ? (v * Math.PI) / 180 : v;

  const fromRadians = (v: number) =>
    mode === "DEG" ? (v * 180) / Math.PI : v;

  const functions: Record<string, () => number> = {
    sqrt: () => Math.sqrt(x),
    sin: () => Math.sin(toRadians(x)),
    cos: () => Math.cos(toRadians(x)),
    tan: () => Math.tan(toRadians(x)),
    asin: () => fromRadians(Math.asin(x)),
    acos: () => fromRadians(Math.acos(x)),
    atan: () => fromRadians(Math.atan(x)),
    log: () => Math.log10(x),
    ln: () => Math.log(x),
    abs: () => Math.abs(x),
    exp: () => Math.exp(x),
    floor: () => Math.floor(x),
    ceil: () => Math.ceil(x),
    round: () => Math.round(x),
    min: () => Math.min(...args),
    max: () => Math.max(...args)
  };

  const unaryFunctions = [
    "sqrt", "sin", "cos", "tan", "asin", "acos",
    "atan", "log", "ln", "abs", "exp", "floor",
    "ceil", "round"
  ];

  if (name in functions) {
    if (unaryFunctions.includes(name) && args.length !== 1) {
      throw new Error(`${name} requires exactly one argument`);
    }

    if ((name === "min" || name === "max") && args.length === 0) {
      throw new Error(`${name} requires at least one argument`);
    }

    if (name === "sqrt" && x < 0) {
      throw new Error("Square root of negative number");
    }

    if (name === "log" && x <= 0) {
      throw new Error("Logarithm domain error");
    }

    if (name === "ln" && x <= 0) {
      throw new Error("Natural logarithm domain error");
    }

    if (name === "tan" &&
      Math.abs(Math.cos(toRadians(x))) < 1e-12) {
      throw new Error("Tangent is undefined");
    }

    return functions[name]();
  }

  throw new Error(`Unknown function: ${name}`);
}
