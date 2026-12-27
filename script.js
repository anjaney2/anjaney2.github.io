const WHATSAPP_NUMBER = "918320952671";

let cart = JSON.parse(localStorage.getItem("anjaneyCart") || "{}");
if (cart.tin15) cart.tin15.price = 3400;
saveCart();

const cartDrawer = document.querySelector(".cart-drawer");
const cartOverlay = document.querySelector(".cart-overlay");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector(".cart-total");
const cartEmpty = document.querySelector(".cart-empty");
const cartFooter = document.querySelector(".cart-footer");

function formatPrice(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function saveCart() {
  localStorage.setItem("anjaneyCart", JSON.stringify(cart));
}

function renderCart() {
  const entries = Object.values(cart);
  if (cartItems) cartItems.innerHTML = "";

  entries.forEach((item) => {
    if (!cartItems) return;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <h3>${item.name}</h3>
        <p>${formatPrice(item.price)}</p>
      </div>
      <div class="quantity" aria-label="Quantity for ${item.name}">
        <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
      </div>
    `;
    cartItems.appendChild(row);
  });

  const count = entries.reduce((sum, item) => sum + item.quantity, 0);
  const total = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (cartCount) cartCount.textContent = count;
  if (cartTotal) cartTotal.textContent = formatPrice(total);
  if (cartEmpty) cartEmpty.classList.toggle("hidden", count > 0);
  if (cartFooter) cartFooter.classList.toggle("hidden", count === 0);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    const { id, name, price } = button.dataset;
    cart[id] = cart[id]
      ? { ...cart[id], quantity: cart[id].quantity + 1 }
      : { id, name, price: Number(price), quantity: 1 };
    saveCart();
    renderCart();
    button.classList.add("added");
    button.firstChild.textContent = "Added ";
    setTimeout(() => {
      button.classList.remove("added");
      button.firstChild.textContent = "Add to cart ";
    }, 900);
  });
});

cartItems?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = cart[button.dataset.id];
  if (!item) return;
  item.quantity += button.dataset.action === "increase" ? 1 : -1;
  if (item.quantity <= 0) delete cart[item.id];
  saveCart();
  renderCart();
});

document.querySelector(".cart-button")?.addEventListener("click", openCart);
document.querySelector(".close-cart")?.addEventListener("click", closeCart);
document.querySelector(".close-cart-shop")?.addEventListener("click", closeCart);
cartOverlay?.addEventListener("click", closeCart);

document.querySelector(".menu-button").addEventListener("click", (event) => {
  const nav = document.querySelector(".nav");
  const isOpen = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".nav").classList.remove("open");
    const menuButton = document.querySelector(".menu-button");
    if (menuButton) menuButton.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll('a[href$=".html"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    closeCart();

    const nav = document.querySelector(".nav");
    nav?.classList.remove("open");
    document.querySelector(".menu-button")?.setAttribute("aria-expanded", "false");

    window.location.assign(link.href);
  });
});

document.addEventListener("click", (event) => {
  const nav = document.querySelector(".nav");
  const menuButton = document.querySelector(".menu-button");
  if (!nav?.classList.contains("open")) return;
  if (nav.contains(event.target) || menuButton?.contains(event.target)) return;
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    const nav = document.querySelector(".nav");
    nav?.classList.remove("open");
    document.querySelector(".menu-button")?.setAttribute("aria-expanded", "false");
  }
});

function buildWhatsAppMessage() {
  const entries = Object.values(cart);
  if (!entries.length) return "Hello, I want to order Anjaney Groundnut Oil.";
  const lines = entries.map((item) => `• ${item.name} × ${item.quantity}`);
  const total = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return `Hello, I want to place an order:\n${lines.join("\n")}\nTotal: ${formatPrice(total)}`;
}

document.querySelector(".checkout-button")?.addEventListener("click", () => {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage())}`, "_blank", "noopener");
});

document.querySelector("#footer-whatsapp")?.addEventListener("click", (event) => {
  event.preventDefault();
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello, I want to order Anjaney Groundnut Oil.")}`, "_blank", "noopener");
});

document.querySelector("#order-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = data.get("name").trim();
  const phone = data.get("phone").trim();
  const email = data.get("email").trim();
  const requirement = data.get("requirement").trim();
  const message = data.get("message").trim();

  const lines = [
    "Hello Real Oil Mill,",
    "I want to make an enquiry.",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
  ];
  if (email) lines.push(`Email: ${email}`);
  lines.push(`Requirement: ${requirement}`);
  if (message) lines.push(`Message: ${message}`);

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  form.reset();
});

renderCart();

if (!document.querySelector(".scroll-top-button")) {
  const scrollTopButton = document.createElement("button");
  scrollTopButton.type = "button";
  scrollTopButton.className = "scroll-top-button";
  scrollTopButton.setAttribute("aria-label", "Scroll to top");
  scrollTopButton.setAttribute("title", "Scroll to top");
  scrollTopButton.innerHTML = "&#8593;";
  scrollTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("scroll", () => {
    scrollTopButton.classList.toggle("visible", window.scrollY > 300);
  }, { passive: true });
  document.body.appendChild(scrollTopButton);
}

const chatWidget = document.createElement("div");
chatWidget.className = "chat-widget";
chatWidget.innerHTML = `
  <div class="chat-panel" aria-hidden="true">
    <div class="chat-header">
      <div class="chat-avatar"><img src="assets/WhatsApp Image 2026-12-26 at 10.58.16 AM.jpeg" alt="Anjaney"></div>
      <div class="chat-header-text"><strong>Anjaney Groundnut Oil</strong><span>Real Oil Mill · Online</span></div>
      <button class="chat-close" type="button" aria-label="Close chat">×</button>
    </div>
    <div class="chat-body">
      <div class="chat-bubble"><strong>Hello! Welcome to Anjaney Groundnut Oil.</strong><br>How can we help you today?</div>
      <div class="chat-options">
        <button class="chat-option" type="button" data-chat="product1"><span>Anjaney Groundnut Oil</span><small>₹3,400</small></button>
        <button class="chat-option" type="button" data-chat="contact"><span>Contact details</span><small>Call / Email</small></button>
        <button class="chat-option" type="button" data-chat="bulk"><span>Bulk requirement</span><small>Custom quantity</small></button>
      </div>
    </div>
  </div>
  <button class="chat-toggle" type="button" aria-label="Open chat" aria-expanded="false">☏</button>
`;
document.body.appendChild(chatWidget);

const chatPanel = chatWidget.querySelector(".chat-panel");
const chatToggle = chatWidget.querySelector(".chat-toggle");
const chatClose = chatWidget.querySelector(".chat-close");
const chatBody = chatWidget.querySelector(".chat-body");

function openChat() {
  chatPanel.classList.add("open");
  chatPanel.setAttribute("aria-hidden", "false");
  chatToggle.setAttribute("aria-expanded", "true");
}

function closeChat() {
  chatPanel.classList.remove("open");
  chatPanel.setAttribute("aria-hidden", "true");
  chatToggle.setAttribute("aria-expanded", "false");
}

chatToggle.addEventListener("click", () => {
  chatPanel.classList.contains("open") ? closeChat() : openChat();
});
chatClose.addEventListener("click", closeChat);

chatWidget.querySelectorAll("[data-chat]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.chat;
    let userText = "";
    let reply = "";
    let whatsappText = "";

    if (action === "product1") {
      userText = "Anjaney Groundnut Oil";
      reply = "<strong>Anjaney Groundnut Oil</strong><br>Price: ₹3,400<br>Pure groundnut oil.";
      whatsappText = "Hello, I want to order Anjaney Groundnut Oil - 15 kg. Price: ₹3,400";
    } else if (action === "contact") {
      userText = "Contact details";
      reply = "<strong>Real Oil Mill</strong><br>Phone: +91 83209 52671<br>Email: realoilmill12@gmail.com";
      whatsappText = "Hello Real Oil Mill, I need your contact details and product information.";
    } else {
      userText = "Bulk requirement";
      reply = "<strong>Bulk requirement</strong><br>Share your quantity and delivery location.";
      whatsappText = "Hello Real Oil Mill, I have a bulk requirement for Anjaney Groundnut Oil.";
    }

    const existingReply = chatBody.querySelector(".chat-reply");
    if (existingReply) existingReply.remove();

    const replyElement = document.createElement("div");
    replyElement.className = "chat-reply";
    replyElement.innerHTML = `
      <div class="chat-bubble" style="margin:12px 0 0 auto;border-radius:12px 4px 12px 12px;background:#dff5e6;text-align:right">${userText}</div>
      <div class="chat-bubble" style="margin-top:8px">${reply}</div>
      <button class="chat-whatsapp" type="button">Chat on WhatsApp <span>→</span></button>
    `;
    chatBody.appendChild(replyElement);
    replyElement.querySelector(".chat-whatsapp").addEventListener("click", () => {
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`, "_blank", "noopener");
    });
    chatBody.scrollTop = chatBody.scrollHeight;
  });
});

closeChat();
