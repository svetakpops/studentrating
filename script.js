
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

// Переключение вкладок
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => item.classList.remove("active"));
    panels.forEach((panel) => panel.classList.remove("active"));

    tab.classList.add("active");

    const targetPanel = document.getElementById(tab.dataset.tab);
    if (targetPanel) {
      targetPanel.classList.add("active");
    }
  });
});

// Чтение чисел, в том числе с десятичной запятой
function readNumber(id) {
  const value = document.getElementById(id).value.trim();

  if (value === "") return NaN;

  return Number(value.replace(",", "."));
}

function showError(element, message) {
  element.innerHTML = `<span class="error">${message}</span>`;
}

function formatNumber(number) {
  return number.toFixed(2);
}

// Основной калькулятор
document.getElementById("calculateButton").addEventListener("click", () => {
  const attendance = readNumber("attendance");
  const rtu = readNumber("rtu");
  const rpa = readNumber("rpa");
  const result = document.getElementById("mainResult");

  if (
    !Number.isFinite(attendance) ||
    !Number.isFinite(rtu) ||
    !Number.isFinite(rpa) ||
    attendance < 0 || attendance > 100 ||
    rtu < 0 || rtu > 5 ||
    rpa < 0 || rpa > 5
  ) {
    showError(
      result,
      "Проверь данные: посещаемость должна быть от 0 до 100%, а РТУ и РПА — от 0 до 5."
    );
    return;
  }

  const rp = attendance / 100 * 5;
  const trd = 0.7 * rtu + 0.3 * rp;
  const ir = (trd + rpa) / 2;

  let grade;

  if (ir >= 4.5) grade = 5;
  else if (ir >= 3.5) grade = 4;
  else if (ir >= 2.5) grade = 3;
  else grade = 2;

  result.innerHTML = `
    <strong>❄ Результаты расчёта</strong><br>
    РП: <strong>${formatNumber(rp)}</strong><br>
    ТРД: <strong>${formatNumber(trd)}</strong><br>
    ИР: <strong>${formatNumber(ir)}</strong><br>
    Предполагаемая оценка: <strong>${grade}</strong>
  `;
});

// Подсказка по количеству возможных оценок
const lessonsInput = document.getElementById("lessons");
const lessonHint = document.getElementById("lessonHint");

lessonsInput.addEventListener("input", () => {
  const lessons = readNumber("lessons");

  if (!Number.isInteger(lessons) || lessons < 0) {
    lessonHint.textContent = "Это поле справочное и не влияет на расчёт.";
    return;
  }

  if (lessons % 2 !== 0) {
    lessonHint.textContent =
      "По правилу «занятия / 2» получится дробное число. Количество оценок укажи вручную.";
    return;
  }

  lessonHint.textContent =
    `По правилу «занятия / 2» ориентировочное количество оценок: ${lessons / 2}. Введи его выше вручную, если это подходит.`;
});

// Калькулятор цели
document.getElementById("goalButton").addEventListener("click", () => {
  const possibleGrades = readNumber("possibleGrades");
  const attendance = readNumber("goalAttendance");
  const receivedGrades = readNumber("receivedGrades");
  const currentSum = readNumber("currentSum");
  const targetTrd = readNumber("targetTrd");

  const result = document.getElementById("goalResult");

  const valid =
    Number.isInteger(possibleGrades) &&
    Number.isInteger(receivedGrades) &&
    possibleGrades >= 1 &&
    receivedGrades >= 0 &&
    receivedGrades <= possibleGrades &&
    Number.isFinite(attendance) &&
    attendance >= 0 && attendance <= 100 &&
    Number.isFinite(currentSum) &&
    currentSum >= 0 &&
    Number.isFinite(targetTrd) &&
    targetTrd >= 0 && targetTrd <= 5;

  if (!valid) {
    showError(
      result,
      "Проверь данные. Количество оценок должно быть целым числом, полученных оценок не может быть больше возможных, а посещаемость и целевой ТРД должны быть в допустимых пределах."
    );
    return;
  }

  const remainingGrades = possibleGrades - receivedGrades;

  // РП рассчитывается по посещаемости
  const rp = attendance / 100 * 5;

  // Необходимый РТУ для достижения целевого ТРД
  const neededRtu = (targetTrd - 0.3 * rp) / 0.7;

  // Если посещаемость уже обеспечивает цель, дополнительная сумма равна нулю
  const requiredTotalSum = Math.max(0, neededRtu) * possibleGrades;

  const additionalPoints = Math.max(
    0,
    requiredTotalSum - currentSum
  );

  let averageNeeded;

  if (remainingGrades === 0) {
    averageNeeded = additionalPoints === 0
      ? "Все оценки уже получены — цель по этой модели достигнута."
      : "Оставшихся оценок нет, а набранной суммы недостаточно.";
  } else {
    averageNeeded =
      `Средний балл за каждую оставшуюся оценку: <strong>${formatNumber(additionalPoints / remainingGrades)}</strong>`;
  }

  let note = "";

  if (neededRtu > 5) {
    note = `
      <br><span class="error">
        При таких исходных данных цель недостижима по этой модели: требуемый РТУ выше 5.
      </span>`;
  } else if (neededRtu <= 0) {
    note = `
      <br>По используемой формуле посещаемость уже обеспечивает желаемый ТРД.
    `;
  }

  result.innerHTML = `
    <strong>❄ Расчёт цели</strong><br>
    РП: <strong>${formatNumber(rp)}</strong><br>
    Необходимый РТУ: <strong>${formatNumber(neededRtu)}</strong><br>
    Необходимая общая сумма баллов: <strong>${formatNumber(requiredTotalSum)}</strong><br>
    Уже набрано: <strong>${formatNumber(currentSum)}</strong><br>

    <div class="big-result">
      ${formatNumber(additionalPoints)} балла
    </div>

    Нужно набрать дополнительно.
    <br>${averageNeeded}
    ${note}

    <small>
      Модель предполагает, что все оценки имеют одинаковый вес и РТУ считается как среднее арифметическое. Это нужно проверить по правилам кафедры.
    </small>
  `;
});

// Создание падающих снежинок
const snow = document.getElementById("snow");
const snowSymbols = ["❄", "❅", "❆", "·"];

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (snow && !prefersReducedMotion) {
  const isMobile = window.matchMedia("(max-width: 600px)").matches;
  const snowCount = isMobile ? 18 : 32;

  for (let i = 0; i < snowCount; i++) {
    const flake = document.createElement("span");

    flake.className = "snowflake";
    flake.textContent =
      snowSymbols[Math.floor(Math.random() * snowSymbols.length)];

    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${10 + Math.random() * 16}px`;
    flake.style.animationDuration = `${10 + Math.random() * 14}s`;
    flake.style.animationDelay = `${Math.random() * -24}s`;

    snow.appendChild(flake);
  }
}
const secretTree = document.getElementById("secretTree");
const secretMessage = document.getElementById("secretMessage");

let treeClicks = 0;
let treeTimer;

secretTree.addEventListener("click", () => {
    treeClicks++;

    clearTimeout(treeTimer);

    treeTimer = setTimeout(() => {
        treeClicks = 0;
    }, 2000);

    if (treeClicks >= 5) {
        treeClicks = 0;

        secretMessage.classList.remove("show");
        void secretMessage.offsetWidth;
        secretMessage.classList.add("show");
    }
});
