// Food Database (Kerala Cuisine)
const foodDatabase = {
    breakfast: [
        { name: "Puttu & Kadala Curry (1 cup + 1/2 cup)", type: "both", cals: 350 },
        { name: "Idli (3 pcs) & Sambar", type: "both", cals: 300 },
        { name: "Appam (2 pcs) with Veg Stew", type: "veg", cals: 320 },
        { name: "Appam (2 pcs) with Egg Roast", type: "non-veg", cals: 380 },
        { name: "Dosa (2 pcs) with Chammanthi", type: "both", cals: 340 },
        { name: "Oats Upma with Veggies", type: "both", cals: 280 },
        { name: "Ragi Puttu (1 cup) & Steamed Banana", type: "both", cals: 310 },
        { name: "Idiyappam (3 pcs) with Chickpea Curry", type: "both", cals: 360 }
    ],
    lunch: [
        { name: "Kerala Rice (1 cup) with Thoran & Fish Curry/Fry", type: "non-veg", cals: 450 },
        { name: "Kerala Rice (1 cup) with Thoran & Sambar", type: "veg", cals: 400 },
        { name: "Rice (1 cup), Moru Curry, Mezhukkupuratti", type: "veg", cals: 410 },
        { name: "Biryani Rice (Small Portion) with Chicken Curry", type: "non-veg", cals: 550 },
        { name: "Wheat Porotta (2) with Beef Roast (Portion Controlled)", type: "non-veg", cals: 600 },
        { name: "Rice (1 cup), Aviyal & Pickle", type: "veg", cals: 380 },
        { name: "Kanji & Payar with Pappadam", type: "both", cals: 350 }
    ],
    dinner: [
        { name: "Chapati (2) with Green Gram Curry", type: "both", cals: 320 },
        { name: "Wheat Dosa (2) with Tomato Chutney", type: "both", cals: 280 },
        { name: "Grilled Fish with Salad", type: "non-veg", cals: 300 },
        { name: "Broken Wheat (Gothambu) Kanji", type: "both", cals: 250 },
        { name: "Chapati (2) with Chicken Stew", type: "non-veg", cals: 400 },
        { name: "Steamed Plantain & Egg Whites (3)", type: "non-veg", cals: 280 },
        { name: "Vegetable Soup with 1 Toast", type: "veg", cals: 200 }
    ]
};

// Application State
const state = {
    user: null,
    plan: null
};

// DOM Elements
const form = document.getElementById('diet-form');
const inputSection = document.getElementById('input-section');
const resultSection = document.getElementById('result-section');
const loadingSection = document.getElementById('loading');
const planContainer = document.getElementById('plan-container');
const calorieDisplay = document.getElementById('cal-target');
const waterDisplay = document.getElementById('water-target');
const regenerateBtn = document.getElementById('regenerate-btn');
const resetBtn = document.getElementById('reset-btn');

// Utility Functions
function calculateCalories(age, gender, height, weight, activity, goalSpeed) {
    // Mifflin-St Jeor Equation
    let bmr;
    if (gender === 'male') {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // TDEE
    const tdee = bmr * parseFloat(activity);

    // Deficit for Fat Loss
    // 7700 calories = 1kg fat roughly. 
    // speed is kg/week. 
    // daily deficit = (speed * 7700) / 7
    const dailyDeficit = (parseFloat(goalSpeed) * 7700) / 7;

    let targetCalories = Math.round(tdee - dailyDeficit);

    // Safety floor
    if (gender === 'male' && targetCalories < 1500) targetCalories = 1500;
    if (gender === 'female' && targetCalories < 1200) targetCalories = 1200;

    return targetCalories;
}

function calculateWaterIntake(weight) {
    // Approx 35ml per kg
    return (weight * 0.035).toFixed(1) + " Liters";
}

function getRandomMeal(mealType, preference) {
    const options = foodDatabase[mealType].filter(item => {
        if (preference === 'non-veg') return true; // Non-veg user can eat both (simplified logic, usually means they eat veg too)
        return item.type === 'veg' || item.type === 'both';
    });

    // logic specific: if pref is non-veg, we surely want some non-veg items?
    // Let's purely random for now, but usually "Non-Veg" means they CAN eat non-veg. 
    // To ensure variety, simple random is okay.
    return options[Math.floor(Math.random() * options.length)];
}

function generateWeeklyPlan(preference) {
    const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return week.map(day => {
        return {
            day: day,
            breakfast: getRandomMeal('breakfast', preference),
            lunch: getRandomMeal('lunch', preference),
            dinner: getRandomMeal('dinner', preference)
        };
    });
}

function renderPlan(plan) {
    planContainer.innerHTML = '';
    plan.forEach(dayPlan => {
        const card = document.createElement('div');
        card.className = 'day-card';
        card.innerHTML = `
            <div class="day-header">${dayPlan.day}</div>
            <div class="meals">
                <div class="meal-item">
                    <strong>Breakfast</strong>
                    <p>${dayPlan.breakfast.name}</p>
                </div>
                <div class="meal-item">
                    <strong>Lunch</strong>
                    <p>${dayPlan.lunch.name}</p>
                </div>
                <div class="meal-item">
                    <strong>Dinner</strong>
                    <p>${dayPlan.dinner.name}</p>
                </div>
            </div>
        `;
        planContainer.appendChild(card);
    });
}

function handleFormSubmit(e) {
    e.preventDefault();

    // Gather Data
    const age = document.getElementById('age').value;
    const gender = document.getElementById('gender').value;
    const height = document.getElementById('height').value;
    const weight = document.getElementById('weight').value;
    const activity = document.getElementById('activity').value;
    const goal = document.getElementById('goal').value;
    const preference = document.querySelector('input[name="preference"]:checked').value;

    state.user = { age, gender, height, weight, activity, goal, preference };

    // UI Transition
    inputSection.classList.add('hidden');
    loadingSection.classList.remove('hidden');

    setTimeout(() => {
        // Calculate
        const cals = calculateCalories(age, gender, height, weight, activity, goal);
        const water = calculateWaterIntake(weight);
        state.plan = generateWeeklyPlan(preference);

        // Update UI
        calorieDisplay.innerText = cals + " kcal";
        waterDisplay.innerText = water;
        renderPlan(state.plan);

        // Final Transition
        loadingSection.classList.add('hidden');
        resultSection.classList.remove('hidden');

        // Scroll to top of results
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }, 1500); // Fake loading delay for UX
}

function resetApp() {
    resultSection.classList.add('hidden');
    inputSection.classList.remove('hidden');
    form.reset();
}

function regeneratePlan() {
    loadingSection.classList.remove('hidden');
    resultSection.classList.add('hidden');

    setTimeout(() => {
        state.plan = generateWeeklyPlan(state.user.preference);
        renderPlan(state.plan);
        loadingSection.classList.add('hidden');
        resultSection.classList.remove('hidden');
    }, 1000);
}

// Event Listeners
form.addEventListener('submit', handleFormSubmit);
resetBtn.addEventListener('click', resetApp);
regenerateBtn.addEventListener('click', regeneratePlan);
