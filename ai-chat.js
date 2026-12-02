
/* =========================================
   TOOLORA AI - MIDNIGHT AURORA V5
========================================= */

const WORKER_URL = "https://toolora-ai.yt3766701.workers.dev";
const STORAGE_KEY = "toolora_aurora_chats_v5";
const OLD_STORAGE_KEY = "toolora_history";

const $ = id => document.getElementById(id);

const input = $("prompt");
const sendBtn = $("send");
const chatBox = $("chatBox");
const typing = $("typing");
const welcome = $("welcome");
const historyBox = $("chatHistory");
const historyEmpty = $("historyEmpty");
const searchInput = $("searchChats");

let chats = loadChats();
let activeChatId = chats[0]?.id || null;
let isSending = false;


/* =========================================
   STORAGE
========================================= */

function uid() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
}

function loadChats() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (Array.isArray(saved)) {
            return saved;
        }
    } catch (error) {
        console.warn("Chat storage could not be read.", error);
    }

    // Import previous Toolora history if available
    try {
        const old = JSON.parse(localStorage.getItem(OLD_STORAGE_KEY));

        if (Array.isArray(old) && old.length) {
            const messages = old
                .filter(item =>
                    item &&
                    typeof item.text === "string" &&
                    ["user", "ai"].includes(item.sender)
                )
                .map(item => ({
                    text: item.text,
                    sender: item.sender
                }));

            if (messages.length) {
                const imported = [{
                    id: uid(),
                    title: "Previous conversation",
                    messages,
                    updatedAt: Date.now()
                }];

                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(imported)
                );

                return imported;
            }
        }
    } catch (error) {
        console.warn("Previous chat history unavailable.", error);
    }

    return [];
}

function saveChats() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch (error) {
        console.error("Could not save chats:", error);
        alert("Browser storage is full. Some chat history may not be saved.");
    }
}

function activeChat() {
    return chats.find(chat => chat.id === activeChatId);
}


/* =========================================
   CHAT MANAGEMENT
========================================= */

function newChat() {
    if (isSending) return;

    const chat = {
        id: uid(),
        title: "New conversation",
        messages: [],
        updatedAt: Date.now()
    };

    chats.unshift(chat);
    activeChatId = chat.id;

    saveChats();
    renderChat();
    renderHistory();
    closeSidebar();

    input.focus();
}

function deleteChat(id) {
    if (!confirm("Delete this conversation permanently?")) return;

    chats = chats.filter(chat => chat.id !== id);

    if (activeChatId === id) {
        activeChatId = chats[0]?.id || null;
    }

    saveChats();
    renderChat();
    renderHistory();
}

function clearCurrentChat() {
    const chat = activeChat();

    if (!chat || !chat.messages.length) {
        alert("This conversation is already empty.");
        return;
    }

    if (!confirm("Clear all messages in this conversation?")) return;

    chat.messages = [];
    chat.title = "New conversation";
    chat.updatedAt = Date.now();

    saveChats();
    renderChat();
    renderHistory();
}

function makeTitle(text) {
    const title = text.trim().replace(/\s+/g, " ");

    return title.length > 35
        ? title.substring(0, 35) + "..."
        : title || "New conversation";
}


/* =========================================
   MESSAGE RENDERING
========================================= */

function createMessage(message, index) {
    const isUser = message.sender === "user";

    const row = document.createElement("div");
    row.className = "message-row " +
        (isUser ? "user-row" : "ai-row");

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = isUser ? "👤" : "✦";

    const content = document.createElement("div");
    content.className = "message-content";

    const author = document.createElement("div");
    author.className = "message-author";
    author.textContent = isUser ? "You" : "Toolora AI";

    const text = document.createElement("div");
    text.className = "message-text";

    // textContent prevents HTML/script injection
    text.textContent = String(message.text);

    content.append(author, text);

    if (!isUser) {
        const actions = document.createElement("div");
        actions.className = "message-actions";

        const copy = document.createElement("button");
        copy.type = "button";
        copy.textContent = "Copy response";
        copy.dataset.action = "copy";
        copy.dataset.index = index;

        actions.appendChild(copy);

        if (index === (activeChat()?.messages.length || 0) - 1) {
            const regenerate = document.createElement("button");
            regenerate.type = "button";
            regenerate.textContent = "↻ Regenerate";
            regenerate.dataset.action = "regenerate";

            actions.appendChild(regenerate);
        }

        content.appendChild(actions);
    }

    row.append(avatar, content);

    return row;
}

function renderChat() {
    const chat = activeChat();

    chatBox.innerHTML = "";

    const hasMessages = Boolean(chat?.messages?.length);

    welcome.style.display = hasMessages ? "none" : "flex";

    if (chat && Array.isArray(chat.messages)) {
        chat.messages.forEach((message, index) => {
            chatBox.appendChild(createMessage(message, index));
        });
    }

    typing.style.display = "none";
    scrollBottom();
}

function scrollBottom() {
    requestAnimationFrame(() => {
        $("workspace").scrollTop = $("workspace").scrollHeight;
    });
}


/* =========================================
   SAVE MESSAGE
========================================= */

function addMessage(text, sender, chatId = activeChatId) {
    const chat = chats.find(item => item.id === chatId);

    if (!chat) return;

    chat.messages.push({
        text: String(text),
        sender
    });

    if (
        sender === "user" &&
        chat.title === "New conversation"
    ) {
        chat.title = makeTitle(text);
    }

    chat.updatedAt = Date.now();

    chats.sort((a, b) => b.updatedAt - a.updatedAt);

    saveChats();

    if (activeChatId === chatId) {
        renderChat();
    }

    renderHistory();
}


/* =========================================
   HISTORY SIDEBAR
========================================= */

function renderHistory() {
    const query = searchInput.value.trim().toLowerCase();

    historyBox.innerHTML = "";

    const filtered = chats.filter(chat =>
        (chat.title || "").toLowerCase().includes(query)
    );

    historyEmpty.style.display = filtered.length ? "none" : "block";

    if (!chats.length) {
        historyEmpty.textContent = "Start a conversation to see it here.";
    } else if (!filtered.length) {
        historyEmpty.textContent = "No matching conversations.";
    }

    filtered.forEach(chat => {
        const item = document.createElement("div");
        item.className = "history-item";

        if (chat.id === activeChatId) {
            item.classList.add("active");
        }

        const title = document.createElement("span");
        title.className = "history-title";
        title.textContent = chat.title || "New conversation";

        const remove = document.createElement("button");
        remove.className = "delete-chat";
        remove.type = "button";
        remove.textContent = "×";
        remove.title = "Delete chat";

        remove.addEventListener("click", event => {
            event.stopPropagation();
            deleteChat(chat.id);
        });

        item.append(title, remove);

        item.addEventListener("click", () => {
            if (isSending) return;

            activeChatId = chat.id;
            renderChat();
            renderHistory();
            closeSidebar();
        });

        historyBox.appendChild(item);
    });
}


/* =========================================
   AI REQUEST
========================================= */

async function requestAI(message) {
    const response = await fetch(WORKER_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            message: message
        })
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("Invalid response received from AI server.");
    }

    if (!response.ok) {
        throw new Error(
            data?.error?.message ||
            data?.error ||
            `Server error: ${response.status}`
        );
    }

    if (!data || data.success !== true || typeof data.reply !== "string") {
        throw new Error(
            data?.error?.message ||
            data?.error ||
            "AI could not generate a response."
        );
    }

    return data.reply;
}


/* =========================================
   SEND MESSAGE
========================================= */

async function sendMessage(customText = null) {
    if (isSending) return;

    const message = (
        customText !== null ? customText : input.value
    ).trim();

    if (!message) return;

    if (!navigator.onLine) {
        alert("Please check your internet connection.");
        return;
    }

    if (!activeChatId) {
        const chat = {
            id: uid(),
            title: "New conversation",
            messages: [],
            updatedAt: Date.now()
        };

        chats.unshift(chat);
        activeChatId = chat.id;
    }

    const chatId = activeChatId;

    addMessage(message, "user", chatId);

    input.value = "";
    resizeInput();

    await runAI(message, chatId);
}

async function runAI(message, chatId) {
    isSending = true;
    sendBtn.disabled = true;
    sendBtn.innerHTML = "<span>…</span>";

    if (activeChatId === chatId) {
        typing.style.display = "flex";
        scrollBottom();
    }

    try {
        const reply = await requestAI(message);
        addMessage(reply, "ai", chatId);

    } catch (error) {
        console.error("Toolora AI error:", error);

        addMessage(
            "Sorry, I couldn't connect to the AI service.\n\n" +
            error.message +
            "\n\nPlease try again.",
            "ai",
            chatId
        );

    } finally {
        isSending = false;
        sendBtn.disabled = false;
        sendBtn.innerHTML = "<span>↑</span>";
        typing.style.display = "none";
        scrollBottom();
        input.focus();
    }
}


/* =========================================
   REGENERATE RESPONSE
========================================= */

async function regenerateResponse() {
    if (isSending) return;

    const chat = activeChat();

    if (!chat || !chat.messages.length) return;

    const lastAI = chat.messages[chat.messages.length - 1];

    if (lastAI.sender !== "ai") return;

    const lastUser = [...chat.messages]
        .reverse()
        .find(item => item.sender === "user");

    if (!lastUser) return;

    const prompt = lastUser.text;
    const chatId = activeChatId;

    chat.messages.pop();

    saveChats();
    renderChat();

    await runAI(prompt, chatId);
}


/* =========================================
   COPY + MESSAGE ACTIONS
========================================= */

chatBox.addEventListener("click", async event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    if (button.dataset.action === "regenerate") {
        regenerateResponse();
        return;
    }

    if (button.dataset.action === "copy") {
        const chat = activeChat();
        const index = Number(button.dataset.index);
        const message = chat?.messages?.[index];

        if (!message) return;

        try {
            await navigator.clipboard.writeText(message.text);
            button.textContent = "Copied!";
        } catch {
            button.textContent = "Copy unavailable";
        }

        setTimeout(() => {
            button.textContent = "Copy response";
        }, 1500);
    }
});


/* =========================================
   COMPOSER
========================================= */

function resizeInput() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 140) + "px";
}

input.addEventListener("input", resizeInput);

input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener("click", () => sendMessage());


/* =========================================
   PROMPT SUGGESTIONS
========================================= */

document.querySelectorAll(".prompt-card").forEach(card => {
    card.addEventListener("click", () => {
        const prompt = card.dataset.prompt;

        if (prompt) {
            sendMessage(prompt);
        }
    });
});


/* =========================================
   SEARCH + BUTTONS
========================================= */

searchInput.addEventListener("input", renderHistory);

$("newChat").addEventListener("click", newChat);
$("clearChat").addEventListener("click", clearCurrentChat);


/* =========================================
   MOBILE SIDEBAR
========================================= */

const sidebar = $("sidebar");
const overlay = $("overlay");

function openSidebar() {
    sidebar.classList.add("open");
    overlay.classList.add("show");
}

function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.classList.remove("show");
}

$("menuButton").addEventListener("click", openSidebar);
$("closeSidebar").addEventListener("click", closeSidebar);
overlay.addEventListener("click", closeSidebar);


/* =========================================
   KEYBOARD SHORTCUT
========================================= */

document.addEventListener("keydown", event => {
    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {
        event.preventDefault();
        newChat();
    }

    if (event.key === "Escape") {
        closeSidebar();
    }
});


/* =========================================
   NETWORK STATUS
========================================= */

window.addEventListener("offline", () => {
    console.warn("Internet connection lost.");
});

window.addEventListener("online", () => {
    console.log("Internet connection restored.");
});


/* =========================================
   START
========================================= */

renderChat();
renderHistory();

console.log("Toolora AI Midnight Aurora V5 Ready");

