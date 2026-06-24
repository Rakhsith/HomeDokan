// Load cart
let cart = JSON.parse(localStorage.getItem("homeDokanCart")) || [];

// Save cart
function saveCart() {
    localStorage.setItem("homeDokanCart", JSON.stringify(cart));
}

// Get current user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem("homeDokanUser")) || null;
}

// Toast message
function showToast(message) {
    let oldToast = document.querySelector(".custom-toast");
    if (oldToast) oldToast.remove();

    let toast = document.createElement("div");
    toast.className =
        "custom-toast position-fixed top-0 end-0 m-3 bg-success text-white px-4 py-2 rounded shadow";
    toast.style.zIndex = "9999";
    toast.style.maxWidth = "350px";
    toast.innerText = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Get product from card
function getProduct(button) {
    let card = button.closest(".card");

    let name =
        card.querySelector("h3,h4,h5,h6")?.innerText || "Product";

    let priceText =
        card.querySelector(".product-price")?.innerText ||
        card.querySelector(".text-success")?.innerText ||
        "Rs. 0";

    let price = parseInt(priceText.replace(/[^\d]/g, "")) || 0;

    let img = card.querySelector("img")?.src || "";

    return {
        name,
        price,
        quantity: 1,
        img
    };
}

// Add to cart
function addToCart(product) {
    let existing = cart.find(item => item.name === product.name);

    if (existing) {
        existing.quantity += product.quantity;
    } else {
        cart.push(product);
    }

    saveCart();
    updateCartCount();
    showToast(product.name + " added to cart!");
}

// Remove item
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);

    saveCart();
    updateCartCount();
}

// Clear cart
function clearCart(showMessage = true) {
    cart = [];
    saveCart();
    updateCartCount();

    if (showMessage) {
        showToast("Cart cleared!");
    }
}

// Change quantity
function changeQty(name, value) {
    let item = cart.find(item => item.name === name);

    if (!item) return;

    item.quantity += value;

    if (item.quantity <= 0) {
        removeFromCart(name);
        return;
    }

    saveCart();
    updateCartCount();
}

// Update cart badge
function updateCartCount() {
    let total = cart.reduce((sum, item) => sum + item.quantity, 0);

    let cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.innerText = total;
    }
}

// Signup
function signup() {
    let name = document.getElementById("signupName")?.value.trim();
    let email = document.getElementById("signupEmail")?.value.trim();
    let password = document.getElementById("signupPass")?.value.trim();

    if (!name || !email || !password) {
        showToast("Fill all fields");
        return;
    }

    let users = JSON.parse(localStorage.getItem("homeDokanUsers")) || [];

    let exists = users.find(user => user.email === email);

    if (exists) {
        showToast("Email already exists");
        return;
    }

    let newUser = {
        name,
        email,
        password,
        joined: new Date().toLocaleDateString()
    };

    users.push(newUser);

    localStorage.setItem("homeDokanUsers", JSON.stringify(users));
    localStorage.setItem("homeDokanUser", JSON.stringify(newUser));

    let modal = bootstrap.Modal.getInstance(
        document.getElementById("signupModal")
    );

    if (modal) modal.hide();

    updateAuthUI();
    showToast("Signup successful!");
}

// Login
function login() {
    let email = document.getElementById("loginEmail")?.value.trim();
    let password = document.getElementById("loginPass")?.value.trim();

    if (!email || !password) {
        showToast("Enter email and password");
        return;
    }

    let users = JSON.parse(localStorage.getItem("homeDokanUsers")) || [];

    let existingUser = users.find(u => u.email === email);

    // Account not found → open signup modal
    if (!existingUser) {
        showToast("Account not found. Redirecting to signup...");

        let loginModal = bootstrap.Modal.getInstance(
            document.getElementById("loginModal")
        );

        if (loginModal) loginModal.hide();

        setTimeout(() => {
            let signupModal = new bootstrap.Modal(
                document.getElementById("signupModal")
            );

            signupModal.show();

            let signupEmail = document.getElementById("signupEmail");
            if (signupEmail) signupEmail.value = email;
        }, 500);

        return;
    }

    // Wrong password
    if (existingUser.password !== password) {
        showToast("Incorrect password");
        return;
    }

    // Login success
    localStorage.setItem(
        "homeDokanUser",
        JSON.stringify(existingUser)
    );

    let modal = bootstrap.Modal.getInstance(
        document.getElementById("loginModal")
    );

    if (modal) modal.hide();

    updateAuthUI();
    showToast("Login successful!");
}

// Logout
function logout() {
    localStorage.removeItem("homeDokanUser");

    updateAuthUI();

    let profileModal = bootstrap.Modal.getInstance(
        document.getElementById("userProfileModal")
    );

    if (profileModal) profileModal.hide();

    showToast("Logged out");
}

// Update auth UI
function updateAuthUI() {
    let accountBtn = document.getElementById("accountBtn");
    let logoutBtn = document.getElementById("logoutBtn");

    if (!accountBtn) return;

    let user = getCurrentUser();

    if (user) {
        accountBtn.innerText = "👤 " + user.name;
        accountBtn.setAttribute("data-bs-toggle", "modal");
        accountBtn.setAttribute("data-bs-target", "#userProfileModal");

        if (logoutBtn) logoutBtn.classList.remove("d-none");

        loadProfile();
    } else {
        accountBtn.innerText = "Account";
        accountBtn.setAttribute("data-bs-toggle", "modal");
        accountBtn.setAttribute("data-bs-target", "#loginModal");

        if (logoutBtn) logoutBtn.classList.add("d-none");
    }
}

// Load profile
function loadProfile() {
    let user = getCurrentUser();

    if (!user) return;

    let profileName = document.getElementById("profileName");
    let profileEmail = document.getElementById("profileEmail");
    let profileJoined = document.getElementById("profileJoined");
    let profileCartCount = document.getElementById("profileCartCount");
    let profileAvatar = document.getElementById("profileAvatar");

    if (profileName) profileName.innerText = user.name;
    if (profileEmail) profileEmail.innerText = user.email;
    if (profileJoined) profileJoined.innerText = user.joined || "Today";

    let total = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (profileCartCount) profileCartCount.innerText = total;

    if (profileAvatar) {
        profileAvatar.innerText = user.name.charAt(0).toUpperCase();
    }
}

// Global click events
document.addEventListener("click", function (event) {
    if (event.target.classList.contains("add-to-cart")) {
        addToCart(getProduct(event.target));
    }

    if (event.target.id === "loginBtn") {
        login();
    }

    if (event.target.id === "signupBtn") {
        signup();
    }

    if (
        event.target.id === "logoutBtn" ||
        event.target.id === "profileLogoutBtn"
    ) {
        logout();
    }
});

// Init
document.addEventListener("DOMContentLoaded", function () {
    updateCartCount();
    updateAuthUI();
});