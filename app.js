// ==========================================
// Mini Bus Mock Data & Config
// ==========================================

const DESTINATIONS = [
    {
        id: "rt-cyber",
        type: "express",
        title: "Neo Metro Hub (NMH) to Silicon Valley East (SVE)",
        subtitle: "CyberCruiser VIP Express",
        location: "Highway 101 Hyperlane",
        rating: 4.95,
        reviews: 450,
        price: 45,
        tag: "WiFi • USB",
        category: "popular",
        image: "minibus_hero.jpg",
        details: {
            fleet: "CyberCruiser Fleet",
            duration: "45m",
            stops: "Direct Express"
        }
    },
    {
        id: "rt-coastal",
        type: "scenic",
        title: "Pacific Coastline Loop (PCL)",
        subtitle: "Oceanic Panorama Shuttle",
        location: "Highway 1 Shoreline",
        rating: 4.88,
        reviews: 280,
        price: 32,
        tag: "Glass Skydeck",
        category: "deals",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
        details: {
            fleet: "SolarCruiser Fleet",
            duration: "2h 15m",
            stops: "3 Scenic Viewpoints"
        }
    },
    {
        id: "rt-summit",
        type: "scenic",
        title: "Sky Summit Alpine Corridor",
        subtitle: "Summit Cruiser 4WD Electric",
        location: "Andermatt Mountain Pass",
        rating: 4.92,
        reviews: 165,
        price: 38,
        tag: "Heated Seats",
        category: "popular",
        image: "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=600&q=80",
        details: {
            fleet: "Summit Shuttles",
            duration: "1h 30m",
            stops: "Ski Resorts Area"
        }
    },
    {
        id: "rt-citypod",
        type: "city",
        title: "Downtown Crossing to Innovation District Hub",
        subtitle: "CityPod Autonomous Shuttle",
        location: "Metro Core Lanes",
        rating: 4.70,
        reviews: 580,
        price: 8,
        tag: "Eco Electric",
        category: "deals",
        image: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80",
        details: {
            fleet: "CityPod Fleets",
            duration: "12m",
            stops: "Frequent Commute"
        }
    }
];

// App State
let appState = {
    currentTab: "home",
    searchType: "express",
    filterCategory: "all",
    selectedItem: null,
    currentUser: JSON.parse(localStorage.getItem("minibus_user")) || null,
    bookings: JSON.parse(localStorage.getItem("minibus_tickets")) || [],
    walletBalance: parseFloat(localStorage.getItem("minibus_wallet")) || 150.00,
    appliedDiscount: 0,
    paymentMethod: "wallet" // "wallet" or "card"
};

// UI Selectors
const navItems = document.querySelectorAll(".nav-menu .nav-item");
const viewSections = document.querySelectorAll(".view-section");
const searchTabs = document.querySelectorAll(".search-tab");
const searchForms = document.querySelectorAll(".search-form");
const offersGrid = document.getElementById("offers-grid");
const filterBtns = document.querySelectorAll(".filter-btn");
const bookingsContainer = document.getElementById("bookings-container");

// Wallet Selectors
const walletHud = document.getElementById("wallet-hud");
const walletBalanceVal = document.getElementById("wallet-balance-val");
const checkoutWalletBal = document.getElementById("checkout-wallet-bal");

// Auth Selectors
const tabLoginTrigger = document.getElementById("tab-login-trigger");
const tabSignupTrigger = document.getElementById("tab-signup-trigger");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const sidebarProfile = document.getElementById("sidebar-profile");
const welcomeHeading = document.getElementById("welcome-heading");
const welcomeSub = document.getElementById("welcome-sub");

// Modal Selectors
const bookingModal = document.getElementById("booking-modal");
const closeModalBtn = document.getElementById("close-modal");
const modalItemType = document.getElementById("modal-item-type");
const modalItemTitle = document.getElementById("modal-item-title");
const modalItemSubtitle = document.getElementById("modal-item-subtitle");
const interactiveContent = document.getElementById("interactive-content");
const passengerCodeDisplay = document.getElementById("passenger-code-display");

// Promo selectors
const promoCodeInput = document.getElementById("promo-code-input");
const btnApplyPromo = document.getElementById("btn-apply-promo");
const promoFeedbackLbl = document.getElementById("promo-feedback-lbl");
const couponDiscountRow = document.getElementById("coupon-discount-row");
const summaryDiscount = document.getElementById("summary-discount");

// Payment Selection Toggles
const payModeWallet = document.getElementById("pay-mode-wallet");
const payModeCard = document.getElementById("pay-mode-card");
const walletPaymentView = document.getElementById("wallet-payment-view");
const cardPaymentView = document.getElementById("card-payment-view");

// Summary Selectors
const summaryDate = document.getElementById("summary-date");
const summarySelectionRow = document.getElementById("summary-selection-row");
const summarySelection = document.getElementById("summary-selection");
const summaryBasePrice = document.getElementById("summary-base-price");
const summaryTaxes = document.getElementById("summary-taxes");
const summaryTotal = document.getElementById("summary-total");
const btnConfirmPayment = document.getElementById("btn-confirm-payment");

// Toast Container
const toastContainer = document.getElementById("toast-container");

// Timer tracking for live GPS simulators
let gpsSimulationIntervals = [];

// ==========================================
// Application Core & Init
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    initAuthUI();
    renderRoutes();
    renderBookings();
    initTheme();
    setupEventListeners();
});

// Setup Events
function setupEventListeners() {
    // Navigation routing logic
    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const target = item.getAttribute("data-target");
            
            if ((target === "explore" || target === "my-bookings") && !appState.currentUser) {
                showToast(`<i class="fa-solid fa-lock" style="color: var(--accent-purple);"></i> Please login or register to book tickets.`);
                navigateToTab("login");
                return;
            }

            navigateToTab(target);
        });
    });

    // Landing Hero Call to Action
    document.getElementById("hero-cta-btn").addEventListener("click", () => {
        if (!appState.currentUser) {
            showToast(`<i class="fa-solid fa-lock" style="color: var(--accent-purple);"></i> Let's sign you in first!`);
            navigateToTab("login");
        } else {
            navigateToTab("explore");
        }
    });

    // Auth Form Toggle Buttons
    tabLoginTrigger.addEventListener("click", () => {
        tabLoginTrigger.classList.add("active");
        tabSignupTrigger.classList.remove("active");
        loginForm.classList.add("active");
        signupForm.classList.remove("active");
    });

    tabSignupTrigger.addEventListener("click", () => {
        tabSignupTrigger.classList.add("active");
        tabLoginTrigger.classList.remove("active");
        signupForm.classList.add("active");
        loginForm.classList.remove("active");
    });

    // Form Submission Actions
    loginForm.addEventListener("submit", handleLoginSubmit);
    signupForm.addEventListener("submit", handleSignupSubmit);

    // Search Tabs (Express, City, Scenic)
    searchTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            searchTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            
            const type = tab.getAttribute("data-type");
            appState.searchType = type;
            
            searchForms.forEach(form => form.classList.remove("active"));
            document.getElementById(`form-${type}`).classList.add("active");
        });
    });

    // Filtering Tabs (All, Popular, Deals)
    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            appState.filterCategory = btn.getAttribute("data-filter");
            renderRoutes();
        });
    });

    // Promo Code Apply Trigger
    btnApplyPromo.addEventListener("click", handleApplyPromo);

    // Payment Mode Toggles
    payModeWallet.addEventListener("click", () => {
        appState.paymentMethod = "wallet";
        payModeWallet.classList.add("active");
        payModeCard.classList.remove("active");
        walletPaymentView.style.display = "flex";
        cardPaymentView.style.display = "none";
    });

    payModeCard.addEventListener("click", () => {
        appState.paymentMethod = "card";
        payModeCard.classList.add("active");
        payModeWallet.classList.remove("active");
        cardPaymentView.style.display = "flex";
        walletPaymentView.style.display = "none";
    });

    // Close Modal Events
    closeModalBtn.addEventListener("click", hideModal);
    bookingModal.addEventListener("click", (e) => {
        if (e.target === bookingModal) hideModal();
    });

    // Confirm Booking Click
    btnConfirmPayment.addEventListener("click", processMockBooking);

    // Search Form Submits
    document.getElementById("btn-search-express").addEventListener("click", handleSearchSubmit);
    document.getElementById("btn-search-city").addEventListener("click", handleSearchSubmit);
    document.getElementById("btn-search-scenic").addEventListener("click", handleSearchSubmit);
}

// Global View Tab Switcher
function navigateToTab(target) {
    appState.currentTab = target;
    
    navItems.forEach(item => {
        if (item.getAttribute("data-target") === target) {
            item.classList.add("active");
        } else {
            item.classList.remove("active");
        }
    });

    viewSections.forEach(section => {
        if (section.id === `${target}-view` || (target === "my-bookings" && section.id === "my-bookings-view")) {
            section.classList.add("active-view");
        } else {
            section.classList.remove("active-view");
        }
    });

    if (target === "my-bookings") {
        renderBookings();
    }
}

// Wallet Update Helpers
function updateWalletUI() {
    walletBalanceVal.innerText = appState.walletBalance.toFixed(2);
    checkoutWalletBal.innerText = appState.walletBalance.toFixed(2);
    localStorage.setItem("minibus_wallet", appState.walletBalance);
}

// Authentication Logic
function initAuthUI() {
    const user = appState.currentUser;
    const navExplore = document.getElementById("nav-explore");
    const navBookings = document.getElementById("nav-bookings");
    const navLoginBtn = document.getElementById("nav-login-btn");

    if (user) {
        welcomeHeading.innerText = `Welcome Back, ${user.name}!`;
        welcomeSub.innerText = `Where is your Mini Bus taking you today?`;
        
        navExplore.querySelector(".lock-indicator")?.remove();
        navBookings.querySelector(".lock-indicator")?.remove();
        
        navLoginBtn.innerHTML = `<i class="fa-solid fa-right-from-bracket"></i> Sign Out`;
        navLoginBtn.setAttribute("data-target", "logout");
        navLoginBtn.onclick = handleSignOut;

        // Show Wallet hud
        walletHud.style.display = "flex";
        updateWalletUI();

        sidebarProfile.innerHTML = `
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="User Profile" class="avatar">
            <div class="profile-info">
                <span class="name">${user.name}</span>
                <span class="status">Premium Voyager</span>
            </div>
        `;
    } else {
        welcomeHeading.innerText = `Welcome to Mini Bus`;
        welcomeSub.innerText = `Autonomous, ultra-fast, premium shuttle commutes.`;

        if (!navExplore.querySelector(".lock-indicator")) {
            navExplore.innerHTML = `<i class="fa-solid fa-route"></i> Explore Routes <i class="fa-solid fa-lock lock-indicator"></i>`;
        }
        if (!navBookings.querySelector(".lock-indicator")) {
            navBookings.innerHTML = `<i class="fa-solid fa-receipt"></i> My Tickets <i class="fa-solid fa-lock lock-indicator"></i>`;
        }

        navLoginBtn.innerHTML = `<i class="fa-solid fa-right-to-bracket"></i> Login / Register`;
        navLoginBtn.setAttribute("data-target", "login");
        navLoginBtn.onclick = null;

        // Hide Wallet hud
        walletHud.style.display = "none";

        sidebarProfile.innerHTML = `
            <div class="guest-profile">
                <i class="fa-solid fa-user-astronaut guest-avatar"></i>
                <div class="profile-info">
                    <span class="name">Guest Voyager</span>
                    <span class="status">Offline</span>
                </div>
            </div>
        `;
    }
}

function handleLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    
    const mockUser = {
        name: "Alina Chen",
        email: email,
        memberId: "NM-8451"
    };

    appState.currentUser = mockUser;
    localStorage.setItem("minibus_user", JSON.stringify(mockUser));
    
    initAuthUI();
    showToast(`<i class="fa-solid fa-circle-check" style="color: var(--accent-green);"></i> Welcome back, ${mockUser.name}!`);
    navigateToTab("explore");
}

function handleSignupSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("signup-name").value;
    const email = document.getElementById("signup-email").value;

    const mockUser = {
        name: name,
        email: email,
        memberId: "NM-" + Math.floor(1000 + Math.random() * 9000)
    };

    appState.currentUser = mockUser;
    localStorage.setItem("minibus_user", JSON.stringify(mockUser));

    initAuthUI();
    showToast(`<i class="fa-solid fa-user-astronaut" style="color: var(--accent-green);"></i> Voyager account created successfully!`);
    navigateToTab("explore");
}

function handleSignOut(e) {
    e.preventDefault();
    appState.currentUser = null;
    localStorage.removeItem("minibus_user");
    initAuthUI();
    showToast(`<i class="fa-solid fa-right-from-bracket" style="color: var(--accent-purple);"></i> Signed out successfully.`);
    navigateToTab("home");
}

// Promo Code validation
function handleApplyPromo() {
    const code = promoCodeInput.value.trim().toUpperCase();
    if (!code) return;

    if (code === "CYBER50") {
        appState.appliedDiscount = 0.5; // 50% discount
        promoFeedbackLbl.innerHTML = `Coupon 'CYBER50' Applied! (50% Off)`;
        promoFeedbackLbl.style.color = "var(--accent-green)";
    } else if (code === "WELCOME") {
        appState.appliedDiscount = 5; // Flat $5 off
        promoFeedbackLbl.innerHTML = `Coupon 'WELCOME' Applied! ($5 Off)`;
        promoFeedbackLbl.style.color = "var(--accent-green)";
    } else {
        appState.appliedDiscount = 0;
        promoFeedbackLbl.innerHTML = `Invalid promo code.`;
        promoFeedbackLbl.style.color = "#ef4444";
    }

    recalculateTotalPrice();
}

function recalculateTotalPrice() {
    const seatItem = interactiveContent.querySelector(".seat-item.selected");
    if (!seatItem) return;

    const isVip = seatItem.getAttribute("data-vip") === "true";
    const basePrice = isVip ? appState.selectedItem.price + 10 : appState.selectedItem.price;

    let discountVal = 0;
    if (appState.appliedDiscount === 0.5) {
        discountVal = basePrice * 0.5;
    } else if (appState.appliedDiscount === 5) {
        discountVal = Math.min(5, basePrice);
    }

    const taxes = 3.50;
    const finalTotal = basePrice - discountVal + taxes;

    summaryBasePrice.innerText = `$${basePrice.toFixed(2)}`;
    
    if (discountVal > 0) {
        couponDiscountRow.style.display = "flex";
        summaryDiscount.innerText = `-$${discountVal.toFixed(2)}`;
    } else {
        couponDiscountRow.style.display = "none";
    }

    summaryTotal.innerText = `$${finalTotal.toFixed(2)}`;
}

// Theme Switcher Logic
function initTheme() {
    const themeBtn = document.getElementById("theme-toggle-btn");
    const storedTheme = localStorage.getItem("minibus_theme") || "dark";
    document.documentElement.setAttribute("data-theme", storedTheme);
    updateThemeIcon(storedTheme);

    themeBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const nextTheme = currentTheme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", nextTheme);
        localStorage.setItem("minibus_theme", nextTheme);
        updateThemeIcon(nextTheme);
    });
}

function updateThemeIcon(theme) {
    const icon = document.querySelector("#theme-toggle-btn i");
    if (theme === "dark") {
        icon.className = "fa-solid fa-sun";
    } else {
        icon.className = "fa-solid fa-moon";
    }
}

// ==========================================
// Rendering Functions
// ==========================================

function renderRoutes() {
    offersGrid.innerHTML = "";
    
    let items = DESTINATIONS;
    if (appState.filterCategory !== "all") {
        items = DESTINATIONS.filter(item => item.category === appState.filterCategory);
    }
    
    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "dest-card";
        card.innerHTML = `
            <div class="card-image-box">
                <img src="${item.image}" alt="${item.title}">
                <span class="card-tag">${item.tag}</span>
            </div>
            <div class="card-content">
                <div class="card-meta">
                    <span class="type-indicator"><i class="${getTypeIcon(item.type)}"></i> ${item.type.toUpperCase()} RIDE</span>
                    <span class="rating"><i class="fa-solid fa-star"></i> ${item.rating}</span>
                </div>
                <h3 class="card-title">${item.title}</h3>
                <p class="card-location"><i class="fa-solid fa-bus"></i> ${item.subtitle}</p>
                <div class="card-footer">
                    <div class="price-box">
                        <span class="lbl">One-way ticket</span>
                        <span class="price">$${item.price}<span>/seat</span></span>
                    </div>
                    <button class="book-btn" onclick="openBookingFlow('${item.id}')">Book Seat</button>
                </div>
            </div>
        `;
        offersGrid.appendChild(card);
    });
}

function getTypeIcon(type) {
    switch (type) {
        case "express": return "fa-solid fa-bolt";
        case "city": return "fa-solid fa-city";
        case "scenic": return "fa-solid fa-mountain-sun";
        default: return "fa-solid fa-bus-simple";
    }
}

function renderBookings() {
    // Clear any active GPS simulators
    gpsSimulationIntervals.forEach(clearInterval);
    gpsSimulationIntervals = [];

    bookingsContainer.innerHTML = "";
    if (appState.bookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="empty-state" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                <i class="fa-solid fa-bus" style="font-size: 3rem; margin-bottom: 1rem; color: var(--text-muted);"></i>
                <p>No active bus tickets. Start exploring routes!</p>
            </div>
        `;
        return;
    }

    appState.bookings.forEach((booking, idx) => {
        const item = document.createElement("div");
        item.className = "booking-item";
        item.innerHTML = `
            <div class="booking-top-row">
                <div class="booking-main-info">
                    <div class="booking-icon">
                        <i class="${getTypeIcon(booking.type)}"></i>
                    </div>
                    <div class="booking-details">
                        <h3>${booking.title}</h3>
                        <p><i class="fa-regular fa-calendar"></i> ${booking.date}</p>
                    </div>
                </div>
                <div class="booking-status confirmed">Confirmed</div>
            </div>
            
            <div class="booking-meta-grid">
                <div class="meta-col">
                    <span class="label">Ticket ID</span>
                    <span class="value">${booking.id}</span>
                </div>
                <div class="meta-col">
                    <span class="label">Seat Number</span>
                    <span class="value">${booking.selection || 'General Admission'}</span>
                </div>
                <div class="meta-col">
                    <span class="label">Price Paid</span>
                    <span class="value" style="color: var(--accent-green);">$${booking.total.toFixed(2)}</span>
                </div>
            </div>

            <!-- Embedded Live GPS route simulation panel -->
            <div class="live-tracker-box">
                <div class="tracker-header">
                    <span><i class="fa-solid fa-satellite"></i> LIVE GPS STREAMING</span>
                    <span id="tracker-percentage-${idx}">Shuttle Departing...</span>
                </div>
                <div class="tracker-path">
                    <div class="tracker-progress-line" id="tracker-line-${idx}"></div>
                    <div class="tracker-bus-icon" id="tracker-bus-${idx}"><i class="fa-solid fa-bus-simple"></i></div>
                </div>
            </div>
        `;
        bookingsContainer.appendChild(item);

        // Initiate GPS tracker simulation progress
        setupGPSTransitSimulation(idx);
    });
}

// GPS Simulator progress calculations
function setupGPSTransitSimulation(idx) {
    let progress = 0;
    const line = document.getElementById(`tracker-line-${idx}`);
    const bus = document.getElementById(`tracker-bus-${idx}`);
    const label = document.getElementById(`tracker-percentage-${idx}`);

    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 4) + 1;
        if (progress >= 100) {
            progress = 100;
            label.innerHTML = `Arrived at destination`;
            clearInterval(interval);
        } else {
            label.innerHTML = `Transit progress: ${progress}%`;
        }

        line.style.width = `${progress}%`;
        bus.style.left = `${progress}%`;
    }, 1000);

    gpsSimulationIntervals.push(interval);
}

// ==========================================
// Booking Flow & seat selections
// ==========================================

window.openBookingFlow = function(itemId) {
    if (!appState.currentUser) {
        showToast(`<i class="fa-solid fa-lock" style="color: var(--accent-purple);"></i> Please login to access seat layout selectors.`);
        navigateToTab("login");
        return;
    }

    const item = DESTINATIONS.find(d => d.id === itemId);
    if (!item) return;

    appState.selectedItem = item;

    // Reset promo states
    appState.appliedDiscount = 0;
    promoCodeInput.value = "";
    promoFeedbackLbl.innerHTML = "";
    couponDiscountRow.style.display = "none";

    // Fill Modal info
    modalItemType.innerText = `${item.type.toUpperCase()} FLEET`;
    modalItemTitle.innerText = item.title;
    modalItemSubtitle.innerHTML = `<i class="fa-solid fa-bus-simple"></i> ${item.subtitle} • AC • Free Charging Ports`;
    
    let dateVal = "2026-07-25";
    if (item.type === "express") dateVal = document.getElementById("route-date").value;
    if (item.type === "city") dateVal = "2026-07-25";
    if (item.type === "scenic") dateVal = document.getElementById("scenic-date").value;

    summaryDate.innerText = formatDateString(dateVal);
    summaryBasePrice.innerText = `$${item.price.toFixed(2)}`;
    
    const taxes = 3.50;
    summaryTaxes.innerText = `$${taxes.toFixed(2)}`;
    
    const total = item.price + taxes;
    summaryTotal.innerText = `$${total.toFixed(2)}`;

    // Set custom passenger pass code visual
    passengerCodeDisplay.value = `ID: ${appState.currentUser.memberId} (${appState.currentUser.name})`;

    // Default payment method
    payModeWallet.click();

    renderMiniBusSeatSelector();
    showModal();
};

function renderMiniBusSeatSelector() {
    interactiveContent.innerHTML = `
        <div class="minibus-layout-container">
            <div class="minibus-cockpit">
                <div class="driver-seat">
                    <i class="fa-solid fa-user-gear"></i>
                    <span>Driver Deck</span>
                </div>
                <div class="minibus-entrance">Entrance</div>
            </div>
            
            <div class="minibus-seats-grid">
                <!-- Row 1 -->
                <div class="seat-item vip-premium" data-seat="01" data-vip="true">01</div>
                <div class="seat-walkway"></div>
                <div class="seat-item occupied" data-seat="02" data-vip="false">02</div>
                <div class="seat-item" data-seat="03" data-vip="false">03</div>
                
                <!-- Row 2 -->
                <div class="seat-item vip-premium" data-seat="04" data-vip="true">04</div>
                <div class="seat-walkway"></div>
                <div class="seat-item" data-seat="05" data-vip="false">05</div>
                <div class="seat-item" data-seat="06" data-vip="false">06</div>

                <!-- Row 3 -->
                <div class="seat-item" data-seat="07" data-vip="false">07</div>
                <div class="seat-walkway"></div>
                <div class="seat-item occupied" data-seat="08" data-vip="false">08</div>
                <div class="seat-item" data-seat="09" data-vip="false">09</div>

                <!-- Row 4 -->
                <div class="seat-item" data-seat="10" data-vip="false">10</div>
                <div class="seat-walkway"></div>
                <div class="seat-item" data-seat="11" data-vip="false">11</div>
                <div class="seat-item" data-seat="12" data-vip="false">12</div>

                <!-- Row 5 -->
                <div class="seat-item" data-seat="13" data-vip="false">13</div>
                <div class="seat-walkway"></div>
                <div class="seat-item" data-seat="14" data-vip="false">14</div>
                <div class="seat-item" data-seat="15" data-vip="false">15</div>
            </div>

            <div class="minibus-legend">
                <div class="legend-item"><div class="legend-color available"></div> Standard</div>
                <div class="legend-item"><div class="legend-color available vip"></div> VIP Single</div>
                <div class="legend-item"><div class="legend-color occupied"></div> Taken</div>
                <div class="legend-item"><div class="legend-color selected"></div> Selected</div>
            </div>
        </div>
    `;

    const seats = interactiveContent.querySelectorAll(".seat-item:not(.occupied)");
    seats.forEach(seat => {
        seat.addEventListener("click", () => {
            seats.forEach(s => s.classList.remove("selected"));
            seat.classList.add("selected");
            
            const seatNo = seat.getAttribute("data-seat");
            const isVip = seat.getAttribute("data-vip") === "true";
            
            const basePrice = isVip ? appState.selectedItem.price + 10 : appState.selectedItem.price;
            const textDesc = isVip ? `Seat ${seatNo} (VIP Single)` : `Seat ${seatNo} (Standard)`;
            
            summarySelection.innerText = textDesc;
            recalculateTotalPrice();
        });
    });

    if (seats.length > 0) {
        seats[0].click();
    }
}

// ==========================================
// Mock Ticket confirmation
// ==========================================

function processMockBooking() {
    const item = appState.selectedItem;
    if (!item) return;

    const totalVal = parseFloat(summaryTotal.innerText.replace("$", ""));

    // Wallet balance validation
    if (appState.paymentMethod === "wallet") {
        if (appState.walletBalance < totalVal) {
            showToast(`<i class="fa-solid fa-circle-exclamation" style="color: #ef4444;"></i> Insufficient wallet balance. Add credits or use Credit Card.`);
            return;
        }
    }

    btnConfirmPayment.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Reserving Seat...`;
    btnConfirmPayment.disabled = true;

    setTimeout(() => {
        const ticketId = "tk-" + Math.floor(1000 + Math.random() * 9000);
        const dateStr = summaryDate.innerText;
        const selectionStr = summarySelection.innerText;

        // Subtract wallet points if paid via wallet
        if (appState.paymentMethod === "wallet") {
            appState.walletBalance -= totalVal;
            updateWalletUI();
        }

        const newBooking = {
            id: ticketId,
            title: item.title,
            type: item.type,
            date: dateStr,
            selection: selectionStr,
            total: totalVal,
            status: "confirmed"
        };

        appState.bookings.unshift(newBooking);
        localStorage.setItem("minibus_tickets", JSON.stringify(appState.bookings));

        btnConfirmPayment.innerHTML = `Book Ticket <i class="fa-solid fa-arrow-right"></i>`;
        btnConfirmPayment.disabled = false;
        hideModal();
        
        showToast(`<i class="fa-solid fa-ticket-simple" style="color: var(--accent-green);"></i> Ticket generated! ID: ${ticketId}`);

        setTimeout(() => {
            navigateToTab("my-bookings");
        }, 1000);

    }, 1200);
}

// ==========================================
// Auxiliary utilities
// ==========================================

function showModal() {
    bookingModal.classList.add("active");
}

function hideModal() {
    bookingModal.classList.remove("active");
}

function handleSearchSubmit(e) {
    e.preventDefault();
    showToast(`<i class="fa-solid fa-wifi" style="color: var(--accent-purple);"></i> Accessing real-time satellite GPS tracking...`);
}

function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = message;
    
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(50px)";
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

function formatDateString(dateStr) {
    if (!dateStr) return "";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
}
