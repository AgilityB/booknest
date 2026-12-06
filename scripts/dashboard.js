
import { initializeUI } from "./ui.js";

initializeUI();

// =========================================
// Dashboard elements
// =========================================

const goalForm = document.querySelector("#goal-form");
const goalInput = document.querySelector("#goal-input");
const goalYear = document.querySelector("#goal-year");
const goalTarget = document.querySelector("#goal-target");
const goalCompleted = document.querySelector("#goal-completed");
const goalRemaining = document.querySelector("#goal-remaining");
const goalPercentage = document.querySelector("#goal-percentage");
const goalRing = document.querySelector("#goal-progress-ring");
const goalStatus = document.querySelector("#goal-status");

// Temporary dashboard data
let annualGoal = 20;
const completedBooks = 8;

// Display the current year
goalYear.textContent = new Date().getFullYear();

// =========================================
// Reading goal calculations
// =========================================

function calculateGoalProgress(completed, target) {

    if (target <= 0) {
        return 0;
    }

    return Math.min(
        100,
        Math.round((completed / target) * 100)
    );

}

// =========================================
// Render reading goal
// =========================================

function renderReadingGoal() {

    const percentage = calculateGoalProgress(
        completedBooks,
        annualGoal
    );

    const remaining = Math.max(
        0,
        annualGoal - completedBooks
    );

    goalTarget.textContent = annualGoal;
    goalCompleted.textContent = completedBooks;

    goalPercentage.textContent = `${percentage}%`;

    goalRemaining.textContent = remaining === 0
        ? "Congratulations! Reading goal achieved."
        : `${remaining} ${remaining === 1 ? "book" : "books"} remaining`;

    goalRing.style.setProperty(
        "--goal-progress",
        `${percentage}%`
    );

    goalRing.setAttribute(
        "aria-valuenow",
        String(percentage)
    );

}

// =========================================
// Handle reading goal updates
// =========================================

goalForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const newGoal = Number(goalInput.value);

    if (
        !Number.isInteger(newGoal) ||
        newGoal < 1 ||
        newGoal > 1000
    ) {

        goalStatus.textContent =
            "Please enter a whole number between 1 and 1000.";

        return;

    }

    annualGoal = newGoal;

    renderReadingGoal();

    goalStatus.textContent =
        `Reading goal updated to ${annualGoal} books for this session.`;

});

// Initial dashboard rendering
renderReadingGoal();


// =========================================
// Monthly reading activity
// =========================================

const months = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec"
];

// Temporary monthly reading data
const monthlyActivity = [
    1, 2, 1, 0, 3, 1,
    0, 0, 0, 0, 0, 0
];
function renderActivityChart(activity) {

    const chart = document.querySelector("#activity-chart");

    const maximum = Math.max(1, ...activity);

    chart.replaceChildren();

    months.forEach((month, index) => {

        const count = activity[index] ?? 0;

        const percentage = (count / maximum) * 100;

        const column = document.createElement("div");
        column.className = "activity-column";

        const value = document.createElement("span");
        value.className = "activity-value";
        value.textContent = count;

        const track = document.createElement("div");
        track.className = "activity-track";
        track.setAttribute("aria-hidden", "true");

        const bar = document.createElement("div");
        bar.className = "activity-bar";

        bar.style.setProperty(
            "--bar-height",
            `${percentage}%`
        );

        const label = document.createElement("span");
        label.className = "activity-month";
        label.textContent = month;

        track.append(bar);

        column.append(value, track, label);

        chart.append(column);

    });

}

renderActivityChart(monthlyActivity);
