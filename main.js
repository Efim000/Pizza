const root = document.querySelector('.root');

const allPizzas = [
    { id: 1, name: 'Пепперони Фреш с перцем', sizes: [26, 30, 40], prices: { 26: 803, 30: 950, 40: 1200 }, dough: ['тонкое', 'традиционное'], category: 'Мясные', img: 'img/pizza1.jpg' },
    { id: 2, name: 'Сырная', sizes: [26, 30, 40], prices: { 26: 245, 30: 350, 40: 450 }, dough: ['тонкое', 'традиционное'], category: 'Вегетарианская', img: 'img/pizza2.jpg' },
    { id: 3, name: 'Цыпленок барбекю', sizes: [26, 30, 40], prices: { 26: 295, 30: 420, 40: 550 }, dough: ['тонкое', 'традиционное'], category: 'Мясные', img: 'img/pizza3.jpg' },
    { id: 4, name: 'Кисло-сладкий цыпленок', sizes: [26, 30, 40], prices: { 26: 275, 30: 390, 40: 520 }, dough: ['тонкое', 'традиционное'], category: 'Острые', img: 'img/pizza4.jpg' },
];

let cartItems = [];
let selectedSizes = new Map();
let selectedDoughs = new Map();
let currentCategory = 'Все';
let currentSort = 'популярности (DESC)';

allPizzas.forEach(pizza => {
    selectedSizes.set(pizza.id, 26);
    selectedDoughs.set(pizza.id, pizza.dough[0]);
});

function render() {
    let filtered = [...allPizzas];
    if (currentCategory !== 'Все') {
        filtered = filtered.filter(p => p.category === currentCategory);
    }

    if (currentSort === 'популярности (ASC)') {
    } else if (currentSort === 'популярности (DESC)') {
        filtered.reverse();
    } else if (currentSort === 'цене (ASC)') {
        filtered.sort((a, b) => {
            const priceA = a.prices[selectedSizes.get(a.id)];
            const priceB = b.prices[selectedSizes.get(b.id)];
            return priceA - priceB;
        });
    } else if (currentSort === 'цене (DESC)') {
        filtered.sort((a, b) => {
            const priceA = a.prices[selectedSizes.get(a.id)];
            const priceB = b.prices[selectedSizes.get(b.id)];
            return priceB - priceA;
        });
    } else if (currentSort === 'алфавиту (ASC)') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentSort === 'алфавиту (DESC)') {
        filtered.sort((a, b) => b.name.localeCompare(a.name));
    }

    const grid = document.getElementById('pizzaGrid');
    grid.innerHTML = filtered.map(pizza => {
        const size = selectedSizes.get(pizza.id);
        const dough = selectedDoughs.get(pizza.id);
        const price = pizza.prices[size];
        const cartItem = cartItems.find(item => item.id === pizza.id && item.size === size && item.dough === dough);
        const count = cartItem ? cartItem.quantity : 0;

        return `
            <div class="main__card" data-id="${pizza.id}">
                <img src="${pizza.img}" alt="${pizza.name}">
                <div class="main__title">${pizza.name}</div>
                <div class="main__regulation">
                    <div class="main__regulation--dough">
                        ${pizza.dough.map(d => `
                            <button class="regulation__btn ${dough === d ? 'regulation__btn--active' : ''}" data-dough="${d}">${d}</button>
                        `).join('')}
                    </div>
                    <div class="main__regulation--size">
                        ${pizza.sizes.map(s => `
                            <button class="regulation__btn ${size === s ? 'regulation__btn--active' : ''}" data-size="${s}">${s} см.</button>
                        `).join('')}
                    </div>
                </div>
                <div class="main__price">
                    <div class="price">${price} ₽</div>
                    <div class="price__wrapper">
                        <button class="price__btn ${count > 0 ? 'price__btn--active' : ''}" data-add>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M10.8 4.8H7.2V1.2C7.2 0.5373 6.6627 0 6 0C5.3373 0 4.8 0.5373 4.8 1.2V4.8H1.2C0.5373 4.8 0 5.3373 0 6C0 6.6627 0.5373 7.2 1.2 7.2H4.8V10.8C4.8 11.4627 5.3373 12 6 12C6.6627 12 7.2 11.4627 7.2 10.8V7.2H10.8C11.4627 7.2 12 6.6627 12 6C12 5.3373 11.4627 4.8 10.8 4.8Z" fill="#eb5a1e"/>
                            </svg>
                            Добавить
                        </button>
                        ${count > 0 ? `<span class="price__counter">${count}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    updateCartUI();
}

function updateCartUI() {
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCounter').textContent = totalItems;
    document.getElementById('cartTotal').textContent = total;

    const cartBody = document.getElementById('cartBody');
    if (cartItems.length === 0) {
        cartBody.innerHTML = '<p style="text-align:center; padding:40px;">Корзина пуста</p>';
        return;
    }

    cartBody.innerHTML = `
        <div class="cart-items">
            ${cartItems.map(item => `
                <div class="cart-item">
                    <div class="cart-item__info">
                        <img src="${item.img}" alt="">
                        <div class="cart-item__details">
                            <h4>${item.name}</h4>
                            <p>${item.dough} тесто, ${item.size} см.</p>
                        </div>
                    </div>
                    <div class="cart-item__price">${item.price} ₽</div>
                    <div class="cart-item__controls">
                        <button data-decrease="${item.id}|${item.size}|${item.dough}">−</button>
                        <span>${item.quantity}</span>
                        <button data-increase="${item.id}|${item.size}|${item.dough}">+</button>
                        <button data-remove="${item.id}|${item.size}|${item.dough}" style="background:#fee; color:#fe5f1e;">🗑</button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function addToCart(pizzaId, size, dough) {
    const pizza = allPizzas.find(p => p.id === pizzaId);
    const price = pizza.prices[size];
    const existing = cartItems.find(item => item.id === pizzaId && item.size === size && item.dough === dough);

    if (existing) {
        existing.quantity++;
    } else {
        cartItems.push({
            id: pizzaId,
            name: pizza.name,
            price: price,
            size: size,
            dough: dough,
            img: pizza.img,
            quantity: 1
        });
    }
    render();
}

function removeFromCart(pizzaId, size, dough) {
    const index = cartItems.findIndex(item => item.id === pizzaId && item.size === size && item.dough === dough);
    if (index !== -1) {
        if (cartItems[index].quantity > 1) {
            cartItems[index].quantity--;
        } else {
            cartItems.splice(index, 1);
        }
    }
    render();
}

function deleteFromCart(pizzaId, size, dough) {
    const index = cartItems.findIndex(item => item.id === pizzaId && item.size === size && item.dough === dough);
    if (index !== -1) {
        cartItems.splice(index, 1);
    }
    render();
}

root.innerHTML = `
    <div class="container">
        <header class="header">
            <div class="header__row">
                <a class="header__left" href="#">
                    <img src="img/pizzaLogo.svg" alt="">
                    <div class="header__cont">
                        <div class="header__title">REACT PIZZA</div>
                        <div class="header__desc">самая вкусная пицца во вселенной</div>
                    </div>
                </a>
                <div class="header__right">
                    <div class="sort-dropdown">
                        <button class="sort-btn" id="sortBtn">
                            Сортировка по: <span id="sortLabel">${currentSort}</span>
                            <svg width="12" height="12" viewBox="0 0 12 8" fill="none">
                                <path d="M1 1L6 6L11 1" stroke="#2c2c2c" stroke-width="1.5"/>
                            </svg>
                        </button>
                        <ul class="sort-dropdown-menu" id="sortMenu">
                            <li data-sort="популярности (DESC)">популярности ↓</li>
                            <li data-sort="популярности (ASC)">популярности ↑</li>
                            <li data-sort="цене (ASC)">цене ↑</li>
                            <li data-sort="цене (DESC)">цене ↓</li>
                            <li data-sort="алфавиту (ASC)">алфавиту А-Я</li>
                            <li data-sort="алфавиту (DESC)">алфавиту Я-А</li>
                        </ul>
                    </div>
                    <button class="header__btn" id="cartBtn">
                        <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
                            <path d="M5.56667 15.5667C6.30305 15.5667 6.9 14.9697 6.9 14.2333C6.9 13.4969 6.30305 12.9 5.56667 12.9C4.83029 12.9 4.23334 13.4969 4.23334 14.2333C4.23334 14.9697 4.83029 15.5667 5.56667 15.5667Z" stroke="white" stroke-width="1.8"/>
                            <path d="M13.5667 15.5667C14.3031 15.5667 14.9 14.9697 14.9 14.2333C14.9 13.4969 14.3031 12.9 13.5667 12.9C12.8303 12.9 12.2333 13.4969 12.2333 14.2333C12.2333 14.9697 12.8303 15.5667 13.5667 15.5667Z" stroke="white" stroke-width="1.8"/>
                            <path d="M4.01336 4.23333H15.5667L14.4467 9.82666C14.3857 10.1336 14.2188 10.4093 13.975 10.6055C13.7312 10.8018 13.4262 10.906 13.1134 10.9H6.06669C5.74115 10.9028 5.42584 10.7863 5.18023 10.5726C4.93462 10.3589 4.77567 10.0628 4.73336 9.73999L3.72002 2.05999C3.678 1.73948 3.52097 1.44516 3.27816 1.23177C3.03534 1.01839 2.72328 0.900483 2.40002 0.899994H0.900024" stroke="white" stroke-width="1.8"/>
                        </svg>
                        <span class="cart-counter" id="cartCounter">0</span>
                    </button>
                </div>
            </div>
        </header>
        <main class="main">
            <div class="main__row">
                <ul class="main-menu__list">
                    <li><a href="#" data-category="Все" class="main-menu__link main-menu__link--active">Все</a></li>
                    <li><a href="#" data-category="Мясные" class="main-menu__link">Мясные</a></li>
                    <li><a href="#" data-category="Вегетарианская" class="main-menu__link">Вегетарианская</a></li>
                    <li><a href="#" data-category="Гриль" class="main-menu__link">Гриль</a></li>
                    <li><a href="#" data-category="Острые" class="main-menu__link">Острые</a></li>
                    <li><a href="#" data-category="Закрытые" class="main-menu__link">Закрытые</a></li>
                </ul>
            </div>
            <div class="main__type" id="categoryTitle">Все пиццы</div>
            <div class="main__card-grid" id="pizzaGrid"></div>
        </main>
    </div>
    <div class="cart-modal" id="cartModal">
        <div class="cart-modal__overlay"></div>
        <div class="cart-modal__content">
            <div class="cart-modal__header">
                <h2>🛒 Корзина</h2>
                <button class="cart-modal__close" id="closeModal">&times;</button>
            </div>
            <div class="cart-modal__body" id="cartBody"></div>
            <div class="cart-modal__footer">
                <div class="cart-modal__total">
                    <span>Итого:</span>
                    <span id="cartTotal">0</span> ₽
                </div>
                <button class="cart-modal__checkout">Оформить заказ</button>
            </div>
        </div>
    </div>
`;

document.addEventListener('click', (e) => {
    const sortOption = e.target.closest('[data-sort]');
    if (sortOption) {
        currentSort = sortOption.dataset.sort;
        document.getElementById('sortLabel').textContent = currentSort;
        document.getElementById('sortMenu').classList.remove('active');
        render();
        return;
    }

    const sizeBtn = e.target.closest('[data-size]');
    if (sizeBtn) {
        const card = sizeBtn.closest('.main__card');
        const id = Number(card.dataset.id);
        selectedSizes.set(id, Number(sizeBtn.dataset.size));
        render();
        return;
    }

    const doughBtn = e.target.closest('[data-dough]');
    if (doughBtn) {
        const card = doughBtn.closest('.main__card');
        const id = Number(card.dataset.id);
        selectedDoughs.set(id, doughBtn.dataset.dough);
        render();
        return;
    }

    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
        const card = addBtn.closest('.main__card');
        const id = Number(card.dataset.id);
        const size = selectedSizes.get(id);
        const dough = selectedDoughs.get(id);
        addToCart(id, size, dough);
        return;
    }

    const decrease = e.target.closest('[data-decrease]');
    if (decrease) {
        const [id, size, dough] = decrease.dataset.decrease.split('|');
        removeFromCart(Number(id), Number(size), dough);
        return;
    }

    const increase = e.target.closest('[data-increase]');
    if (increase) {
        const [id, size, dough] = increase.dataset.increase.split('|');
        addToCart(Number(id), Number(size), dough);
        return;
    }

    const remove = e.target.closest('[data-remove]');
    if (remove) {
        const [id, size, dough] = remove.dataset.remove.split('|');
        deleteFromCart(Number(id), Number(size), dough);
        return;
    }
});

document.querySelectorAll('[data-category]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        currentCategory = btn.dataset.category;
        document.querySelectorAll('[data-category]').forEach(b => b.classList.remove('main-menu__link--active'));
        btn.classList.add('main-menu__link--active');
        document.getElementById('categoryTitle').textContent = currentCategory === 'Все' ? 'Все пиццы' : currentCategory;
        render();
    });
});

document.getElementById('sortBtn').addEventListener('click', () => {
    document.getElementById('sortMenu').classList.toggle('active');
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.sort-dropdown')) {
        document.getElementById('sortMenu').classList.remove('active');
    }
});

const modal = document.getElementById('cartModal');
document.getElementById('cartBtn').onclick = () => modal.classList.add('cart-modal--open');
document.getElementById('closeModal').onclick = () => modal.classList.remove('cart-modal--open');
document.querySelector('.cart-modal__overlay').onclick = () => modal.classList.remove('cart-modal--open');
document.querySelector('.cart-modal__checkout').onclick = () => {
    alert('✅ Спасибо за заказ!');
    cartItems = [];
    render();
    modal.classList.remove('cart-modal--open');
};

render();