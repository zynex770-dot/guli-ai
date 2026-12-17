
const chat = document.getElementById("chat");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const input = document.getElementById("userInput");
const form = document.getElementById("chatForm");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChat");
const historyBox = document.getElementById("history");
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

let conversations = JSON.parse(
  localStorage.getItem("guli_conversations") || "[]"
);

let currentId = Date.now();

function saveHistory() {
  localStorage.setItem(
    "guli_conversations",
    JSON.stringify(conversations)
  );
}

function addMessage(text, sender) {
  welcome.style.display = "none";

  const wrapper = document.createElement("div");
  wrapper.className = "message " + sender;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = sender === "user" ? "👤" : "✿";

  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;

  wrapper.appendChild(avatar);
  wrapper.appendChild(content);
  messages.appendChild(wrapper);

  chat.scrollTop = chat.scrollHeight;
}

function renderHistory() {
  historyBox.replaceChildren();

  if (!conversations.length) {
    const empty = document.createElement("p");
    empty.className = "empty-history";
    empty.textContent = "Your chats will appear here.";
    historyBox.appendChild(empty);
    return;
  }

  conversations.slice().reverse().forEach(item => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = item.title;
    button.addEventListener("click", () => openConversation(item.id));
    historyBox.appendChild(button);
  });
}

function openConversation(id) {
  const item = conversations.find(c => c.id === id);
  if (!item) return;

  currentId = item.id;
  messages.replaceChildren();
  welcome.style.display = "none";

  item.messages.forEach(message => {
    addMessage(message.text, message.sender);
  });

  sidebar.classList.remove("open");
}

function newChat() {
  currentId = Date.now();
  messages.replaceChildren();
  welcome.style.display = "block";
  input.value = "";
  sidebar.classList.remove("open");
}

function saveConversation(userText, aiText) {
  let item = conversations.find(c => c.id === currentId);

  if (!item) {
    item = {
      id: currentId,
      title: userText.slice(0, 35),
      messages: []
    };
    conversations.push(item);
  }

  item.messages.push(
    { text: userText, sender: "user" },
    { text: aiText, sender: "ai" }
  );

  saveHistory();
  renderHistory();
}

function showTyping() {
  const wrapper = document.createElement("div");
  wrapper.className = "message";
  wrapper.id = "typing";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = "✿";

  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = "GULI_AI is thinking...";

  wrapper.append(avatar, content);
  messages.appendChild(wrapper);
  chat.scrollTop = chat.scrollHeight;
}

async function askAI(userText) {
  /*
    Keyingi bosqichda bu yerga server API manzilini ulaymiz.
    Hozircha AI server ulanmagan.
  */
  await new Promise(resolve => setTimeout(resolve, 500));

  return "GULI_AI hozircha sinov rejimida. Haqiqiy AI javoblarini olish uchun keyingi bosqichda Groq API serverini ulaymiz. 🌸";
}

async function sendMessage(text) {
  const userText = text.trim();
  if (!userText || sendBtn.disabled) return;

  addMessage(userText, "user");
  input.value = "";
  input.style.height = "auto";
  sendBtn.disabled = true;

  showTyping();

  try {
    const answer = await askAI(userText);

    document.getElementById("typing")?.remove();
    addMessage(answer, "ai");

    saveConversation(userText, answer);
  } catch (error) {
    document.getElementById("typing")?.remove();
    addMessage("Xatolik yuz berdi. Keyinroq urinib ko‘ring.", "ai");
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 140) + "px";
});

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

newChatBtn.addEventListener("click", newChat);

menuBtn.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

renderHistory();
