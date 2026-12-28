
// =====================================
// EVERGLADE WEB STUDIO
// WEBSITE INTERACTIONS
// =====================================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

// =====================================
// MOBILE NAVIGATION
// =====================================

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        navLinks.classList.toggle("active");

        const isOpen = navLinks.classList.contains("active");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";

    });

    const navigationItems = document.querySelectorAll(".nav-links a");

    function closeMobileNav() {

        navLinks.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

        menuToggle.textContent = "☰";

    }

    navigationItems.forEach(function (link) {

        link.addEventListener("click", closeMobileNav);

    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && navLinks.classList.contains("active")) {
            closeMobileNav();
            menuToggle.focus();
        }

    });

    document.addEventListener("click", function (event) {

        if (!navLinks.classList.contains("active")) return;

        if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
            closeMobileNav();
        }

    });

}


// =====================================
// SCROLL REVEAL ANIMATIONS
// =====================================

const revealElements = document.querySelectorAll(
    ".section-heading, .work-feature, .trust-card, .proof-card, .service-card, .included-strip, .process-step, .pricing-card, .additional-services, .pricing-note, .example-card, .about-content, .about-card, .faq-aside, .faq-item, .inquiry-form-container, .contact-intro"
);

function showAllRevealElements() {
    revealElements.forEach(function (element) {
        element.classList.add("visible");
    });
}

function revealVisibleByScroll() {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

    revealElements.forEach(function (element) {
        if (element.classList.contains("visible")) return;

        const rect = element.getBoundingClientRect();

        if (rect.top < viewportHeight * 0.94 && rect.bottom > 0) {
            element.classList.add("visible");
        }
    });
}

if ("IntersectionObserver" in window) {

    revealElements.forEach(function (element) {
        element.classList.add("reveal");
    });

    const revealObserver = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                revealObserver.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.05,
        rootMargin: "0px 0px -30px 0px"
    });

    revealElements.forEach(function (element) {
        revealObserver.observe(element);
    });

    // Fallback: a scroll check also reveals content if the observer misses it.
    window.addEventListener("scroll", revealVisibleByScroll, { passive: true });
    window.addEventListener("resize", revealVisibleByScroll);
    window.addEventListener("load", revealVisibleByScroll);
    setTimeout(revealVisibleByScroll, 800);

} else {

    showAllRevealElements();

}


// =====================================
// PROMO CAMPAIGN TRACKING (Firestore counters)
// =====================================

// Counts site visits, valid promo code uses and sent inquiries.
// Every valid promo code adds to the same codeApplies total.
// The numbers live in Firestore at promoStats/everglade25. Public visitors
// can only add 1 to a counter. Only the owner can read the totals
// (on promo-stats.html). Each event is counted once per browser tab session.
const PROMO_TRACKING = {
    projectId: "everglade-client-portal",
    apiKey: "AIzaSyAfgVjED5cDZFttjZXzgC5d6-c_BtaqnKI",
    campaignId: "everglade25"
};

function trackPromoEvent(field) {
    if (!PROMO_TRACKING.projectId || !PROMO_TRACKING.apiKey || !PROMO_TRACKING.campaignId) return;
    if (["visits", "codeApplies", "inquiries"].indexOf(field) === -1) return;

    const storageKey = "ewsPromoTracked:" + field;

    try {
        if (window.sessionStorage.getItem(storageKey) === "1") return;
        window.sessionStorage.setItem(storageKey, "1");
    } catch (error) {
        // Private browsing may block sessionStorage. Send the count anyway.
    }

    const project = PROMO_TRACKING.projectId;
    const documentPath = "projects/" + project +
        "/databases/(default)/documents/promoStats/" +
        encodeURIComponent(PROMO_TRACKING.campaignId);
    const url = "https://firestore.googleapis.com/v1/projects/" + project +
        "/databases/(default)/documents:commit?key=" +
        encodeURIComponent(PROMO_TRACKING.apiKey);

    const payload = {
        writes: [{
            transform: {
                document: documentPath,
                fieldTransforms: [
                    { fieldPath: field, increment: { integerValue: "1" } },
                    { fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }
                ]
            }
        }]
    };

    try {
        fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            keepalive: true
        }).catch(function () {
            // Tracking must never break the page.
        });
    } catch (error) {
        // Ignore tracking errors.
    }
}

trackPromoEvent("visits");


// =====================================
// LIMITED PACKAGE OFFER
// =====================================

// Change this block to start or stop the offer.
// The page text, card prices and form estimate update from these values.
// Keep the code off the page: customers get it from the Instagram post.
const PACKAGE_OFFER = {
    active: true,
    amount: 100,
    packages: ["Starter", "Professional", "Premium"],
    code: "EVERGLADE100"
};

// Every valid promo code. One code applies to an inquiry.
// A new valid code replaces the code applied before.
// Each valid code counts in the same "codeApplies" total.
// type "amount" takes a fixed number of dollars off. type "percent" takes a percent off.
const PROMO_CODES = [
    { code: "EVERGLADE100", type: "amount", value: PACKAGE_OFFER.amount },
    // Old code from earlier Instagram posts. It gives the same discount.
    { code: "EVERGLADE25", type: "amount", value: PACKAGE_OFFER.amount },
    { code: "FRIENDDISCOUNT50", type: "percent", value: 50 }
];

let appliedPromoCodes = [];

function formatOfferAmount() {
    return "$" + PACKAGE_OFFER.amount;
}

function formatMoney(value) {
    const n = Math.round((Number(value) || 0) * 100) / 100;
    const whole = Math.abs(n - Math.round(n)) < 0.005;
    if (whole) return "$" + Math.round(n).toLocaleString("en-US");
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function packageGetsOffer(packageName) {
    return PACKAGE_OFFER.packages.indexOf(packageName) !== -1;
}

function findPromoCode(entered) {
    const clean = String(entered || "").trim().toUpperCase();
    if (!clean) return null;
    for (let i = 0; i < PROMO_CODES.length; i++) {
        if (PROMO_CODES[i].code.toUpperCase() === clean) return PROMO_CODES[i];
    }
    return null;
}

function promoDealText(deal) {
    if (!deal) return "";
    if (deal.type === "percent") return deal.value + "% off your total";
    return "$" + deal.value + " off your total";
}

function promoCodesText() {
    return appliedPromoCodes.map(function (deal) { return deal.code; }).join(" + ");
}

function promoCodesSentence() {
    if (appliedPromoCodes.length === 1) return "(code " + appliedPromoCodes[0].code + ")";
    return "(codes " + promoCodesText() + ")";
}

function promoHelpText() {
    if (!PACKAGE_OFFER.active) return "";
    return "Enter the code from our Instagram post to get " + formatOfferAmount() + " off your total. No code? Mention the Instagram offer in your message and I will apply it in your quote.";
}

function getAddonsTotal() {
    let total = 0;
    selectedAddons.forEach(function (addon) {
        total += addon.price * addon.quantity;
    });
    return total;
}

// Discounts apply to the whole estimate: packages and additional services.
function getDiscountAmount(subtotal) {
    if (!PACKAGE_OFFER.active || !appliedPromoCodes.length) return 0;
    if (!(subtotal > 0)) return 0;
    let percent = 0;
    let amount = 0;
    appliedPromoCodes.forEach(function (deal) {
        if (deal.type === "percent") percent += deal.value;
        else amount += deal.value;
    });
    percent = Math.min(percent, 100);
    const discount = Math.round((subtotal * (percent / 100) + amount) * 100) / 100;
    return Math.min(discount, subtotal);
}

function applyOfferToPage() {

    const amountText = formatOfferAmount();

    document.querySelectorAll('[data-offer="amount"]').forEach(function (el) {
        el.textContent = amountText;
    });

    document.querySelectorAll("[data-offer-block]").forEach(function (el) {
        el.hidden = !PACKAGE_OFFER.active;
    });

    if (!PACKAGE_OFFER.active) return;

    document.querySelectorAll(".pricing-card").forEach(function (card) {
        const button = card.querySelector(".package-select");
        const priceHeading = card.querySelector("h3");
        const offerLine = card.querySelector(".pricing-offer");
        if (!button || !priceHeading) return;

        const eligible = packageGetsOffer(button.dataset.package);
        if (offerLine) offerLine.hidden = !eligible;
        if (!eligible || priceHeading.dataset.offerApplied) return;

        const original = parseFloat(String(button.dataset.price).replace(/[^0-9.]/g, "")) || 0;
        if (!(original > 0)) return;

        const sale = Math.max(0, original - PACKAGE_OFFER.amount);

        priceHeading.dataset.offerApplied = "true";
        priceHeading.innerHTML = "";

        const from = document.createElement("span");
        from.className = "pricing-from";
        from.textContent = "Starting at";

        const was = document.createElement("span");
        was.className = "price-was";
        was.textContent = formatMoney(original);
        was.setAttribute("aria-label", "Regular price " + formatMoney(original));

        const now = document.createElement("span");
        now.className = "price-now";
        now.textContent = formatMoney(sale);
        now.setAttribute("aria-label", "Offer price " + formatMoney(sale));

        priceHeading.append(from, " ", was, " ", now);
    });
}

function renderAppliedPromoCodes() {
    const box = document.getElementById("promo-applied");
    if (box) {
        box.textContent = "";
        box.hidden = appliedPromoCodes.length === 0;
        appliedPromoCodes.forEach(function (deal) {
            const chip = document.createElement("span");
            chip.className = "promo-chip";

            const label = document.createElement("span");
            label.textContent = deal.code + " — " + promoDealText(deal);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "promo-chip-remove";
            remove.setAttribute("data-remove-code", deal.code);
            remove.setAttribute("aria-label", "Remove code " + deal.code);
            remove.textContent = "×";

            chip.append(label, remove);
            box.appendChild(chip);
        });
    }

    const hidden = document.getElementById("promo-codes-input");
    if (hidden) hidden.value = promoCodesText();
}

function applyPromoCode() {

    const input = document.getElementById("promo-code");
    const message = document.getElementById("promo-message");
    if (!input || !message) return;

    const entered = input.value.trim().toUpperCase();
    const match = findPromoCode(entered);

    if (!entered) {
        message.textContent = appliedPromoCodes.length
            ? "Enter a new promo code to replace code " + appliedPromoCodes[0].code + "."
            : promoHelpText();
        message.classList.remove("is-error", "is-success");
    } else if (PACKAGE_OFFER.active && match) {
        const already = appliedPromoCodes.some(function (deal) {
            return deal.code === match.code;
        });
        if (already) {
            message.textContent = "Code " + match.code + " is already applied.";
            message.classList.add("is-error");
            message.classList.remove("is-success");
        } else {
            const previous = appliedPromoCodes.length ? appliedPromoCodes[0].code : "";
            appliedPromoCodes = [{ code: match.code, type: match.type, value: match.value }];
            input.value = "";
            renderAppliedPromoCodes();
            message.textContent = "Code accepted — " + promoDealText(match) + "." +
                (previous ? " It replaces code " + previous + "." : "");
            message.classList.add("is-success");
            message.classList.remove("is-error");
            trackPromoEvent("codeApplies");
        }
    } else {
        message.textContent = "That code is not valid.";
        message.classList.add("is-error");
        message.classList.remove("is-success");
    }

    if (typeof updateEstimate === "function") {
        updateEstimate();
    }
}

applyOfferToPage();

(function showInitialPromoMessage() {
    const message = document.getElementById("promo-message");
    if (message && PACKAGE_OFFER.active) {
        message.textContent = promoHelpText();
    }
})();

(function initPromoCodeField() {

    const input = document.getElementById("promo-code");
    const applyButton = document.getElementById("promo-apply");
    if (!input) return;

    if (applyButton) {
        applyButton.addEventListener("click", applyPromoCode);
    }

    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            applyPromoCode();
        }
    });

    input.addEventListener("input", function () {
        const message = document.getElementById("promo-message");
        if (message && message.classList.contains("is-error") && !input.value.trim()) {
            applyPromoCode();
        }
    });

    const appliedBox = document.getElementById("promo-applied");
    if (appliedBox) {
        appliedBox.addEventListener("click", function (event) {
            const button = event.target.closest("[data-remove-code]");
            if (!button) return;

            const code = button.getAttribute("data-remove-code");
            appliedPromoCodes = appliedPromoCodes.filter(function (deal) {
                return deal.code !== code;
            });
            renderAppliedPromoCodes();

            const message = document.getElementById("promo-message");
            if (message) {
                message.textContent = "Code " + code + " removed. " + promoHelpText();
                message.classList.remove("is-error", "is-success");
            }

            if (typeof updateEstimate === "function") updateEstimate();
        });
    }

    renderAppliedPromoCodes();

})();


 // =====================================
 // PACKAGE SELECTION
 // =====================================

let selectedPackagePriceValue = 0;
let selectedPackageNameValue = "";

document.addEventListener("click", function (event) {

    const button = event.target.closest(".package-select");

    if (!button) return;

    const packageName = button.dataset.package;
    const packagePrice = button.dataset.price;

    const selectedPackageName = document.getElementById(
        "selected-package-name"
    );

    const selectedPackagePrice = document.getElementById(
        "selected-package-price"
    );

    const selectedPackageBox = document.getElementById(
        "selected-package"
    );

    const selectedPackageInput = document.getElementById(
        "selected-package-input"
    );

    const selectedPriceInput = document.getElementById(
        "selected-price-input"
    );

    if (
        !packageName ||
        !packagePrice ||
        !selectedPackageName ||
        !selectedPackagePrice ||
        !selectedPackageInput ||
        !selectedPriceInput
    ) {
        console.error("Package selection failed.");
        return;
    }

    selectedPackageName.textContent = packageName;

    selectedPackageInput.value = packageName;

    selectedPriceInput.value = packagePrice;

    selectedPackagePriceValue = parseFloat(
        String(packagePrice).replace(/[^0-9.]/g, "")
    ) || 0;

    selectedPackageNameValue = packageName;

    if (typeof updateEstimate === "function") {
        updateEstimate();
    }

    if (selectedPackageBox) {
        selectedPackageBox.classList.add("active");
    }

    console.log("Selected package:", packageName, packagePrice);

});



// =====================================
// ADDITIONAL SERVICE SELECTION
// =====================================

const addonButtons = document.querySelectorAll(".addon-select");

const selectedAddons = new Map();

const addonsInput = document.getElementById("selected-addons-input");
const addonsList = document.getElementById("selected-addons-list");
const addonsTotal = document.getElementById("selected-addons-total");

addonButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const addonName = button.dataset.addon;
        const addonPrice = Number(button.dataset.price);

        const existing = selectedAddons.get(addonName);

        if (existing) {
            existing.quantity++;
        } else {
            selectedAddons.set(addonName, {
                price: addonPrice,
                quantity: 1
            });
        }

        updateSelectedAddons();

    });

});


function updateSelectedAddons() {

    const addonEntries = Array.from(selectedAddons.entries());

    const total = addonEntries.reduce(function (sum, addon) {
        return sum + addon[1].price * addon[1].quantity;
    }, 0);

    addonsList.innerHTML = "";

    if (addonEntries.length === 0) {

        addonsInput.value = "None";
        addonsList.textContent = "No additional services selected.";
        addonsTotal.textContent = "";

    } else {

        addonEntries.forEach(function (addon) {

            const name = addon[0];
            const price = addon[1].price;
            const quantity = addon[1].quantity;

            const row = document.createElement("div");
            row.className = "selected-addon-row";

            const details = document.createElement("span");

            details.textContent =
                name + " × " + quantity + " — $" +
                (price * quantity).toFixed(2);

            const removeButton = document.createElement("button");

            removeButton.type = "button";
            removeButton.className = "addon-remove";
            removeButton.textContent = "−";

            removeButton.setAttribute(
                "aria-label",
                "Remove one " + name
            );

            removeButton.addEventListener("click", function () {

                const current = selectedAddons.get(name);

                current.quantity--;

                if (current.quantity <= 0) {
                    selectedAddons.delete(name);
                }

                updateSelectedAddons();

            });

            row.appendChild(details);
            row.appendChild(removeButton);

            addonsList.appendChild(row);

        });

        addonsTotal.textContent =
            "Additional services total: $" + total.toFixed(2);

        addonsInput.value = addonEntries.map(function (addon) {
            return addon[0] + " × " + addon[1].quantity +
                " = $" + (addon[1].price * addon[1].quantity).toFixed(2);
        }).join(", ") + " | Total: $" + total.toFixed(2);

    }

    addonButtons.forEach(function (button) {

        const addon = selectedAddons.get(button.dataset.addon);
        const quantity = addon ? addon.quantity : 0;

        button.classList.toggle("selected", quantity > 0);

        button.querySelector(".addon-action").textContent =
            quantity > 0
                ? "✓ Added (" + quantity + ") · Click to add more"
                : "＋ Add to inquiry";

    });

    if (typeof updateEstimate === "function") {
        updateEstimate();
    }

}


// =====================================
// LIVE PRICE ESTIMATE
// =====================================

function updateSelectedPackagePriceText() {

    const selectedPackagePrice = document.getElementById("selected-package-price");
    if (!selectedPackagePrice) return;

    if (!selectedPackageNameValue || !selectedPackagePriceValue) {
        selectedPackagePrice.textContent = "You can also submit a custom project inquiry.";
        return;
    }

    const priceText = formatMoney(selectedPackagePriceValue);
    const addonsValue = getAddonsTotal();
    const subtotal = selectedPackagePriceValue + addonsValue;
    const discount = getDiscountAmount(subtotal);

    if (discount > 0) {
        if (addonsValue > 0) {
            selectedPackagePrice.textContent =
                "Starting price: " + priceText + " · Code discount " +
                formatMoney(discount) + " on package and services · Total " +
                formatMoney(Math.max(0, subtotal - discount));
        } else {
            selectedPackagePrice.textContent =
                "Starting price: " + priceText + " · Offer price " +
                formatMoney(Math.max(0, subtotal - discount)) + " (code applied)";
        }
    } else if (PACKAGE_OFFER.active && packageGetsOffer(selectedPackageNameValue)) {
        selectedPackagePrice.textContent =
            "Starting price: " + priceText + " · Offer price " +
            formatMoney(Math.max(0, selectedPackagePriceValue - PACKAGE_OFFER.amount)) +
            " with our Instagram code";
    } else {
        selectedPackagePrice.textContent = "Starting price: " + priceText;
    }
}

function updateEstimate() {

    const packageEl = document.getElementById("estimate-package");
    const addonsEl = document.getElementById("estimate-addons");
    const totalEl = document.getElementById("estimate-total");
    const totalInput = document.getElementById("estimate-total-input");

    if (!packageEl || !addonsEl || !totalEl) return;

    let addonTotal = 0;
    const addonParts = [];

    selectedAddons.forEach(function (addon, name) {
        addonTotal += addon.price * addon.quantity;
        addonParts.push(name + " × " + addon.quantity + " ($" + (addon.price * addon.quantity) + ")");
    });

    const discount = getDiscountAmount(selectedPackagePriceValue + addonTotal);
    const total = Math.max(0, selectedPackagePriceValue + addonTotal - discount);
    const previousTotal = totalEl.dataset.value ? Number(totalEl.dataset.value) : 0;

    packageEl.textContent = selectedPackagePriceValue
        ? selectedPackageNameValue + " — " + formatMoney(selectedPackagePriceValue)
        : "None selected";

    addonsEl.textContent = formatMoney(addonTotal);

    updateSelectedPackagePriceText();

    const discountRow = document.getElementById("estimate-discount-row");
    const discountEl = document.getElementById("estimate-discount");
    const discountLabel = document.getElementById("estimate-discount-label");
    const offerDiscountInput = document.getElementById("offer-discount-input");

    if (discountRow && discountEl) {
        discountRow.hidden = discount <= 0;
        discountEl.textContent = "−" + formatMoney(discount);
        if (discountLabel) {
            discountLabel.textContent = discount > 0
                ? "Offer discount (" + promoCodesText() + ")"
                : "Offer discount";
        }
    }

    if (offerDiscountInput) {
        offerDiscountInput.value = discount > 0
            ? formatMoney(discount) + " off the total (package and additional services) " + promoCodesSentence()
            : "None";
    }

    totalEl.textContent = formatMoney(total);
    totalEl.dataset.value = String(total);

    if (total > 0 && total !== previousTotal) {
        totalEl.classList.remove("bump");
        void totalEl.offsetWidth;
        totalEl.classList.add("bump");
    }

    if (totalInput) {
        totalInput.value = (selectedPackagePriceValue + addonTotal) > 0
            ? "Package: " + (selectedPackageNameValue || "None") +
              " ($" + selectedPackagePriceValue + "); Add-ons: " +
              (addonParts.length ? addonParts.join(", ") : "None") +
              "; Add-ons total: " + formatMoney(addonTotal) + "; Offer discount: " +
              (discount > 0
                  ? "-" + formatMoney(discount) + " " + promoCodesSentence()
                  : "None") +
              "; Estimated total: " + formatMoney(total)
            : "Not calculated";
    }

}

// =====================================
// WEBSITE LEADS (Firestore inquiries collection)
// =====================================

// Saves each inquiry so Client Hub can pick it up as a new lead.
// This runs after Formspree accepts the form. It must never block the
// thank-you redirect, so errors are ignored. The Firestore rule for
// inquiries must allow public create and owner-only read.
const INQUIRY_FIELDS = {
    name: "name",
    email: "email",
    business: "business",
    website_type: "websiteType",
    budget: "budget",
    message: "message",
    selected_package: "selectedPackage",
    starting_price: "startingPrice",
    additional_services: "additionalServices",
    estimated_total: "estimatedTotal",
    offer_discount: "offerDiscount",
    promo_code: "promoCode"
};

// Keep these limits the same as the inquiries rule in FIREBASE_SETUP.md.
const INQUIRY_LIMITS = {
    name: 120,
    email: 254,
    business: 160,
    website_type: 80,
    budget: 80,
    message: 3000,
    selected_package: 80,
    starting_price: 40,
    additional_services: 600,
    estimated_total: 40,
    offer_discount: 120,
    promo_code: 60
};

function saveInquiryToFirestore() {
    if (!inquiryForm) return;

    const project = PROMO_TRACKING.projectId;
    const apiKey = PROMO_TRACKING.apiKey;
    if (!project || !apiKey) return;

    try {
        const formData = new FormData(inquiryForm);
        const fields = {};

        Object.keys(INQUIRY_FIELDS).forEach(function (inputName) {
            const value = formData.get(inputName);
            const limit = INQUIRY_LIMITS[inputName] || 4000;
            fields[INQUIRY_FIELDS[inputName]] = {
                stringValue: typeof value === "string" ? value.trim().slice(0, limit) : ""
            };
        });

        fields.createdAt = { timestampValue: new Date().toISOString() };

        const url = "https://firestore.googleapis.com/v1/projects/" + project +
            "/databases/(default)/documents/inquiries?key=" +
            encodeURIComponent(apiKey);

        fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fields: fields }),
            keepalive: true
        }).catch(function () {
            // Lead saving must never break the form.
        });
    } catch (error) {
        // Ignore lead saving errors.
    }
}

// =====================================
// FORMSPREE AJAX + THANK YOU REDIRECT
// =====================================

const inquiryForm = document.getElementById("inquiry-form");

if (inquiryForm) {

    inquiryForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const submitButton = inquiryForm.querySelector(
            'button[type="submit"]'
        );

        const formStatus = document.getElementById("form-status");

        function setFormStatus(message, isError) {
            if (!formStatus) return;
            formStatus.textContent = message;
            formStatus.classList.toggle("is-error", !!isError);
        }

        const originalButtonText = submitButton
            ? submitButton.textContent
            : "";

        setFormStatus("", false);

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Sending...";
        }

        try {

            const response = await fetch(inquiryForm.action, {
                method: "POST",
                body: new FormData(inquiryForm),
                headers: {
                    "Accept": "application/json"
                }
            });

            if (response.ok) {

                saveInquiryToFirestore();
                trackPromoEvent("inquiries");

                setFormStatus("Inquiry sent. Opening the thank-you page…", false);

                window.location.href = "thank-you.html";

            } else {

                setFormStatus("Something went wrong. Please try again, or email julian.kepner@icloud.com.", true);

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = originalButtonText;
                }

            }

        } catch (error) {

            setFormStatus("Unable to submit your inquiry. Check your internet connection and try again, or email julian.kepner@icloud.com.", true);

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }

        }

    });

}

// =====================================
// COPY EMAIL BUTTON
// =====================================

const copyEmailButton = document.getElementById("copy-email");

if (copyEmailButton) {

    const copyEmailText = "Copy email";
    let copyEmailTimer = null;

    function showEmailCopied() {

        copyEmailButton.textContent = "Copied!";
        copyEmailButton.classList.add("copied");

        clearTimeout(copyEmailTimer);

        copyEmailTimer = setTimeout(function () {

            copyEmailButton.textContent = copyEmailText;
            copyEmailButton.classList.remove("copied");

        }, 2000);

    }

    function copyEmailFallback(email) {

        const helper = document.createElement("textarea");

        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";

        document.body.appendChild(helper);
        helper.select();

        let copied = false;

        try {
            copied = document.execCommand("copy");
        } catch (error) {
            copied = false;
        }

        document.body.removeChild(helper);

        if (copied) {
            showEmailCopied();
        } else {
            alert("Could not copy the email address. Please select it and copy it by hand.");
        }

    }

    copyEmailButton.addEventListener("click", async function () {

        const email = copyEmailButton.dataset.email;

        if (navigator.clipboard && navigator.clipboard.writeText) {

            try {
                await navigator.clipboard.writeText(email);
                showEmailCopied();
                return;
            } catch (error) {
                copyEmailFallback(email);
                return;
            }

        }

        copyEmailFallback(email);

    });

}

// =====================================
// SCROLL PROGRESS BAR
// =====================================

const scrollProgress = document.getElementById("scroll-progress");

if (scrollProgress) {

    function updateScrollProgress() {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        scrollProgress.style.width = Math.min(100, Math.max(0, percent)) + "%";
    }

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress);
    window.addEventListener("load", updateScrollProgress);
    updateScrollProgress();
}


// =====================================
// ACTIVE NAVIGATION LINK
// =====================================

const navLinksForSections = document.querySelectorAll('.nav-links a[href^="#"]');
const trackedSections = [];

navLinksForSections.forEach(function (link) {
    const id = link.getAttribute("href").slice(1);
    const section = document.getElementById(id);
    if (section) trackedSections.push({ id: id, section: section });
});

if (trackedSections.length && "IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            navLinksForSections.forEach(function (link) {
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === "#" + entry.target.id
                );
            });
        });
    }, {
        rootMargin: "-45% 0px -50% 0px",
        threshold: 0
    });

    trackedSections.forEach(function (item) {
        sectionObserver.observe(item.section);
    });
}


// =====================================
// IMAGE LIGHTBOX
// =====================================

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");

if (lightbox && lightboxImg) {

    let lastFocused = null;

    function openLightbox(image) {
        lastFocused = document.activeElement;

        lightboxImg.src = image.currentSrc || image.src;
        lightboxImg.alt = image.alt || "";
        if (lightboxCaption) {
            lightboxCaption.textContent = image.dataset.caption || image.alt || "";
        }

        lightbox.hidden = false;
        document.body.classList.add("lightbox-open");

        if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
        lightbox.hidden = true;
        lightboxImg.src = "";
        document.body.classList.remove("lightbox-open");

        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus();
        }
    }

    document.addEventListener("click", function (event) {
        const image = event.target.closest("img[data-lightbox]");

        if (image && !event.target.closest("a")) {
            event.preventDefault();
            openLightbox(image);
            return;
        }

        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (lightbox.hidden) return;

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "Tab") {
            event.preventDefault();
            if (lightboxClose) lightboxClose.focus();
            return;
        }

        if (event.key === "Enter" || event.key === " ") {
            const image = event.target.closest && event.target.closest("img[data-lightbox]");
            if (image) {
                event.preventDefault();
                openLightbox(image);
            }
        }
    });

    if (lightboxClose) {
        lightboxClose.addEventListener("click", closeLightbox);
    }
}


// =====================================
// MOBILE CALL TO ACTION
// =====================================

const mobileCta = document.getElementById("mobile-cta");
const contactSection = document.getElementById("contact");
const heroSection = document.getElementById("home");
const pricingSection = document.getElementById("pricing");
const workSection = document.getElementById("work");

if (mobileCta && contactSection && "IntersectionObserver" in window) {

    let heroInView = !!heroSection;
    let contactInView = false;
    let pricingInView = false;
    let workInView = false;

    function updateMobileCta() {
        mobileCta.classList.toggle("is-hidden", heroInView || contactInView || pricingInView || workInView);
    }

    function watchSection(section, setValue) {
        if (!section) return;
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                setValue(entry.isIntersecting);
                updateMobileCta();
            });
        }, { threshold: 0.08 });
        observer.observe(section);
    }

    watchSection(heroSection, function (value) { heroInView = value; });
    watchSection(workSection, function (value) { workInView = value; });
    watchSection(pricingSection, function (value) { pricingInView = value; });
    watchSection(contactSection, function (value) { contactInView = value; });
    updateMobileCta();
}

console.log("Everglade Web Studio website loaded successfully!");
