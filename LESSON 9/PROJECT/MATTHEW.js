// MATTHEW.

document.addEventListener('DOMContentLoaded', () => {
    const display = document.getElementById('display');
    const keyboard = document.getElementById('keyboard');

    let expression = '';

    const OPERATOR_IDS = ['%', '/', '*', '-', '+', '^', '='];

    function updateDisplay() {
        if (display) {
            display.textContent = expression === '' ? '0' : expression;
        }
    }

    function clearAll() {
        expression = '';
        updateDisplay();
    }

    function backspace() {
        expression = expression.slice(0, -1);
        updateDisplay();
    }

    function appendValue(value) {
        // Prevent two operators in a row (e.g. "5+*3")
        const lastChar = expression.slice(-1);
        const isOperator = OPERATOR_IDS.includes(value);
        const lastIsOperator = OPERATOR_IDS.includes(lastChar);

        if (isOperator && (expression === '' || lastIsOperator)) {
            return; // ignore invalid operator placement
        }

        expression += value;
        updateDisplay();
    }

    function calculate() {
        if (expression === '') return;

        try {
            // Replace calculator symbols with JS-evaluable operators
            let safeExpr = expression
                .replace(/\^/g, '**')   // exponent
                .replace(/%/g, '%');    // modulo (same symbol in JS)

            // Only allow digits, operators, decimal points, parentheses
            if (!/^[0-9+\-*/%.() ]+$/.test(safeExpr.replace(/\*\*/g, ''))) {
                throw new Error('Invalid characters in expression');
            }

            // eslint-disable-next-line no-eval
            const result = Function('"use strict"; return (' + safeExpr + ')')();

            if (!isFinite(result)) {
                expression = 'Error';
            } else {
                expression = String(result);
            }
        } catch (err) {
            expression = 'Error';
        }

        updateDisplay();
    }

    keyboard.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const id = btn.id;

        switch (id) {
            case 'clear':
                clearAll();
                break;
            case 'backspace':
                backspace();
                break;
            case '=':
                calculate();
                break;
            case 'empty':
                break; // placeholder button does nothing
            default:
                appendValue(id);
                break;
        }
    });

    document.addEventListener('keydown', (e) => {
        const key = e.key;

        if (/[0-9+\-*/%.^]/.test(key)) {
            appendValue(key);
        } else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            calculate();
        } else if (key === 'Backspace') {
            backspace();
        } else if (key === 'Escape') {
            clearAll();
        }
    });

    updateDisplay();
});