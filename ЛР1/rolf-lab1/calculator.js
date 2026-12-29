// Дополнение к ЛР 1. Внешний вид полностью задан в HTML и CSS.
// Простой калькулятор выполняет действия последовательно, без приоритета.
const result = document.getElementById('result');
const expression = document.getElementById('expression');
let current = '0';
let stored = null;
let operator = null;
let newNumber = true;
let failed = false;

function render() {
  result.textContent = failed ? 'Ошибка' : current.replace('.', ',');
}

function clear() {
  current = '0';
  stored = null;
  operator = null;
  newNumber = true;
  failed = false;
  expression.textContent = 'Готов к расчёту';
  render();
}

function format(value) {
  // Ограничиваем артефакты дробной арифметики (например, 0.1 + 0.2).
  return String(Number(value.toPrecision(12)));
}

function calculate(a, b, operation) {
  if (operation === '+') return a + b;
  if (operation === '−') return a - b;
  if (operation === '×') return a * b;
  if (operation === '÷') return b === 0 ? NaN : a / b;
}

function accept(value) {
  if (!Number.isFinite(value)) {
    failed = true;
    expression.textContent = 'Расчёт невозможен. Нажмите C';
    stored = null;
    operator = null;
    newNumber = true;
  } else {
    current = format(value);
  }
}

function inputDigit(digit) {
  if (failed) clear();
  if (newNumber) {
    current = digit;
    newNumber = false;
    if (!operator) expression.textContent = 'Ввод числа';
  } else if (current.replace(/[^0-9]/g, '').length < 12) {
    current = current === '0' ? digit : current + digit;
  }
}

function chooseOperator(next) {
  if (failed) return;
  if (operator && !newNumber) {
    accept(calculate(stored, Number(current), operator));
    if (failed) return;
  }
  stored = Number(current);
  operator = next;
  newNumber = true;
  expression.textContent = current.replace('.', ',') + ' ' + operator;
}

function action(name) {
  if (name === 'clear') return clear();
  if (failed) return;
  if (name === 'decimal') {
    if (newNumber) inputDigit('0');
    if (!current.includes('.') && !current.includes('e')) current += '.';
  }
  if (name === 'sign') {
    if (Number(current) !== 0) current = current.startsWith('-') ? current.slice(1) : '-' + current;
    newNumber = false;
  }
  // Процент здесь всегда означает деление текущего числа на 100.
  if (name === 'percent') {
    current = format(Number(current) / 100);
    newNumber = false;
  }
  if (name === 'backspace' && !newNumber) {
    current = current.includes('e') ? '0' : current.slice(0, -1);
    if (!current || current === '-') current = '0';
  }
  if (name === 'equals' && operator && !newNumber) {
    const label = stored + ' ' + operator + ' ' + current + ' =';
    accept(calculate(stored, Number(current), operator));
    if (!failed) expression.textContent = label.replaceAll('.', ',');
    operator = null;
    stored = null;
    newNumber = true;
  }
}

document.querySelector('.keypad').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.digit !== undefined) inputDigit(button.dataset.digit);
  if (button.dataset.operator) chooseOperator(button.dataset.operator);
  if (button.dataset.action) action(button.dataset.action);
  render();
});

document.addEventListener('keydown', (event) => {
  // Не перехватываем сочетания браузера и Enter на ссылках / summary.
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'Enter' && event.target.closest('a, summary')) return;
  const operators = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  const actions = { Enter: 'equals', '=': 'equals', Escape: 'clear', Backspace: 'backspace', ',': 'decimal', '.': 'decimal', '%': 'percent' };
  if (/^[0-9]$/.test(event.key)) inputDigit(event.key);
  else if (operators[event.key]) chooseOperator(operators[event.key]);
  else if (actions[event.key]) action(actions[event.key]);
  else return;
  event.preventDefault();
  render();
});
