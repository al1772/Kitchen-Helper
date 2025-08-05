
function goToRecipe() {
    window.location.href = 'recipePage.html';
}

function goToIngred() {
    window.location.href = 'ingredientsPage.html';
}

function goToHome() {
    window.location.href = 'index.html';
}

function toggleForm() {
    const form = document.getElementById('recipeForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
}


function addIngredientField(containerID) {
    const container = document.getElementById(containerID);
    if (!container) return;

    // Create wrapper div
    const wrapper = document.createElement('div');
    wrapper.className = 'ingredient-row';
    wrapper.style.marginBottom = '10px';

    // Create text input
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Ingredient';
    input.spellcheck = true;
    input.className = 'ingredient-input';
    input.style.marginRight = '10px';

    // Create dropdown
    const select = document.createElement('select');
    select.className = 'ingredient-location';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.text = '--Select--';
    select.appendChild(defaultOption);


    const options = ['Fridge', 'Freezer', 'Cupboard'];
    options.forEach(location => {
        const opt = document.createElement('option');
        opt.value = location.toLowerCase();
        opt.text = location;
        select.appendChild(opt);
    });

    // Append both to wrapper
    wrapper.appendChild(input);
    wrapper.appendChild(select);

    // Add to container
    container.appendChild(wrapper);
}

function saveRecipe() {
    const name = document.getElementById('recipeName').value.trim();
    const inputRow = document.querySelectorAll('.ingredient-row');

    const ingredients = [];



    inputRow.forEach(row => {
        const input = row.querySelector('.ingredient-input');
        const storage = row.querySelector('.ingredient-location');

        //get input values
        const ingredientName = input.value.trim();
        const selectLocation = storage.value;


        if (!selectLocation) {
            alert("Please select a storage location for all ingredients");
            return;
        }

        if (ingredientName) {
            ingredients.push({ name: ingredientName, location: selectLocation });
        }
    })

    if (!name || ingredients.length === 0) {
        alert("Enter a recipe name and at least one ingredient.");
        return;
    }

    const newRecipe = { name, ingredients };

    // get any existing recipes from local storage
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');



    recipes.push(newRecipe);
    localStorage.setItem('recipes', JSON.stringify(recipes));


    //clears form for next recipe
    document.getElementById('recipeForm').style.display = 'none';
    document.getElementById('recipeName').value = '';
    document.getElementById('ingredientsContainer').innerHTML = '';
    alert("Recipe saved!");

    displayRecipes('allRecipes');
    displayRecipes('recipeCards');
}

function displayRecipes(containerID) {
    const container = document.getElementById(containerID);
    // const noRecipeMsg = document.querySelectorAll('noRecipeMsg');

    if (!container) return;
    container.innerHTML = '';

    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');

    // if (recipes.length === 0) {
    //     noRecipeMsg.style.display = 'block';
    //     return;
    // } else {
    //     noRecipeMsg.style.display = 'none';
    // }

    recipes.forEach((recipe, index) => {
        console.log(containerID, index, recipe.name);
        if (containerID === 'recipeCards' && index >= 4) return;

        const card = document.createElement('div');
        card.className = 'card';
        card.style.width = '18rem';

        const header = document.createElement('div');
        header.className = 'card-header';
        header.textContent = recipe.name;


        //adding checkbox next to the recipes on the home page
        if (containerID === 'recipeCards') {
            const label = document.createElement('label');
            label.style.display = 'flex';
            label.style.alignItems = 'center';
            label.style.gap = '8px';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'recipe-checkbox';
            checkbox.dataset.recipeIndex = index;

            const span = document.createElement('span');
            span.textContent = recipe.name;

            label.appendChild(checkbox);
            label.appendChild(span);

            header.innerHTML = ''; 
            header.appendChild(label);
        }




        const ul = document.createElement('ul');
        ul.className = 'list-group list-group-flush';

        recipe.ingredients.forEach(ingredient => {
            const li = document.createElement('li');
            li.className = 'list-group-item';
            li.textContent = ingredient.name;

            if (containerID === 'allRecipes') {
                const loc = ingredient.location;
                if (loc === 'fridge') {
                    li.style.backgroundColor = 'rgba(141, 230, 181, 0.53)';
                } else if (loc === 'freezer') {
                    li.style.backgroundColor = 'rgba(43, 181, 216, 0.53)';
                } else if (loc === 'cupboard') {
                    li.style.backgroundColor = 'rgba(204, 187, 187, 0.53)';
                }
            }

            ul.appendChild(li);
        });

        card.appendChild(header);
        card.appendChild(ul);
        container.appendChild(card);

    })

}

function generateShoppingList() {
    const allRecipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    let storedIngredients = JSON.parse(localStorage.getItem('ingredients') || '[]');
    let ingredientsAtHome = storedIngredients
        .filter(ingredient => ingredient && ingredient.name)
        .map(ingredient => ingredient.name.toLowerCase());


    const checkboxes = document.querySelectorAll('.recipe-checkbox');
    let shoppingList = [];

    checkboxes.forEach(cb => {
        if (cb.checked) {
            const recipeIndex = parseInt(cb.dataset.recipeIndex);
            const recipe = allRecipes[recipeIndex];

            recipe.ingredients.forEach(ing => {
                const name = ing.name.toLowerCase();
                if (!ingredientsAtHome.includes(name)) {
                    shoppingList.push(name);
                }
            });
        }
    });

    // Remove duplicates
    shoppingList = [...new Set(shoppingList)];

    const output = document.getElementById('shoppingListOutput');
    output.innerHTML = '<h4>Shopping List:</h4>';
    if (shoppingList.length === 0) {
        output.innerHTML += '<p>You already have all needed ingredients at home!</p>';
    } else {
        const ul = document.createElement('ul');
        shoppingList.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        output.appendChild(ul);
    }
}



// function displayMealRecommendations() {
//     const container = document.getElementById('mealRecommendation');
//     if (!container) return;
//     container.innerHTML = '';

//     const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
//     const storedIngredients = JSON.parse(localStorage.getItem('ingredients') || '[]');
//     const storedNames = storedIngredients.map(i => i.name.trim().toLowerCase());

//     const matchingRecipes = recipes.filter(recipe =>
//         recipe.ingredients.some(ing => storedNames.includes(ing.name.trim().toLowerCase()))
//     );

//     matchingRecipes.forEach(recipe => {
//         const card = document.createElement('div');
//         card.className = 'card';
//         card.style.width = '18rem';

//         const header = document.createElement('div');
//         header.className = 'card-header';
//         header.textContent = recipe.name;

//         const ul = document.createElement('ul');
//         ul.className = 'list-group list-group-flush';

//         recipe.ingredients.forEach(ingredient => {
//             const li = document.createElement('li');
//             li.className = 'list-group-item';
//             li.textContent = ingredient.name;

//             // Color-code based on location
//             switch (ingredient.location) {
//                 case 'fridge':
//                     li.style.backgroundColor = 'rgba(141, 230, 181, 0.53)';
//                     break;
//                 case 'freezer':
//                     li.style.backgroundColor = 'rgba(43, 181, 216, 0.53)';
//                     break;
//                 case 'cupboard':
//                     li.style.backgroundColor = 'rgba(204, 187, 187, 0.53)';
//                     break;
//             }

//             ul.appendChild(li);
//         });

//         card.appendChild(header);
//         card.appendChild(ul);
//         container.appendChild(card);
//     });
// }


function saveIngredient() {
    const rows = document.querySelectorAll('.ingredient-row');

    const newIngredients = [];



    rows.forEach(row => {
        const input = row.querySelector('.ingredient-input');
        const storage = row.querySelector('.ingredient-location');
        const ingredName = input.value.trim();
        const ingredLoc = storage.value;

        input.spellcheck = true;
        input.setAttribute('aria-label', ingredName);
        if (!ingredLoc) {
            alert("Please select a storage location for all ingredients");
            return;
        }

        if (ingredName) {
            newIngredients.push({ name: ingredName, location: ingredLoc });
        }


    });

    if (newIngredients.length === 0) {
        alert("Add at least one ingredient.");
        return;
    }

    const stored = JSON.parse(localStorage.getItem('ingredients') || '[]');
    localStorage.setItem('ingredients', JSON.stringify([...stored, ...newIngredients]));
    // document.getElementById('').style.display = 'none';
    document.getElementById('newIngred').innerHTML = '';
    alert("Ingredients saved!");

    displayIngredient();


}

function displayIngredient() {
    const fridgeList = document.getElementById('fridgeFood');
    const freezerList = document.getElementById('freezerFood');
    const cupboardList = document.getElementById('cupboardFood');

    if (!fridgeList || !freezerList || !cupboardList) return;

    //clear any old content
    fridgeList.innerHTML = '';
    freezerList.innerHTML = '';
    cupboardList.innerHTML = '';

    const ingred = JSON.parse(localStorage.getItem('ingredients') || '[]');

    ingred.forEach(ingredient => {
        const li = document.createElement('li');
        li.textContent = ingredient.name;

        switch (ingredient.location) {
            case 'fridge':
                fridgeList.appendChild(li);
                break;
            case 'freezer':
                freezerList.appendChild(li);
                break;
            case 'cupboard':
                cupboardList.appendChild(li);
                break;
        }
    })

}


window.onload = () => {
    // const button = document.getElementById('homeButton');
    // const space = document.getElementById('.space')
    // space.style.width = `${button.offsetWidth}px`;
    displayRecipes('allRecipes');
    displayRecipes('recipeCards');
    // displayMealRecommendations();
    displayIngredient();
    addIngredientField('newIngred')
}

function clearStorage() {
    localStorage.clear();
    displayRecipes('allRecipes');
    displayRecipes('recipeCards');
    displayRecipes('mealRecommendation');
    // displayMealRecommendations();
    displayIngredient();
}