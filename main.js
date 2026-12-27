const productsContainer = document.getElementById("products-container");
const productModal = document.getElementById("product-modal");
const closeModalButton = document.getElementById("close-modal");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalDescription = document.getElementById("modal-description");
const modalCategory = document.getElementById("modal-category");
const modalPrice = document.getElementById("modal-price");
const modalRating = document.getElementById("modal-rating");
const cartList = document.getElementById("cart-list");
const totalQuantity = document.getElementById("total-quantity");
const totalPrice = document.getElementById("total-price");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const categoryFilter = document.getElementById("category-filter");
const minPriceInput = document.getElementById("min-price");
const maxPriceInput = document.getElementById("max-price");
const paginationContainer = document.getElementById("pagination");
const sortFilter = document.getElementById("sort-filter");

let currentPage = 1;
const productsPerPage = 12;
let totalPages = 0;
let products = [];
let cart = [];
let searchQuery = "";

async function getProducts() {
  const skip = (currentPage - 1) * productsPerPage;

  let url = "";

  if (searchQuery) {
    url = `https://dummyjson.com/products/search?q=${encodeURIComponent(searchQuery)}&limit=0`;
  } else if (categoryFilter.value) {
    url = `https://dummyjson.com/products/category/${categoryFilter.value}?limit=0`;
  } else {
    url = "https://dummyjson.com/products?limit=0";
  }

  const response = await fetch(url);
  const data = await response.json();

  let filteredProducts = data.products;

  if (searchQuery && categoryFilter.value) {
    filteredProducts = filteredProducts.filter(
      (product) => product.category === categoryFilter.value,
    );
  }

  if (minPriceInput.value !== "") {
    filteredProducts = filteredProducts.filter(
      (product) => product.price >= Number(minPriceInput.value),
    );
  }

  if (maxPriceInput.value !== "") {
    filteredProducts = filteredProducts.filter(
      (product) => product.price <= Number(maxPriceInput.value),
    );
  }

  if (sortFilter.value === "price") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortFilter.value === "rating") {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  } else if (sortFilter.value === "name") {
    filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
  }

  totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  products = filteredProducts.slice(skip, skip + productsPerPage);

  displayProducts(products);
  displayPagination();
}

function displayProducts(products) {
  productsContainer.innerHTML = "";

  products.forEach((product) => {
    const productCard = document.createElement("div");

    productCard.classList.add("product-card");

    productCard.innerHTML = `
      <img src="${product.thumbnail}" alt="${product.title}">

      <h3>${product.title}</h3>

      <p class="product-price">$${product.price}</p>

      <div class="product-buttons">
        <button class="view-details-btn" data-id="${product.id}">
            View Details
        </button>
        <button class="add-to-cart-btn" data-id="${product.id}">
            Add to Cart
        </button>
      </div>
    `;

    productsContainer.appendChild(productCard);
  });
}

async function getCategories() {
  const response = await fetch("https://dummyjson.com/products/category-list");

  const categories = await response.json();

  categories.forEach((category) => {
    const option = document.createElement("option");

    option.value = category;
    option.textContent = category;

    categoryFilter.appendChild(option);
  });

  getProducts();
}

function displayPagination() {
  paginationContainer.innerHTML = "";

  if (totalPages <= 1) {
    return;
  }

  const prevButton = document.createElement("button");
  prevButton.textContent = "Previous";
  prevButton.disabled = currentPage === 1;

  prevButton.addEventListener("click", () => {
    currentPage--;
    getProducts();
  });

  paginationContainer.appendChild(prevButton);

  let pages = [];

  if (currentPage <= 3) {
    pages = [1, 2, 3, 4, "...", totalPages];
  } else if (currentPage >= totalPages - 2) {
    pages = [
      1,
      "...",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  } else {
    pages = [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  }

  pages.forEach((page) => {
    if (page === "...") {
      const dots = document.createElement("span");
      dots.textContent = "...";
      paginationContainer.appendChild(dots);
      return;
    }

    const pageButton = document.createElement("button");

    pageButton.textContent = page;

    if (page === currentPage) {
      pageButton.classList.add("active");
    }

    pageButton.addEventListener("click", () => {
      currentPage = page;
      getProducts();
    });

    paginationContainer.appendChild(pageButton);
  });

  const nextButton = document.createElement("button");
  nextButton.textContent = "Next";
  nextButton.disabled = currentPage === totalPages;

  nextButton.addEventListener("click", () => {
    currentPage++;
    getProducts();
  });

  paginationContainer.appendChild(nextButton);
}

function showProductDetails(product) {
  modalImage.src = product.thumbnail;
  modalImage.alt = product.title;

  modalTitle.textContent = product.title;
  modalDescription.textContent = product.description;
  modalCategory.textContent = product.category;
  modalPrice.textContent = product.price;
  modalRating.textContent = product.rating;

  productModal.style.display = "flex";
}

productsContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("view-details-btn")) {
    const productId = Number(e.target.dataset.id);

    const selectedProduct = products.find(
      (product) => product.id === productId,
    );

    showProductDetails(selectedProduct);
  }

  if (e.target.classList.contains("add-to-cart-btn")) {
    const productId = Number(e.target.dataset.id);

    const selectedProduct = products.find(
      (product) => product.id === productId,
    );

    addToCart(selectedProduct);
  }
});

closeModalButton.addEventListener("click", () => {
  productModal.style.display = "none";
});

productModal.addEventListener("click", (e) => {
  if (e.target === productModal) {
    productModal.style.display = "none";
  }
});

function addToCart(product) {
  cart.push(product);

  displayCart();
}

function displayCart() {
  cartList.innerHTML = "";

  let quantity = 0;
  let price = 0;

  cart.forEach((product) => {
    const cartItem = document.createElement("li");

    cartItem.classList.add("cart-item");

    cartItem.innerHTML = `
      <span>${product.title} - $${product.price}</span>
      <button class="remove-btn" data-id="${product.id}">
        Remove
      </button>
    `;

    cartList.appendChild(cartItem);

    quantity++;
    price += product.price;
  });

  totalQuantity.textContent = quantity;
  totalPrice.textContent = price.toFixed(2);
}

function removeFromCart(productId) {
  cart = cart.filter((product) => product.id !== productId);

  displayCart();
}

cartList.addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-btn")) {
    const productId = Number(e.target.dataset.id);

    removeFromCart(productId);
  }
});

searchButton.addEventListener("click", () => {
  searchQuery = searchInput.value.trim();

  currentPage = 1;

  getProducts();
});

getCategories();

sortFilter.addEventListener("change", () => {
  currentPage = 1;
  getProducts();
});
