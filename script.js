import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
    getDatabase,
    ref,
    push,
    set,
    onValue
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyDYa0duH4drLI8ddgjUwN44SVf5HUbWTrg",
    authDomain: "gift-a0e18.firebaseapp.com",
    databaseURL: "https://gift-a0e18-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "gift-a0e18",
    appId: "1:607597902433:web:092d282185c7dab9d2c820"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const giftsRef = ref(db, "gifts");

const giftsLayer = document.getElementById("giftsLayer");
const giftCount = document.getElementById("giftCount");
const leaveGiftBtn = document.getElementById("leaveGiftBtn");
const addModal = document.getElementById("addModal");
const closeAddModal = document.getElementById("closeAddModal");
const giftForm = document.getElementById("giftForm");
const senderInput = document.getElementById("senderInput");
const messageInput = document.getElementById("messageInput");
const submitGiftBtn = document.getElementById("submitGiftBtn");
const giftOptions = document.querySelectorAll(".gift-option");

const viewModal = document.getElementById("viewModal");
const closeViewModal = document.getElementById("closeViewModal");
const viewGiftImg = document.getElementById("viewGiftImg");
const viewSender = document.getElementById("viewSender");
const viewMessage = document.getElementById("viewMessage");

const GIFT_IMAGES = {
    "gift1.png": "images/gift1.png",
    "gift2.png": "images/gift2.png",
    "gift3.png": "images/gift3.png"
};

let selectedGift = "gift1.png";

giftOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
        giftOptions.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedGift = btn.dataset.gift;
    });
});

leaveGiftBtn.addEventListener("click", () => {
    addModal.classList.remove("hidden");
});

closeAddModal.addEventListener("click", () => {
    addModal.classList.add("hidden");
});

closeViewModal.addEventListener("click", () => {
    viewModal.classList.add("hidden");
});

addModal.addEventListener("click", (e) => {
    if (e.target === addModal) addModal.classList.add("hidden");
});

viewModal.addEventListener("click", (e) => {
    if (e.target === viewModal) viewModal.classList.add("hidden");
});

function getRandomTreePosition() {
    const y = 20 + Math.random() * 58;
    const progress = (y - 20) / 58;
    const halfWidth = 6 + progress * 26;
    const x = 50 + (Math.random() * 2 - 1) * halfWidth;
    return {
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2))
    };
}

giftForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = senderInput.value.trim().slice(0, 30);
    const message = messageInput.value.trim().slice(0, 200);
    if (!name || !message) return;

    submitGiftBtn.disabled = true;
    submitGiftBtn.textContent = "Hanging...";

    try {
        const pos = getRandomTreePosition();
        const newGiftRef = push(giftsRef);
        await set(newGiftRef, {
            name,
            message,
            picture: selectedGift,
            x: pos.x,
            y: pos.y
        });
        giftForm.reset();
        giftOptions.forEach((b) => b.classList.remove("selected"));
        giftOptions[0].classList.add("selected");
        selectedGift = "gift1.png";
        addModal.classList.add("hidden");
    } catch (err) {
        console.error("Failed to add gift:", err);
        alert("Could not save gift. Check your Firebase config and rules.");
    } finally {
        submitGiftBtn.disabled = false;
        submitGiftBtn.textContent = "Hang Gift";
    }
});

onValue(giftsRef, (snapshot) => {
    giftsLayer.innerHTML = "";
    const data = snapshot.val();

    if (!data) {
        giftCount.textContent = "0 gifts";
        return;
    }

    const gifts = Object.values(data);
    const total = gifts.length;
    giftCount.textContent = `${total} ${total === 1 ? "gift" : "gifts"}`;

    gifts.forEach((gift) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gift-item";
        btn.style.left = `${gift.x}%`;
        btn.style.top = `${gift.y}%`;
        btn.setAttribute("aria-label", `Gift from ${gift.name}`);

        const giftSrc = GIFT_IMAGES[gift.picture] || GIFT_IMAGES["gift1.png"];

        const img = document.createElement("img");
        img.src = giftSrc;
        img.alt = "Gift";

        btn.appendChild(img);
        btn.addEventListener("click", () => {
            viewGiftImg.src = giftSrc;
            viewSender.textContent = `From ${gift.name}`;
            viewMessage.textContent = gift.message;
            viewModal.classList.remove("hidden");
        });

        giftsLayer.appendChild(btn);
    });
}, (err) => {
    console.error("Failed to load gifts:", err);
    giftCount.textContent = "Could not load gifts";
});

const canvas = document.getElementById("snowCanvas");
const ctx = canvas.getContext("2d");
let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

const flakes = Array.from({ length: 65 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1 + Math.random() * 2.5,
    s: 0.4 + Math.random() * 1.1,
    d: Math.random() * 0.6 - 0.3
}));

window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

function animateSnow() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.beginPath();
    for (const f of flakes) {
        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        f.y += f.s;
        f.x += f.d;
        if (f.y > height) {
            f.y = -5;
            f.x = Math.random() * width;
        }
        if (f.x > width) f.x = 0;
        if (f.x < 0) f.x = width;
    }
    ctx.fill();
    requestAnimationFrame(animateSnow);
}

animateSnow();