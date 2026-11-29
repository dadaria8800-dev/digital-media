// ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ =====
let recipesData = [];                 
let activeFilter = 'all';             

// ===== ССЫЛКИ НА DOM =====
const recipesContainer = document.getElementById('recipes-container');
const filterTags = document.querySelectorAll('.tag');
const emptyState = document.getElementById('empty-state');

// Элементы модального окна рецептов
const modal = document.getElementById('recipe-modal');
const modalImage = document.getElementById('modal-image');
const modalTime = document.getElementById('modal-time');
const modalTitle = document.getElementById('modal-title');
const modalIngredients = document.getElementById('modal-ingredients');
const modalSteps = document.getElementById('modal-steps');

// Элементы поиска
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('ingredient-search');


// ===== 1. ЗАГРУЗКА ДАННЫХ ИЗ JSON =====
async function loadRecipes() {
    try {
        const response = await fetch('data/data.json');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        recipesData = await response.json();
        console.log('Данные успешно загружены:', recipesData);

        renderRecipes(recipesData);
        bindCardEvents(); 
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        recipesContainer.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:30px; color:#A84C30;">Не удалось загрузить рецепты. Обновите страницу.</p>`;
    }
}


// ===== 2. СОЗДАНИЕ КАРТОЧЕК =====
function createRecipeCard(recipe) {
    const article = document.createElement('article');
    article.className = 'recipe-card';
    article.dataset.time = recipe.timeMinutes;

    const imageBlock = document.createElement('div');
    imageBlock.className = 'recipe-image';
    const img = document.createElement('img');
    img.src = recipe.image;
    img.alt = recipe.title;
    const badge = document.createElement('span');
    badge.className = 'recipe-badge';
    badge.textContent = recipe.category;
    imageBlock.append(img, badge);

    const content = document.createElement('div');
    content.className = 'recipe-content';

    const titleRow = document.createElement('div');
    titleRow.className = 'recipe-title-row';
    const h3 = document.createElement('h3');
    h3.textContent = recipe.title;
    const favBtn = document.createElement('button');
    favBtn.className = 'favorite-button';
    favBtn.type = 'button';
    favBtn.setAttribute('aria-label', 'В избранное');
    favBtn.textContent = '☆';
    titleRow.append(h3, favBtn);

    const ingredientsTitle = document.createElement('p');
    ingredientsTitle.className = 'ingredients-title';
    ingredientsTitle.textContent = 'Ингредиенты:';

    const ingredientsList = document.createElement('ul');
    ingredientsList.className = 'ingredients';
    recipe.ingredients.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ingredientsList.appendChild(li);
    });

    const arrowBtn = document.createElement('button');
    arrowBtn.className = 'recipe-arrow';
    arrowBtn.dataset.recipe = recipe.id;
    arrowBtn.type = 'button';
    arrowBtn.setAttribute('aria-label', 'Открыть рецепт');
    arrowBtn.textContent = '›';

    content.append(titleRow, ingredientsTitle, ingredientsList, arrowBtn);
    article.append(imageBlock, content);
    return article;
}

function renderRecipes(recipes) {
    recipesContainer.innerHTML = '';
    const fragment = document.createDocumentFragment();
    recipes.forEach(recipe => fragment.appendChild(createRecipeCard(recipe)));
    recipesContainer.appendChild(fragment);
}


// ===== 3. СОБЫТИЯ НА КАРТОЧКАХ =====
function bindCardEvents() {
    document.querySelectorAll('.favorite-button').forEach(button => {
        button.addEventListener('click', () => {
            button.classList.toggle('selected');
            button.textContent = button.classList.contains('selected') ? '★' : '☆';
        });
    });

    document.querySelectorAll('.recipe-arrow').forEach(arrow => {
        arrow.addEventListener('click', () => openRecipeModal(arrow.dataset.recipe));
    });
}


// ===== 4. МОДАЛКА РЕЦЕПТА =====
function openRecipeModal(recipeId) {
    const recipe = recipesData.find(item => item.id === recipeId);
    if (!recipe) return;

    modalImage.src = recipe.image;
    modalImage.alt = recipe.title;
    modalTime.textContent = recipe.time;
    modalTitle.textContent = recipe.title;

    modalIngredients.innerHTML = '';
    modalSteps.innerHTML = '';

    recipe.ingredients.forEach(ing => {
        const li = document.createElement('li');
        li.textContent = ing;
        modalIngredients.appendChild(li);
    });

    recipe.steps.forEach(step => {
        const li = document.createElement('li');
        li.textContent = step;
        modalSteps.appendChild(li);
    });

    if (modal) {
        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
    }
}

// Закрытие модалки рецепта (безопасно, без ошибок)
if (modal) {
    modal.addEventListener('click', (event) => {
        // Закрываем при клике на серый фон или на крестик
        if (event.target === modal || event.target.classList.contains('close-modal')) {
            if (document.activeElement) document.activeElement.blur();
            modal.style.display = 'none';
            modal.setAttribute('aria-hidden', 'true');
        }
    });
}


// ===== 5. ПОИСК И ФИЛЬТРАЦИЯ =====
function checkEmptyState() {
    const visibleCards = Array.from(document.querySelectorAll('.recipe-card')).filter(
        card => card.style.display !== 'none'
    );
    if (emptyState) {
        emptyState.style.display = visibleCards.length === 0 ? 'block' : 'none';
    }
}

function handleSearch() {
    if (!searchInput) return;
    const query = searchInput.value.toLowerCase().trim();

    document.querySelectorAll('.recipe-card').forEach(card => {
        const arrow = card.querySelector('.recipe-arrow');
        if (!arrow) return;
        const recipe = recipesData.find(r => r.id === arrow.dataset.recipe);
        if (!recipe) return;

        const matchText = recipe.title.toLowerCase().includes(query) || 
                          recipe.category.toLowerCase().includes(query) || 
                          recipe.ingredients.some(ing => ing.toLowerCase().includes(query));
        
        const matchesText = query === '' || matchText;
        const cardTime = Number(card.dataset.time);
        const matchesFilter = activeFilter === 'all' || cardTime === Number(activeFilter);

        card.style.display = (matchesText && matchesFilter) ? 'block' : 'none';
    });
    checkEmptyState();
}

if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSearch();
    });
}
if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
}

filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
        filterTags.forEach(t => t.classList.remove('active'));
        tag.classList.add('active');
        activeFilter = tag.dataset.filter;
        handleSearch();
    });
});


// ===== 6. МОДАЛКИ "КОНТАКТЫ" И "О ПРОЕКТЕ" =====
// Используем querySelectorAll, чтобы не зависеть от конкретных ID (которых может не быть)
const infoModals = document.querySelectorAll('#contacts-modal, #about-modal');
const openContactsBtn = document.getElementById('open-contacts');
const openAboutBtn = document.getElementById('open-about');

function closeInfoModal(mEl) {
    if (document.activeElement) document.activeElement.blur();
    mEl.style.display = 'none';
    mEl.setAttribute('aria-hidden', 'true');
}

if (openContactsBtn) {
    openContactsBtn.addEventListener('click', () => {
        const cModal = document.getElementById('contacts-modal');
        if(cModal) { cModal.style.display = 'flex'; cModal.setAttribute('aria-hidden', 'false'); }
    });
}

if (openAboutBtn) {
    openAboutBtn.addEventListener('click', () => {
        const aModal = document.getElementById('about-modal');
        if(aModal) { aModal.style.display = 'flex'; aModal.setAttribute('aria-hidden', 'false'); }
    });
}

infoModals.forEach(mEl => {
    mEl.addEventListener('click', (e) => {
        // Закрытие по крестику или по клику на серый фон
        if (e.target === mEl || e.target.classList.contains('close-modal')) {
            closeInfoModal(mEl);
        }
    });
});


// ===== 7. СТАРТ =====
document.addEventListener('DOMContentLoaded', loadRecipes);