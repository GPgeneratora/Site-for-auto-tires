// Frontend: catalogue, filters, cart and communication with the API.
const api = 'http://localhost:5080/api';
const $ = id => document.getElementById(id);
let tires = [];
let cart = {};
let submitting = false;
const money = value => new Intl.NumberFormat('bg-BG', {style:'currency',currency:'EUR'}).format(value);

function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
}

async function loadTires() {
    try {
        const response = await fetch(api + '/tires');
        if (!response.ok) throw new Error();
        tires = await response.json();
        const selected = $('size').value;
        $('size').replaceChildren(new Option('Всички размери', ''));
        [...new Set(tires.map(t => t.size))].sort().forEach(size => $('size').add(new Option(size, size)));
        $('size').value = selected;
        for (const id of Object.keys(cart)) {
            const tire = tires.find(t => t.id === Number(id));
            if (!tire || !tire.stock) delete cart[id];
            else cart[id] = Math.min(cart[id], tire.stock);
        }
        renderProducts();
        renderCart();
    } catch (error) {
        $('status').textContent = 'Няма връзка със сървъра. Стартирай Backend и презареди страницата.';
    }
}

function renderProducts() {
    const search = $('search').value.toLowerCase().trim();
    const season = $('season').value;
    const size = $('size').value;
    let result = tires.filter(t => (t.brand + ' ' + t.name).toLowerCase().includes(search)
        && (!season || t.season === season) && (!size || t.size === size));
    if ($('sort').value === 'asc') result.sort((a,b) => a.price - b.price);
    if ($('sort').value === 'desc') result.sort((a,b) => b.price - a.price);
    $('status').textContent = result.length ? 'Намерени продукти: ' + result.length : 'Няма гуми с тези критерии.';
    $('products').replaceChildren();
    result.forEach(tire => {
        const card = make('article', undefined, 'product');
        const picture = make('div', undefined, 'product-image');
        const image = make('img'); image.src = 'tire.svg'; image.alt = 'Илюстрация на автомобилна гума';
        picture.append(image);
        const bottom = make('div', undefined, 'product-bottom');
        const add = make('button', 'Добави +', 'primary');
        add.disabled = submitting || (cart[tire.id] || 0) >= Math.min(20, tire.stock);
        add.addEventListener('click', () => changeQuantity(tire.id, 1));
        bottom.append(make('span', money(tire.price), 'price'), add);
        card.append(picture, make('span', tire.season, 'tag'), make('h3', tire.brand + ' ' + tire.name), make('p', tire.size), make('p', 'Наличност: ' + tire.stock + ' бр.'), bottom);
        $('products').append(card);
    });
}

function changeQuantity(id, amount) {
    if (submitting) return;
    const tire = tires.find(t => t.id === Number(id));
    if (!tire) return;
    const quantity = (cart[id] || 0) + amount;
    if (quantity > tire.stock || quantity > 20) return;
    if (quantity <= 0) delete cart[id];
    else cart[id] = quantity;
    $('orderMessage').textContent = '';
    renderCart();
    renderProducts();
}

function renderCart() {
    let count = 0, total = 0;
    $('cartItems').replaceChildren();
    for (const id of Object.keys(cart)) {
        const tire = tires.find(t => t.id === Number(id));
        if (!tire) continue;
        const quantity = cart[id];
        count += quantity; total += quantity * tire.price;
        const line = make('div', undefined, 'cart-line');
        const controls = make('div');
        const minus = make('button', '−'); const plus = make('button', '+');
        minus.disabled = submitting; plus.disabled = submitting || quantity >= Math.min(20, tire.stock);
        minus.addEventListener('click', () => changeQuantity(id,-1));
        plus.addEventListener('click', () => changeQuantity(id,1));
        controls.append(minus, make('span', ' ' + quantity + ' '), plus);
        line.append(make('span', tire.brand + ' ' + tire.name), controls, make('b', money(quantity * tire.price)));
        $('cartItems').append(line);
    }
    if (!count) $('cartItems').append(make('p', 'Количката е празна.'));
    $('cartCount').textContent = count;
    $('total').textContent = money(total);
    $('orderForm').querySelector('button').disabled = !count || submitting;
}

$('search').addEventListener('input', renderProducts);
['season','size','sort'].forEach(id => $(id).addEventListener('change', renderProducts));
$('openCart').addEventListener('click', () => $('cart').showModal());
$('closeCart').addEventListener('click', () => $('cart').close());
$('orderForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting || !Object.keys(cart).length) return;
    const fields = Object.fromEntries(new FormData(event.target));
    const order = {...fields, items: Object.entries(cart).map(([id, quantity]) => ({tireId:Number(id), quantity}))};
    submitting = true; renderCart(); renderProducts();
    $('orderMessage').textContent = 'Изпращане...';
    try {
        const response = await fetch(api + '/orders', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(order)});
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Невалидна поръчка.');
        cart = {}; event.target.reset();
        $('orderMessage').textContent = 'Успешна поръчка №' + data.id + ' — ' + money(data.total);
        await loadTires();
    } catch (error) {
        $('orderMessage').textContent = error.message || 'Поръчката не е изпратена.';
    } finally {
        submitting = false; renderCart(); renderProducts();
    }
});
renderCart();
loadTires();
