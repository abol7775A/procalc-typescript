
import { createInterface } from "node:readline";
import { evaluateExpression } from "./calculator.js";
import { CalculatorHistory } from "./history.js";
import type { AngleMode } from "./scientific.js";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout
});

const history = new CalculatorHistory();

let angleMode: AngleMode = "DEG";

console.log("\n================================");
console.log("       PROCALC TYPESCRIPT");
console.log("    Advanced Scientific Calculator");
console.log("================================");

console.log("Type :help to see commands.");
console.log("Angle mode: DEG\n");

function showHelp(): void {
  console.log(`
--- PROCALC HELP ---

Arithmetic:
  10 + 5
  10 - 5
  10 * 5
  10 / 5

Advanced:
  2 ^ 3
  sqrt(25)
  5!
  50%
  (10 + 5) * 2

Scientific:
  sin(30)
  cos(60)
  tan(45)
  log(100)
  ln(10)
  abs(-5)
  min(2, 5, 8)
  max(2, 5, 8)

Constants:
  pi
  e

Commands:
  :deg       Degree mode
  :rad       Radian mode
  :history   Show history
  :clear     Clear history
  :help      Show help
  :exit      Exit calculator

Note: Percentage means division by 100.
`);
}

function ask(): void {
  rl.question("ProCalc > ", (input) => {
    const command = input.trim().toLowerCase();

    if (command === ":exit") {
      console.log("Calculator closed.");
      rl.close();
      return;
    }

    if (command === ":help") {
      showHelp();
    } else if (command === ":history") {
      history.print();
    } else if (command === ":clear") {
      history.clear();
      console.log("History cleared.");
    } else if (command === ":deg") {
      angleMode = "DEG";
      console.log("Angle mode changed to DEG.");
    } else if (command === ":rad") {
      angleMode = "RAD";
      console.log("Angle mode changed to RAD.");
    } else if (command.length > 0) {
      try {
        const result = evaluateExpression(input, angleMode);

        console.log("Result:", result);

        history.add(input, result);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";

        console.log("Error:", message);
      }
    }

    ask();
  });
}

showHelp();
ask();

rl.on("close", () => {
  console.log("Thank you for using ProCalc TS.");
});
