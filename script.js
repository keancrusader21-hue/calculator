const display = document.getElementById("display");
const historyLine = document.getElementById("history");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");
const themeBtn = document.getElementById("theme");

const numberBtns = document.querySelectorAll("[data-number]");
const opBtns = document.querySelectorAll("[data-op]");
const equalsBtn = document.querySelector('[data-action= "equals"]');
const clearBtn = document.querySelector('[data-action="clear"]');
const dotBtn = document.querySelector('[data-action="dot"]');
const signBtn = document.querySelector('[data-action="sign"]');
const percentBtn = document.querySelector('[data-action="percent"]');
const backBtn = document.querySelector('[data-action="back"]');

const symbols = { "+": "+","-": "-","*": "×","/": "÷" };


let current = "0";
let previous = null;
let operator = null;
let startNew = false;

let log = JSON.parse(localStorage.getItem("calcLog")) || [];

function updateDisplay() {
    if (operator !==null) {
        display.textContent = previous + " " + symbols[operator] + (startNew ? "" : " " + current);
    } else {
        display.textContent = current;
    }

}

function renderLog(){
    historyList.innerHTML = "";

    if (log.length === 0) {
        const li = document.createElement("li");
        li.textContent = "Nothing yet";
        li.classList.add("empty");
        historyList.appendChild(li);
        return;
    }

    log.forEach(function (entry) {
        const li = document.createElement("li");
        li.textContent = entry;
        historyList.appendChild(li);
    });
}

function addToLog(entry) {
    log.unshift(entry);
    if (log.length > 5) log.pop();
    localStorage.setItem("calcLog", JSON.stringify(log));
    renderLog();
}

function pressNumber(digit) {
    if (startNew || current === "Error") {
        current = digit;
        startNew = false;
    } else if (current === "0") {
        current = digit;
    } else {
        current = current + digit;
    }
    updateDisplay();
}

function pressDot() {
    if (startNew || current === "Error") {
        current = "0";
        startNew = "false";
    } else if (!current.includes(".")) {
        current = current + ".";
    }
    updateDisplay();
}


function calculate() {
    if (operator === null) return;

    const a = previous;
    const b = Number(current);
    let result;

    switch (operator) {
        case "+":
            result = a + b;
            break;

        case "-":
            result = a - b;
            break;

        case "*":
            result = a * b;
            break;
        
        case "/":
            if (b === 0) {
                current = "Error";
                previous = null;
                operator = null;
                startNew = true;
                historyLine.textContent = "";
                updateDisplay();
                return;
            }
            result = a / b;
            break;
        }

        result = Math.round(result * 1e10) / 1e10;

        const line = a + " " + symbols[operator] + " " + b + " =";
        historyLine.textContent = line;
        addToLog(line + " "+ result);

        current = String(result);
        previous = null;
        operator = null;
        startNew = true;
        updateDisplay();
        }

        function clearAll(){
            current = "0";
            previous = null;
            operator = null;
            startNew = false;
            historyLine.textContent = "";
            updateDisplay();
        }

        function applyTheme(theme) {
            document.documentElement.setAttribute("data-theme", theme);
            themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
            localStorage.setItem("calcTheme", theme);
        }

        const savedTheme = localStorage.getItem("calcTheme");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

        themeBtn.addEventListener("click", function () {
            const now = document.documentElement.getAttribute("data-theme");
            applyTheme(now === "dark" ? "light" : "dark");
        });

        function backspace() {
            if (startNew || current === "Error") return;
            current = current.slice(0, -1);
            if (current === "" || current === "-") current = "0";
            updateDisplay();
         }

         function toggleSign() {
            if (current === "Error" || current === "0") return;
            current = current.startsWith("-") ? current.slice(1) : "-" + current;
            updateDisplay();
        }

        function percent() {
            if (current === "Error") return;
            const value = Number(current) / 100;
            current = String(Math.round(value * 1e10) / 1e10);
            if (operator === null) startNew = true;
            updateDisplay();
        }

        function pressOperator(op) {
            if (current === "Error") return;

            if (operator !== null && !startNew) {
                calculate();
                if (current === "Error") return;
            }

            previous = Number(current);
            operator = op;
            startNew = true;
            updateDisplay();
        }


        numberBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                pressNumber(btn.dataset.number);
            });
        });
        
        opBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                pressOperator(btn.dataset.op);
            });
        });

        dotBtn.addEventListener("click", pressDot);
        equalsBtn.addEventListener("click", calculate);
        clearBtn.addEventListener("click", clearAll);
        signBtn.addEventListener("click", toggleSign);
        percentBtn.addEventListener("click", percent);
        backBtn.addEventListener("click", backspace);

        clearHistoryBtn.addEventListener("click", function () {
            log = [];
            localStorage.setItem("calcLog", JSON.stringify(log));
            renderLog();
        });



        document.addEventListener("keydown", function (event) {
            const key = event.key;

            if (key.length === 1 && key >= "0" && key <= "9") {
                pressNumber(key);
            } else if (key === ".") {
                pressDot();
            } else if (["+", "-", "*", "/"].includes(key)) {
                event.preventDefault();
                pressOperator(key);
            } else if (key === "Enter" || key === "=") {
                event.preventDefault();
                calculate();
            } else if (key === "Backspace") {
                backspace();
            }else if (key === "%") {
                percent();
            } else if (key === "Escape" || key.toLowerCase() === "c") {
                clearAll();
            }
        });


        document.querySelectorAll("button").forEach(function (btn) {
            btn.addEventListener("click", function () {
                btn.blur();
                if (navigator.vibrate) navigator.vibrate(15);
            });
        });

        

        updateDisplay();
        renderLog();
        