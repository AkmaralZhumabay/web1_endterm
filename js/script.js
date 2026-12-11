// Book information 
const books = {
    "cruel-prince": {
        title: "The Cruel Prince",
        author: "Holly Black",
        price: 4500,
        category: "fantasy",
        rating: 5,
        image: "images/cruel-prince.jpg",
        description: "A mortal girl grows up in the dangerous world of faeries, where power, betrayal and ambition rule."
    },

    "resurrect-40": {
        title: "Rise Again in 40 Days",
        author: "Medina Mirai",
        price: 3800,
        category: "fantasy",
        rating: 4.5,
        image: "images/rise-again-40-days.jpg",
        description: "After losing his life, a young boy has forty days to find and save the one person who can bring him back."
    },

    "richest-man": {
        title: "The Richest Man in Babylon",
        author: "George S. Clason",
        price: 4000,
        category: "psychology",
        rating: 5,
        image: "images/richest-man.jpg",
        description: "Timeless financial lessons about saving, managing money and building wealth through simple stories."
    },

    "atomic-habits": {
        title: "Atomic Habits",
        author: "James Clear",
        price: 5200,
        category: "psychology",
        rating: 5,
        image: "images/atomic-habits.webp",
        description: "A practical guide to building good habits, breaking bad ones and making small changes that lead to big results."
    },

    "crime-punishment": {
        title: "Crime and Punishment",
        author: "Fyodor Dostoevsky",
        price: 4800,
        category: "classic",
        rating: 5,
        image: "images/crime-and-punishment.jpg",
        description: "A psychological novel about crime, guilt, moral struggles and the search for redemption."
    },

    "ushqan-uya": {
        title: "Ushqan Uya",
        author: "Bauyrzhan Momyshuly",
        price: 3500,
        category: "classic",
        rating: 5,
        image: "images/ushqan-uya.jpg",
        description: "An autobiographical story about childhood, family, Kazakh traditions and the values that shape a person."
    },

    "orient-express": {
        title: "Murder on the Orient Express",
        author: "Agatha Christie",
        price: 4200,
        category: "detective",
        rating: 5,
        image: "images/orient-express.jpg",
        description: "Hercule Poirot investigates a mysterious murder aboard a train where every passenger has something to hide."
    },

    "sherlock-holmes": {
        title: "The Adventures of Sherlock Holmes",
        author: "Conan Doyle",
        price: 4300,
        category: "detective",
        rating: 5,
        image: "images/sherlock-holmes.jpg",
        description: "A collection of mysteries solved by Sherlock Holmes and his loyal companion Dr. Watson."
    }
};


// Get cart from local storage or initialize an empty cart
function getCart() {
    return JSON.parse(localStorage.getItem("bookCart")) || [];
}


// Save cart to local storage
function saveCart(cart) {
    localStorage.setItem("bookCart", JSON.stringify(cart));
}


// Add book to cart when "Add to Cart" button is clicked
$(document).on("click", ".add-to-cart", function () {

    const bookId = String($(this).attr("data-book-id"));

    if (!books[bookId]) {
        console.error("Book not found:", bookId);
        showNotification("This book could not be added.");
        return;
    }

    let cart = getCart();

    const existingBook = cart.find(item => item.id === bookId);

    if (existingBook) {

        existingBook.quantity++;

    } else {

        cart.push({
            id: bookId,
            quantity: 1
        });

    }

    saveCart(cart);

    showNotification("Book added to your cart!");

});


// Show notification message jQuery function to display a notification message with fade-in and fade-out effects
function showNotification(message) {

    $("#notification")
        .stop(true, true)
        .text(message)
        .fadeIn(300)
        .delay(1500)
        .fadeOut(500);
}


// Display cart items on the cart page, calculating total price and item count
function displayCart() {

    let cart = getCart();
    const cartItems = $("#cartItems");

    if (!cartItems.length) {
        return;
    }

    cartItems.empty();

    let total = 0;
    let itemCount = 0;

    // Remove invalid books from the cart
    cart = cart.filter(item => books[item.id]);

    saveCart(cart);

    // Check if cart is empty
    if (cart.length === 0) {

        $("#emptyCart").show();
        $(".cart-summary").hide();

        $("#cartCount").text(0);
        $("#cartTotal").text("0 ₸");

        return;

    }

    $("#emptyCart").hide();
    $(".cart-summary").show();

    // Display every book in the cart
    cart.forEach(item => {

        const book = books[item.id];

        const itemTotal = book.price * item.quantity;

        total += itemTotal;
        itemCount += item.quantity;

        const cartItem = `
            <div class="cart-item">

                <img src="${book.image}" alt="${book.title}">

                <div class="flex-grow-1">

                    <h5 class="serif">${book.title}</h5>

                    <p class="text-muted">${book.author}</p>

                    <p>${book.price.toLocaleString("en-US")} ₸</p>

                </div>

                <div>

                    <input
                        type="number"
                        class="quantity-input"
                        min="1"
                        max="99"
                        value="${item.quantity}"
                        data-id="${item.id}">

                    <p class="mt-2 fw-bold">
                        ${itemTotal.toLocaleString("en-US")} ₸
                    </p>

                    <button class="remove-btn"
                        data-id="${item.id}">
                        Remove
                    </button>

                </div>

            </div>
        `;

        cartItems.append(cartItem);

    });

    $("#cartCount").text(itemCount);
    $("#cartTotal").text(total.toLocaleString("en-US") + " ₸");

}


// Update quantity when the input value changes, ensuring it stays within the range of 1 to 99
$(document).on("change", ".quantity-input", function () {

    const bookId = $(this).data("id");

    const quantity = Math.min(
        99,
        Math.max(1, parseInt($(this).val()) || 1)
    );

    $(this).val(quantity);

    let cart = getCart();

    const item = cart.find(book => book.id === bookId);

    if (item) {
        item.quantity = quantity;
    }

    saveCart(cart);

    displayCart();

});


// Remove book from cart when the "Remove" button is clicked, with a slide-up animation for visual feedback
$(document).on("click", ".remove-btn", function () {

    const bookId = $(this).data("id");

    let cart = getCart();

    cart = cart.filter(item => item.id !== bookId);

    saveCart(cart);

    $(this).closest(".cart-item").slideUp(300, function () {
        displayCart();
    });

    showNotification("Book removed from cart.");

});


// Search and filter functionality
let selectedCategory = "all";

$("#bookSearch").on("input", function () {
    filterBooks();
});


// Filter books by category 
$(".filter-btn").on("click", function () {

    $(".filter-btn").removeClass("active");

    $(this).addClass("active");

    selectedCategory = $(this).attr("data-category");

    filterBooks();

});


// Apply search and category filters to the book list, showing or hiding books based on the search text and selected category
function filterBooks() {

    const searchText = $("#bookSearch").val().toLowerCase().trim();

    let visibleBooks = 0;

    $(".book-item").each(function () {

        const title = $(this).attr("data-title").toLowerCase();
        const author = $(this).attr("data-author").toLowerCase();
        const category = $(this).attr("data-category");

        const matchesSearch =
            title.includes(searchText) ||
            author.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        const shouldShow = matchesSearch && matchesCategory;

        $(this).toggle(shouldShow);

        if (shouldShow) {
            visibleBooks++;
        }

    });

    $("#noBooks").toggle(visibleBooks === 0);

}


// Home page search form submission, redirecting to the books page with the search query as a URL parameter
$("#homeSearch").on("submit", function (event) {

    event.preventDefault();

    const searchText = $("#homeSearchInput").val();

    window.location.href =
        "books.html?q=" + encodeURIComponent(searchText);

});


// Read search from home page 
const searchParams = new URLSearchParams(window.location.search);

if ($("#bookSearch").length && searchParams.has("q")) {

    $("#bookSearch").val(searchParams.get("q"));

    filterBooks();

}


// Read category from home page (bookshelf links)
if ($("#bookSearch").length && searchParams.has("category")) {

    const category = searchParams.get("category");
    const button = $('.filter-btn[data-category="' + category + '"]');

    if (button.length) {
        button.trigger("click");
    }

}


// Book details modal
$("#bookModal").on("show.bs.modal", function (event) {

    const button = $(event.relatedTarget);

    const title = button.data("title");
    const description = button.data("description");

    $("#modalTitle").text(title);
    $("#modalDescription").text(description);

});


// Contact form validation
$("#contactForm").on("submit", function (event) {

    event.preventDefault();

    const form = this;

    if (form.checkValidity()) {

        $("#formSuccess").fadeIn(300);

        form.reset();

        form.classList.remove("was-validated");

    } else {

        form.classList.add("was-validated");

        form.reportValidity();

    }

});


// Checkout button
$("#checkoutBtn").on("click", function () {

    const cart = getCart();

    if (cart.length === 0) {
        showNotification("Your cart is empty.");
        return;
    }

    alert("Thank you for visiting Paper & Pages! This is a demo checkout.");

    saveCart([]);

    displayCart();

});



// Check book images and replace with placeholder if they fail to load, ensuring a consistent user experience even when book cover images are unavailable
$(document).ready(function () {

    $("img.book-cover, img.featured-book, .cart-item img").on("error", function () {

        $(this).attr(
            "src",
            "https://placehold.co/300x450/F3E4D5/171313?text=Book+Cover"
        );

    });

});


// Page initialization, displaying the cart and applying a fade-in effect to book cards for a smoother visual experience
$(document).ready(function () {

    // Display cart when the cart page opens
    displayCart();

    // Show book cards with a small fade effect
    $(".book-card").hide().fadeIn(500);

});
