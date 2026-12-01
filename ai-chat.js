
/* =========================================
   TOOLORA AI - CHATGPT STYLE V4
========================================= */

const WORKER_URL = "https://toolora-ai.yt3766701.workers.dev";

const STORAGE_KEY = "toolora_conversations_v4";
const LEGACY_KEY = "toolora_history";

const input = document.getElementById("prompt");
const sendBtn = document.getElementById("send");
const chatBox = document.getElementById("chatBox");
const typing = document.getElementById("typing");
const clearBtn = document.getElementById("clearChat");

const newChatBtn = document.getElementById("newChat");
const chatHistoryBox = document.getElementById("chatHistory");
const noChats = document.getElementById("noChats");
const searchChats = document.getElementById("searchChats");

const welcomeScreen = document.getElementById("welcomeScreen");
const conversation = document.getElementById("conversation");

const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const closeSidebar = document.getElementById("closeSidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

let conversations = loadConversations();
let activeChatId = conversations[0]?.id || null;
let isSending = false;


/* =========================================
   STORAGE
========================================= */

function makeId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
}

function loadConversations() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (Array.isArray(saved)) {
            return saved;
        }
    } catch (error) {
        console.warn("Could not load saved conversations.", error);
    }

    // Import previous Toolora AI chat history
    try {
        const oldHistory = JSON.parse(
            localStorage.getItem(LEGACY_KEY)
        );

        if (Array.isArray(oldHistory) && oldHistory.length) {
            const imported = [{
                id: makeId(),
                title: "Previous conversation",
                messages: oldHistory
                    .filter(msg =>
                        msg &&
                        typeof msg.text === "string" &&
                        ["user", "ai"].includes(msg.sender)
                    )
                    .map(msg => ({
                        text: msg.text,
                        sender: msg.sender
                    })),
                updatedAt: Date.now()
            }];

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(imported)
            );

            return imported;
        }
    } catch (error) {
        console.warn("Old chat history could not be imported.", error);
    }

    return [];
}

function saveConversations() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(conversations)
        );
    } catch (error) {
        alert("Unable to save chat history. Your browser storage may be full.");
        console.error(error);
    }
}

function getActiveChat() {
    return conversations.find(chat => chat.id === activeChatId);
}

function createConversation() {
    const chat = {
        id: makeId(),
        title: "New chat",
        messages: [],
        updatedAt: Date.now()
    };

    conversations.unshift(chat);
    activeChatId = chat.id;

    saveConversations();
    renderChat();
    renderHistory();
    closeMobileSidebar();

    input.focus();
}


/* =========================================
   SAFE MESSAGE RENDERING
========================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function renderMarkdown(text) {
    let safe = escapeHTML(text);

    // Preserve fenced code blocks before formatting
    const codeBlocks = [];

    safe = safe.replace(/```([\w-]*)\n?([\s\S]*?)```/g, (match, lang, code) => {
        const index = codeBlocks.length;

        codeBlocks.push(
            `<pre><code>${code.trimEnd()}</code></pre>`
        );

        return `@@CODEBLOCK${index}@@`;
    });

    // Inline code
    const inlineCodes = [];

    safe = safe.replace(/`([^`\n]+)`/g, (match, code) => {
        const index = inlineCodes.length;
        inlineCodes.push(`<code>${code}</code>`);
        return `@@INLINECODE${index}@@`;
    });

    // Headings
    safe = safe.replace(/^### (.+)$/gm, "<h3>$1</h3>");
    safe = safe.replace(/^## (.+)$/gm, "<h2>$1</h2>");
    safe = safe.replace(/^# (.+)$/gm, "<h1>$1</h1>");

    // Bold and italic
    safe = safe.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*(.*?)\*/g, "<em>$1</em>");

    // Links: only allow safe HTTP/HTTPS URLs
    safe = safe.replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        (match, label, url) => {
            const safeUrl = escapeHTML(url);

            return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
        }
    );

    // Lists
    safe = safe.replace(
        /^(?:- |\* )(.+)$/gm,
        "<li>$1</li>"
    );

    safe = safe.replace(
        /(<li>[\s\S]*?<\/li>)(?:\n<li>[\s\S]*?<\/li>)*/g,
        match => `<ul>${match}</ul>`
    );

    // Numbered lists
    safe = safe.replace(
        /^\d+\.\s+(.+)$/gm,
        "<li>$1</li>"
    );

    // New lines
    safe = safe
        .split(/\n{2,}/)
        .map(block => {
            if (
                block.startsWith("<h") ||
                block.startsWith("<ul>") ||
                block.startsWith("<pre>") ||
                block.startsWith("@@CODEBLOCK")
            ) {
                return block;
            }

            return `<p>${block.replace(/\n/g, "<br>")}</p>`;
        })
        .join("");

    // Restore inline code
    safe = safe.replace(/@@INLINECODE(\d+)@@/g, (match, index) => {
        return inlineCodes[Number(index)] || "";
    });

    // Restore code blocks
    safe = safe.replace(/@@CODEBLOCK(\d+)@@/g, (match, index) => {
        return codeBlocks[Number(index)] || "";
    });

    return safe;
}


/* =========================================
   RENDER MESSAGES
========================================= */

function createMessageElement(message, index) {
    const isUser = message.sender === "user";

    const row = document.createElement("div");

    row.className = isUser
        ? "message-row user-row"
        : "message-row ai-row";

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
    text.innerHTML = isUser
        ? escapeHTML(message.text).replace(/\n/g, "<br>")
        : renderMarkdown(message.text);

    content.appendChild(author);
    content.appendChild(text);

    if (!isUser) {
        const actions = document.createElement("div");
        actions.className = "message-actions";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.textContent = "Copy";
        copyBtn.dataset.action = "copy";
        copyBtn.dataset.index = index;

        actions.appendChild(copyBtn);

        content.appendChild(actions);
    }

    row.appendChild(avatar);
    row.appendChild(content);

    return row;
}

function renderChat() {
    const chat = getActiveChat();

    chatBox.innerHTML = "";

    const hasMessages = Boolean(
        chat && chat.messages && chat.messages.length
    );

    welcomeScreen.style.display = hasMessages ? "none" : "flex";

    if (chat && chat.messages) {
        chat.messages.forEach((message, index) => {
            chatBox.appendChild(
                createMessageElement(message, index)
            );
        });
    }

    typing.style.display = "none";

    scrollBottom();
}

function scrollBottom() {
    requestAnimationFrame(() => {
        conversation.scrollTop = conversation.scrollHeight;
    });
}


/* =========================================
   CHAT HISTORY SIDEBAR
========================================= */

function renderHistory() {
    const query = searchChats.value.trim().toLowerCase();

    chatHistoryBox.innerHTML = "";

    const filtered = conversations.filter(chat => {
        return (chat.title || "New chat")
            .toLowerCase()
            .includes(query);
    });

    noChats.style.display = filtered.length ? "none" : "block";

    if (!conversations.length) {
        noChats.textContent = "Start a new chat to see your conversations here.";
    } else if (!filtered.length) {
        noChats.textContent = "No matching conversations found.";
    }

    filtered.forEach(chat => {
        const item = document.createElement("div");

        item.className = "history-item";

        if (chat.id === activeChatId) {
            item.classList.add("active");
        }

        const title = document.createElement("span");
        title.className = "history-title";
        title.textContent = chat.title || "New chat";

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-chat";
        deleteBtn.type = "button";
        deleteBtn.textContent = "✕";
        deleteBtn.title = "Delete conversation";

        deleteBtn.addEventListener("click", event => {
            event.stopPropagation();
            deleteConversation(chat.id);
        });

        item.appendChild(title);
        item.appendChild(deleteBtn);

        item.addEventListener("click", () => {
            activeChatId = chat.id;
            renderChat();
            renderHistory();
            closeMobileSidebar();
        });

        chatHistoryBox.appendChild(item);
    });
}

function makeChatTitle(text) {
    const clean = text.replace(/\s+/g, " ").trim();

    return clean.length > 32
        ? clean.slice(0, 32) + "..."
        : clean || "New chat";
}

function deleteConversation(id) {
    if (!confirm("Delete this conversation?")) return;

    conversations = conversations.filter(chat => chat.id !== id);

    if (activeChatId === id) {
        activeChatId = conversations[0]?.id || null;
    }

    saveConversations();
    renderChat();
    renderHistory();
}


/* =========================================
   ADD MESSAGE
========================================= */

function addMessage(text, sender, chatId = activeChatId) {
    const chat = conversations.find(item => item.id === chatId);

    if (!chat) return;

    chat.messages.push({
        text: String(text),
        sender
    });

    if (
        sender === "user" &&
        (!chat.title || chat.title === "New chat")
    ) {
        chat.title = makeChatTitle(text);
    }

    chat.updatedAt = Date.now();

    // Most recently updated conversation first
    conversations.sort((a, b) => b.updatedAt - a.updatedAt);

    saveConversations();

    if (activeChatId === chatId) {
        renderChat();
    }

    renderHistory();
}


/* =========================================
   SEND MESSAGE
========================================= */

async function sendMessage(customMessage = null) {
    if (isSending) return;

    const message = (
        customMessage !== null
            ? customMessage
            : input.value
    ).trim();

    if (!message) return;

    if (!navigator.onLine) {
        alert("Please check your internet connection.");
        return;
    }

    if (!activeChatId) {
        createConversation();
    }

    const chatId = activeChatId;

    addMessage(message, "user", chatId);

    input.value = "";
    autoResizeInput();

    isSending = true;
    sendBtn.disabled = true;
    sendBtn.textContent = "…";

    if (activeChatId === chatId) {
        typing.style.display = "flex";
        scrollBottom();
    }

    try {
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
            throw new Error("The AI server returned an invalid response.");
        }

        if (!response.ok) {
            throw new Error(
                data?.error?.message ||
                data?.error ||
                `Server error (${response.status})`
            );
        }

        if (data && data.success && typeof data.reply === "string") {
            addMessage(data.reply, "ai", chatId);
        } else {
            const errorMessage =
                data?.error?.message ||
                data?.error ||
                "The AI could not generate a response.";

            addMessage("⚠️ " + errorMessage, "ai", chatId);
        }

    } catch (error) {
        console.error("Toolora AI error:", error);

        addMessage(
            "⚠️ Sorry, I couldn't connect to the AI service.\n\n" +
            error.message +
            "\n\nPlease try again in a moment.",
            "ai",
            chatId
        );

    } finally {
        isSending = false;
        sendBtn.disabled = false;
        sendBtn.textContent = "↑";

        typing.style.display = "none";
        scrollBottom();
        input.focus();
    }
}


/* =========================================
   REGENERATE LAST RESPONSE
========================================= */

async function regenerateResponse() {
    if (isSending) return;

    const chat = getActiveChat();

    if (!chat || !chat.messages.length) return;

    const lastAIIndex = chat.messages.length - 1;

    if (chat.messages[lastAIIndex].sender !== "ai") {
        alert("There is no previous AI response to regenerate.");
        return;
    }

    chat.messages.pop();

    const lastUserMessage = [...chat.messages]
        .reverse()
        .find(message => message.sender === "user");

    if (!lastUserMessage) return;

    saveConversations();
    renderChat();

    // Resend the last user prompt without adding it again
    const prompt = lastUserMessage.text;
    const chatId = activeChatId;

    isSending = true;
    sendBtn.disabled = true;
    sendBtn.textContent = "…";
    typing.style.display = "flex";

    try {
        const response = await fetch(WORKER_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: prompt
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success || typeof data.reply !== "string") {
            throw new Error(
                data?.error?.message ||
                data?.error ||
                "Could not regenerate the response."
            );
        }

        addMessage(data.reply, "ai", chatId);

    } catch (error) {
        addMessage(
            "⚠️ " + error.message,
            "ai",
            chatId
        );

    } finally {
        isSending = false;
        sendBtn.disabled = false;
        sendBtn.textContent = "↑";
        typing.style.display = "none";
        scrollBottom();
    }
}


/* =========================================
   MESSAGE ACTIONS
========================================= */

chatBox.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const index = Number(button.dataset.index);

    const chat = getActiveChat();

    if (!chat || !chat.messages[index]) return;

    if (action === "copy") {
        const text = chat.messages[index].text;

        try {
            await navigator.clipboard.writeText(text);
            button.textContent = "Copied!";
        } catch {
            button.textContent = "Copy unavailable";
        }

        setTimeout(() => {
            button.textContent = "Copy";
        }, 1500);
    }
});


/* =========================================
   CLEAR CURRENT CHAT
========================================= */

clearBtn.addEventListener("click", () => {
    const chat = getActiveChat();

    if (!chat || !chat.messages.length) {
        alert("This chat is already empty.");
        return;
    }

    if (!confirm("Clear messages in this conversation?")) return;

    chat.messages = [];
    chat.title = "New chat";
    chat.updatedAt = Date.now();

    saveConversations();
    renderChat();
    renderHistory();
});


/* =========================================
   NEW CHAT
========================================= */

newChatBtn.addEventListener("click", createConversation);


/* =========================================
   SEND BUTTON + KEYBOARD
========================================= */

sendBtn.addEventListener("click", () => sendMessage());

input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

function autoResizeInput() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 180) + "px";
}

input.addEventListener("input", autoResizeInput);


/* =========================================
   PROMPT SUGGESTIONS
========================================= */

document.querySelectorAll(".suggestion-card").forEach(card => {
    card.addEventListener("click", () => {
        const prompt = card.dataset.prompt;

        if (prompt) {
            sendMessage(prompt);
        }
    });
});


/* =========================================
   SEARCH CHAT HISTORY
========================================= */

searchChats.addEventListener("input", renderHistory);


/* =========================================
   MOBILE SIDEBAR
========================================= */

function openMobileSidebar() {
    sidebar.classList.add("open");
    sidebarOverlay.classList.add("show");
}

function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("show");
}

menuBtn.addEventListener("click", openMobileSidebar);
closeSidebar.addEventListener("click", closeMobileSidebar);
sidebarOverlay.addEventListener("click", closeMobileSidebar);


/* =========================================
   ONLINE / OFFLINE STATUS
========================================= */

window.addEventListener("offline", () => {
    console.warn("Internet connection lost.");
});

window.addEventListener("online", () => {
    console.log("Internet connection restored.");
});


/* =========================================
   INITIALIZE
========================================= */

if (!activeChatId) {
    activeChatId = null;
}

renderChat();
renderHistory();

input.focus();

console.log("Toolora AI Chat V4 Ready");
