
import {
  AngleMode,
  factorial,
  scientificFunction
} from "./scientific.js";

type Token =
  | { type: "number"; value: number }
  | { type: "identifier"; value: string }
  | { type: "operator"; value: string }
  | { type: "left" }
  | { type: "right" }
  | { type: "comma" };

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const rest = input.slice(i);

    if (/\s/.test(input[i])) {
      i++;
      continue;
    }

    const number = rest.match(
      /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/
    );

    if (number) {
      const value = Number(number[0]);

      if (!Number.isFinite(value)) {
        throw new Error("Invalid number");
      }

      tokens.push({ type: "number", value });
      i += number[0].length;
      continue;
    }

    const identifier = rest.match(/^[a-zA-Z]+/);

    if (identifier) {
      tokens.push({
        type: "identifier",
        value: identifier[0].toLowerCase()
      });

      i += identifier[0].length;
      continue;
    }

    const char = input[i];

    if ("+-*/^!%".includes(char)) {
      tokens.push({ type: "operator", value: char });
    } else if (char === "(") {
      tokens.push({ type: "left" });
    } else if (char === ")") {
      tokens.push({ type: "right" });
    } else if (char === ",") {
      tokens.push({ type: "comma" });
    } else {
      throw new Error(`Invalid character: ${char}`);
    }

    i++;
  }

  return tokens;
}

class Parser {
  private position = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly mode: AngleMode
  ) {}

  private current(): Token | undefined {
    return this.tokens[this.position];
  }

  private matchOperator(value: string): boolean {
    const token = this.current();

    if (token?.type === "operator" && token.value === value) {
      this.position++;
      return true;
    }

    return false;
  }

  parse(): number {
    if (this.tokens.length === 0) {
      throw new Error("Enter an expression");
    }

    const result = this.expression();

    if (this.position !== this.tokens.length) {
      throw new Error("Unexpected token");
    }

    return result;
  }

  private expression(): number {
    let value = this.term();

    while (true) {
      if (this.matchOperator("+")) {
        value += this.term();
      } else if (this.matchOperator("-")) {
        value -= this.term();
      } else {
        break;
      }
    }

    return value;
  }

  private term(): number {
    let value = this.unary();

    while (true) {
      if (this.matchOperator("*")) {
        value *= this.unary();
      } else if (this.matchOperator("/")) {
        const divisor = this.unary();

        if (divisor === 0) {
          throw new Error("Division by zero");
        }

        value /= divisor;
      } else {
        break;
      }
    }

    return value;
  }

  private unary(): number {
    if (this.matchOperator("+")) return this.unary();
    if (this.matchOperator("-")) return -this.unary();

    return this.power();
  }

  private power(): number {
    const base = this.postfix();

    if (this.matchOperator("^")) {
      return Math.pow(base, this.unary());
    }

    return base;
  }

  private postfix(): number {
    let value = this.primary();

    while (true) {
      if (this.matchOperator("!")) {
        value = factorial(value);
      } else if (this.matchOperator("%")) {
        value /= 100;
      } else {
        break;
      }
    }

    return value;
  }

  private primary(): number {
    const token = this.current();

    if (!token) {
      throw new Error("Unexpected end of expression");
    }

    if (token.type === "number") {
      this.position++;
      return token.value;
    }

    if (token.type === "left") {
      this.position++;
      const value = this.expression();

      if (this.current()?.type !== "right") {
        throw new Error("Missing closing parenthesis");
      }

      this.position++;
      return value;
    }

    if (token.type === "identifier") {
      this.position++;

      const name = token.value;

      if (name === "pi") return Math.PI;
      if (name === "e") return Math.E;

      if (this.current()?.type !== "left") {
        throw new Error(`Expected '(' after ${name}`);
      }

      this.position++;

      const args: number[] = [];

      if (this.current()?.type !== "right") {
        args.push(this.expression());

        while (this.current()?.type === "comma") {
          this.position++;
          args.push(this.expression());
        }
      }

      if (this.current()?.type !== "right") {
        throw new Error("Missing closing parenthesis");
      }

      this.position++;

      return scientificFunction(name, args, this.mode);
    }

    throw new Error("Invalid expression");
  }
}

export function evaluateExpression(
  expression: string,
  mode: AngleMode = "DEG"
): number {
  const parser = new Parser(tokenize(expression), mode);
  const result = parser.parse();

  if (!Number.isFinite(result)) {
    throw new Error("Result is outside the supported numeric range");
  }

  return Number(result.toPrecision(12));
}
