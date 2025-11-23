// ============================================
// DOM REFERENCES & GLOBAL STATE
// ============================================
const mealsGrid = document.getElementById("mealsGrid");
const filterSection = document.getElementById("filterSection");
let formSubmitButton;

// Form validation state trackers
let hasNameBeenTouched = false;
let hasEmailBeenTouched = false;
let hasPhoneBeenTouched = false;
let hasAgeBeenTouched = false;
let hasPasswordBeenTouched = false;
let hasConfirmPasswordBeenTouched = false;


// ============================================
// APPLICATION INITIALIZATION
// ============================================
$(document).ready(() => {
    fetchMealsByName("")
        .then(() => {
            $(".loading-screen").fadeOut(500);
            $("body").css("overflow", "visible");
        })
        .catch((err) => {
            console.error("Initial data load error:", err);
            $(".loading-screen").fadeOut(500);
            $("body").css("overflow", "visible");
            mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load meals. Please refresh.</div>';
        });
});


// ============================================
// NAVIGATION MENU SYSTEM
// ============================================
function expandMenu() {
    $(".side-nav-menu").animate({ left: 0 }, 500);
    $(".open-close-icon").removeClass("fa-align-justify").addClass("fa-x");

    for (let i = 0; i < 5; i++) {
        $(".links li").eq(i).animate({ top: 0 }, (i + 5) * 100);
    }
}

function collapseMenu() {
    let menuWidth = $(".side-nav-menu .nav-tab").outerWidth();
    $(".side-nav-menu").animate({ left: -menuWidth }, 500);
    $(".open-close-icon").addClass("fa-align-justify").removeClass("fa-x");
    $(".links li").animate({ top: 300 }, 500);
}

// Initialize menu as collapsed
collapseMenu();

// Menu toggle handler
$(".side-nav-menu i.open-close-icon").click(() => {
    if ($(".side-nav-menu").css("left") == "0px") {
        collapseMenu();
    } else {
        expandMenu();
    }
});


// ============================================
// SEARCH & FILTER FUNCTIONALITY
// ============================================
function displayFilterInputs() {
    filterSection.innerHTML = `
    <div class="row py-4 ">
        <div class="col-md-6 ">
            <input onkeyup="fetchMealsByName(this.value)" class="form-control bg-transparent text-white" type="text" placeholder="Search By Name">
        </div>
        <div class="col-md-6">
            <input onkeyup="fetchMealsByFirstLetter(this.value)" maxlength="1" class="form-control bg-transparent text-white" type="text" placeholder="Search By First Letter">
        </div>
    </div>`;

    mealsGrid.innerHTML = "";
}

async function fetchMealsByName(searchTerm) {
    collapseMenu();
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${searchTerm}`);
        apiResponse = await apiResponse.json();
        apiResponse.meals ? renderMealCards(apiResponse.meals) : renderMealCards([]);
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Name search error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Search failed. Please retry.</div>';
    }
}

async function fetchMealsByFirstLetter(searchTerm) {
    collapseMenu();
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);

    searchTerm == "" ? searchTerm = "a" : "";
    
    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${searchTerm}`);
        apiResponse = await apiResponse.json();
        apiResponse.meals ? renderMealCards(apiResponse.meals) : renderMealCards([]);
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Letter search error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Search failed. Please retry.</div>';
    }
}


// ============================================
// MEAL DISPLAY & DETAILS
// ============================================
function renderMealCards(mealsArray) {
    let htmlContent = "";

    for (let i = 0; i < mealsArray.length; i++) {
        htmlContent += `
        <div class="col-md-3">
            <div onclick="loadMealInfo('${mealsArray[i].idMeal}')" class="meal position-relative overflow-hidden rounded-2 cursor-pointer">
                <img class="w-100" src="${mealsArray[i].strMealThumb}" alt="" srcset="">
                <div class="meal-layer position-absolute d-flex align-items-center text-black p-2">
                    <h3>${mealsArray[i].strMeal}</h3>
                </div>
            </div>
        </div>
        `;
    }

    mealsGrid.innerHTML = htmlContent;
}

async function loadMealInfo(mealIdentifier) {
    collapseMenu();
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);
    filterSection.innerHTML = "";

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealIdentifier}`);
        apiResponse = await apiResponse.json();
        renderMealInfo(apiResponse.meals[0]);
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Meal details error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load details.</div>';
    }
}

function renderMealInfo(mealData) {
    filterSection.innerHTML = "";

    let recipeList = ``;

    for (let i = 1; i <= 20; i++) {
        if (mealData[`strIngredient${i}`]) {
            recipeList += `<li class="alert alert-info m-2 p-1">${mealData[`strMeasure${i}`]} ${mealData[`strIngredient${i}`]}</li>`;
        }
    }

    let labelsList = mealData.strTags?.split(",");
    if (!labelsList) labelsList = [];

    let labelsHtml = '';
    for (let i = 0; i < labelsList.length; i++) {
        labelsHtml += `<li class="alert alert-danger m-2 p-1">${labelsList[i]}</li>`;
    }

    let htmlContent = `
    <div class="col-md-4">
        <img class="w-100 rounded-3" src="${mealData.strMealThumb}" alt="">
        <h2>${mealData.strMeal}</h2>
    </div>
    <div class="col-md-8">
        <h2>Instructions</h2>
        <p>${mealData.strInstructions}</p>
        <h3><span class="fw-bolder">Area : </span>${mealData.strArea}</h3>
        <h3><span class="fw-bolder">Category : </span>${mealData.strCategory}</h3>
        <h3>Recipes :</h3>
        <ul class="list-unstyled d-flex g-3 flex-wrap">
            ${recipeList}
        </ul>
        <h3>Tags :</h3>
        <ul class="list-unstyled d-flex g-3 flex-wrap">
            ${labelsHtml}
        </ul>
        <a target="_blank" href="${mealData.strSource}" class="btn btn-success">Source</a>
        <a target="_blank" href="${mealData.strYoutube}" class="btn btn-danger">Youtube</a>
    </div>`;

    mealsGrid.innerHTML = htmlContent;
}


// ============================================
// CATEGORY MANAGEMENT
// ============================================
async function fetchCategoryList() {
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);
    filterSection.innerHTML = "";

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/categories.php`);
        apiResponse = await apiResponse.json();
        renderCategoryCards(apiResponse.categories);
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Category load error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load categories.</div>';
    }
}

function renderCategoryCards(categoriesArray) {
    let htmlContent = "";

    for (let i = 0; i < categoriesArray.length; i++) {
        htmlContent += `
        <div class="col-md-3">
            <div onclick="fetchMealsByCategory('${categoriesArray[i].strCategory}')" class="meal position-relative overflow-hidden rounded-2 cursor-pointer">
                <img class="w-100" src="${categoriesArray[i].strCategoryThumb}" alt="" srcset="">
                <div class="meal-layer position-absolute text-center text-black p-2">
                    <h3>${categoriesArray[i].strCategory}</h3>
                    <p>${categoriesArray[i].strCategoryDescription.split(" ").slice(0,20).join(" ")}</p>
                </div>
            </div>
        </div>
        `;
    }

    mealsGrid.innerHTML = htmlContent;
}

async function fetchMealsByCategory(categoryName) {
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoryName}`);
        apiResponse = await apiResponse.json();
        renderMealCards(apiResponse.meals.slice(0, 20));
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Category meals error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load meals.</div>';
    }
}


// ============================================
// REGION/AREA MANAGEMENT
// ============================================
async function fetchRegionList() {
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);
    filterSection.innerHTML = "";

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/list.php?a=list`);
        apiResponse = await apiResponse.json();
        renderRegionCards(apiResponse.meals);
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Region load error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load regions.</div>';
    }
}

function renderRegionCards(regionsArray) {
    let htmlContent = "";

    for (let i = 0; i < regionsArray.length; i++) {
        htmlContent += `
        <div class="col-md-3">
            <div onclick="fetchMealsByRegion('${regionsArray[i].strArea}')" class="rounded-2 text-center cursor-pointer">
                <i class="fa-solid fa-house-laptop fa-4x"></i>
                <h3>${regionsArray[i].strArea}</h3>
            </div>
        </div>
        `;
    }

    mealsGrid.innerHTML = htmlContent;
}

async function fetchMealsByRegion(regionName) {
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${regionName}`);
        apiResponse = await apiResponse.json();
        renderMealCards(apiResponse.meals.slice(0, 20));
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Region meals error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load meals.</div>';
    }
}


// ============================================
// INGREDIENT MANAGEMENT
// ============================================
async function fetchIngredientList() {
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);
    filterSection.innerHTML = "";

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/list.php?i=list`);
        apiResponse = await apiResponse.json();
        renderIngredientCards(apiResponse.meals.slice(0, 20));
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Ingredient load error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load ingredients.</div>';
    }
}

function renderIngredientCards(ingredientsArray) {
    let htmlContent = "";

    for (let i = 0; i < ingredientsArray.length; i++) {
        htmlContent += `
        <div class="col-md-3">
            <div onclick="fetchMealsByIngredient('${ingredientsArray[i].strIngredient}')" class="rounded-2 text-center cursor-pointer">
                <i class="fa-solid fa-drumstick-bite fa-4x"></i>
                <h3>${ingredientsArray[i].strIngredient}</h3>
                <p>${ingredientsArray[i].strDescription ? ingredientsArray[i].strDescription.split(" ").slice(0,20).join(" ") : ''}</p>
            </div>
        </div>
        `;
    }

    mealsGrid.innerHTML = htmlContent;
}

async function fetchMealsByIngredient(ingredientName) {
    mealsGrid.innerHTML = "";
    $(".inner-loading-screen").fadeIn(300);

    try {
        let apiResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredientName}`);
        apiResponse = await apiResponse.json();
        renderMealCards(apiResponse.meals.slice(0, 20));
        $(".inner-loading-screen").fadeOut(300);
    } catch (err) {
        console.error("Ingredient meals error:", err);
        $(".inner-loading-screen").fadeOut(300);
        mealsGrid.innerHTML = '<div class="alert alert-danger m-3">Unable to load meals.</div>';
    }
}


// ============================================
// CONTACT FORM
// ============================================
function displayContactForm() {
    mealsGrid.innerHTML = `<div class="contact min-vh-100 d-flex justify-content-center align-items-center">
    <div class="container w-75 text-center">
        <div class="row g-4">
            <div class="col-md-6">
                <input id="nameInput" onkeyup="validateAllInputs()" type="text" class="form-control" placeholder="Enter Your Name">
                <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Special characters and numbers not allowed
                </div>
            </div>
            <div class="col-md-6">
                <input id="emailInput" onkeyup="validateAllInputs()" type="email" class="form-control " placeholder="Enter Your Email">
                <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Email not valid *exemple@yyy.zzz
                </div>
            </div>
            <div class="col-md-6">
                <input id="phoneInput" onkeyup="validateAllInputs()" type="text" class="form-control " placeholder="Enter Your Phone">
                <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid Phone Number
                </div>
            </div>
            <div class="col-md-6">
                <input id="ageInput" onkeyup="validateAllInputs()" type="number" class="form-control " placeholder="Enter Your Age">
                <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid age
                </div>
            </div>
            <div class="col-md-6">
                <input id="passwordInput" onkeyup="validateAllInputs()" type="password" class="form-control " placeholder="Enter Your Password">
                <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid password *Minimum eight characters, at least one letter and one number:*
                </div>
            </div>
            <div class="col-md-6">
                <input id="repasswordInput" onkeyup="validateAllInputs()" type="password" class="form-control " placeholder="Repassword">
                <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid repassword 
                </div>
            </div>
        </div>
        <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>
    </div>
</div>`;
    
    formSubmitButton = document.getElementById("submitBtn");

    document.getElementById("nameInput").addEventListener("focus", () => {
        hasNameBeenTouched = true;
    });

    document.getElementById("emailInput").addEventListener("focus", () => {
        hasEmailBeenTouched = true;
    });

    document.getElementById("phoneInput").addEventListener("focus", () => {
        hasPhoneBeenTouched = true;
    });

    document.getElementById("ageInput").addEventListener("focus", () => {
        hasAgeBeenTouched = true;
    });

    document.getElementById("passwordInput").addEventListener("focus", () => {
        hasPasswordBeenTouched = true;
    });

    document.getElementById("repasswordInput").addEventListener("focus", () => {
        hasConfirmPasswordBeenTouched = true;
    });
}


// ============================================
// FORM VALIDATION SYSTEM
// ============================================
function validateAllInputs() {
    if (hasNameBeenTouched) {
        if (isNameValid()) {
            document.getElementById("nameAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("nameAlert").classList.replace("d-none", "d-block");
        }
    }
    
    if (hasEmailBeenTouched) {
        if (isEmailValid()) {
            document.getElementById("emailAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("emailAlert").classList.replace("d-none", "d-block");
        }
    }

    if (hasPhoneBeenTouched) {
        if (isPhoneValid()) {
            document.getElementById("phoneAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("phoneAlert").classList.replace("d-none", "d-block");
        }
    }

    if (hasAgeBeenTouched) {
        if (isAgeValid()) {
            document.getElementById("ageAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("ageAlert").classList.replace("d-none", "d-block");
        }
    }

    if (hasPasswordBeenTouched) {
        if (isPasswordValid()) {
            document.getElementById("passwordAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("passwordAlert").classList.replace("d-none", "d-block");
        }
    }
    
    if (hasConfirmPasswordBeenTouched) {
        if (isConfirmPasswordValid()) {
            document.getElementById("repasswordAlert").classList.replace("d-block", "d-none");
        } else {
            document.getElementById("repasswordAlert").classList.replace("d-none", "d-block");
        }
    }

    if (isNameValid() &&
        isEmailValid() &&
        isPhoneValid() &&
        isAgeValid() &&
        isPasswordValid() &&
        isConfirmPasswordValid()) {
        formSubmitButton.removeAttribute("disabled");
    } else {
        formSubmitButton.setAttribute("disabled", true);
    }
}

function isNameValid() {
    return (/^[a-zA-Z ]+$/.test(document.getElementById("nameInput").value));
}

function isEmailValid() {
    return (/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(document.getElementById("emailInput").value));
}

function isPhoneValid() {
    return (/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(document.getElementById("phoneInput").value));
}

function isAgeValid() {
    return (/^(0?[1-9]|[1-9][0-9]|[1][1-9][1-9]|200)$/.test(document.getElementById("ageInput").value));
}

function isPasswordValid() {
    return (/^(?=.*\d)(?=.*[a-z])[0-9a-zA-Z]{8,}$/.test(document.getElementById("passwordInput").value));
}

function isConfirmPasswordValid() {
    return document.getElementById("repasswordInput").value == document.getElementById("passwordInput").value;
}