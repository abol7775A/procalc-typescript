
export interface HistoryItem {
  expression: string;
  result: number;
  date: string;
}

export class CalculatorHistory {
  private items: HistoryItem[] = [];

  add(expression: string, result: number): void {
    this.items.unshift({
      expression,
      result,
      date: new Date().toLocaleString()
    });

    if (this.items.length > 50) {
      this.items.pop();
    }
  }

  getAll(): HistoryItem[] {
    return [...this.items];
  }

  clear(): void {
    this.items = [];
  }

  print(): void {
    if (this.items.length === 0) {
      console.log("History is empty.");
      return;
    }

    console.log("\n--- Calculation History ---");

    this.items.forEach((item, index) => {
      console.log(
        `${index + 1}. ${item.expression} = ${item.result}`
      );
      console.log(`   ${item.date}`);
    });
  }
}
