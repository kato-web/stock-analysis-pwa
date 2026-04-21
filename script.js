class Calculator {
    constructor(previousOperandEl, currentOperandEl) {
        this.previousOperandEl = previousOperandEl;
        this.currentOperandEl = currentOperandEl;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetCurrent = false;
    }

    delete() {
        if (this.shouldResetCurrent) return;
        if (this.currentOperand.length <= 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.shouldResetCurrent) {
            this.currentOperand = '0';
            this.shouldResetCurrent = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand = this.currentOperand + number;
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '' ) return;
        if (this.previousOperand !== '' && !this.shouldResetCurrent) {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetCurrent = true;
    }

    percent() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = String(current / 100);
    }

    compute() {
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        let result;
        switch (this.operation) {
            case '+':
                result = prev + current;
                break;
            case '−':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = 'エラー';
                    this.previousOperand = '';
                    this.operation = undefined;
                    this.shouldResetCurrent = true;
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }

        this.currentOperand = this.roundResult(result);
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetCurrent = true;
    }

    roundResult(num) {
        if (!isFinite(num)) return 'エラー';
        const rounded = Math.round(num * 1e10) / 1e10;
        return String(rounded);
    }

    formatDisplay(operand) {
        if (operand === 'エラー' || operand === '') return operand;
        const [integer, decimal] = operand.split('.');
        const intNum = parseFloat(integer);
        if (isNaN(intNum)) return operand;
        const formattedInt = intNum.toLocaleString('ja-JP', { maximumFractionDigits: 0 });
        return decimal !== undefined ? `${formattedInt}.${decimal}` : formattedInt;
    }

    updateDisplay() {
        this.currentOperandEl.textContent = this.formatDisplay(this.currentOperand);
        if (this.operation != null) {
            this.previousOperandEl.textContent = `${this.formatDisplay(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandEl.textContent = '';
        }
    }
}

const previousOperandEl = document.getElementById('previous-operand');
const currentOperandEl = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandEl, currentOperandEl);

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        const number = button.dataset.number;
        const operator = button.dataset.operator;
        const action = button.dataset.action;

        if (number !== undefined) {
            calculator.appendNumber(number);
        } else if (operator !== undefined) {
            calculator.chooseOperation(operator);
        } else if (action === 'equals') {
            calculator.compute();
        } else if (action === 'clear') {
            calculator.clear();
        } else if (action === 'delete') {
            calculator.delete();
        } else if (action === 'percent') {
            calculator.percent();
        }
        calculator.updateDisplay();
    });
});

document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
        calculator.appendNumber(e.key);
    } else if (e.key === '.') {
        calculator.appendNumber('.');
    } else if (e.key === '+') {
        calculator.chooseOperation('+');
    } else if (e.key === '-') {
        calculator.chooseOperation('−');
    } else if (e.key === '*') {
        calculator.chooseOperation('×');
    } else if (e.key === '/') {
        e.preventDefault();
        calculator.chooseOperation('÷');
    } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculator.compute();
    } else if (e.key === 'Backspace') {
        calculator.delete();
    } else if (e.key === 'Escape') {
        calculator.clear();
    } else if (e.key === '%') {
        calculator.percent();
    } else {
        return;
    }
    calculator.updateDisplay();
});

calculator.updateDisplay();
