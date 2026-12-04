

// ==========================================
// TOOLORA AI CODE GENERATOR - UPGRADED
// ==========================================

const WORKER_URL = "https://toolora-ai.yt3766701.workers.dev";

const $ = (id) => document.getElementById(id);

const language = $("language");
const promptInput = $("prompt");
const generateBtn = $("generate");
const copyBtn = $("copy");
const downloadBtn = $("download");
const regenerateBtn = $("regenerate");

const output = $("output");
const codeOutput = $("code-output");
const lineGutter = $("line-gutter");
const loadingOverlay = $("loading-overlay");
const editorStatus = $("editor-status");
const outputInfo = $("output-info");
const charCount = $("char-count");
const fileName = $("file-name");
const languageLabel = $("language-label");

const codeTab = $("code-tab");
const previewTab = $("preview-tab");
const codeStage = $("code-stage");
const previewStage = $("preview-stage");
const livePreview = $("live-preview");

const toast = $("toast");

let lastRequest = null;
let generatedCode = "";
let hasCode = false;
let isLoading = false;
let activeController = null;
let toastTimer = null;
let currentView = "code";

// ==========================================
// LANGUAGE CONFIGURATION
// ==========================================

const languageConfig = {
  HTML: {
    extension: "html",
    highlight: "html",
    mime: "text/html"
  },
  CSS: {
    extension: "css",
    highlight: "css",
    mime: "text/css"
  },
  JavaScript: {
    extension: "js",
    highlight: "javascript",
    mime: "text/javascript"
  },
  Python: {
    extension: "py",
    highlight: "python",
    mime: "text/x-python"
  },
  C: {
    extension: "c",
    highlight: "c",
    mime: "text/x-c"
  },
  "C++": {
    extension: "cpp",
    highlight: "cpp",
    mime: "text/x-c++"
  },
  Java: {
    extension: "java",
    highlight: "java",
    mime: "text/x-java"
  },
  PHP: {
    extension: "php",
    highlight: "php",
    mime: "application/x-httpd-php"
  }
};

// ==========================================
// TOAST NOTIFICATION
// ==========================================

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// ==========================================
// EDITOR STATUS
// ==========================================

function setStatus(message, type = "ready") {
  const dotColor = {
    ready: "#56f5a7",
    loading: "#00cfff",
    error: "#ff647c",
    success: "#56f5a7"
  }[type] || "#56f5a7";

  editorStatus.innerHTML = "";

  const dot = document.createElement("span");
  dot.className = "status-dot";
  dot.style.background = dotColor;
  dot.style.boxShadow = `0 0 12px ${dotColor}`;

  const text = document.createElement("span");
  text.textContent = message;

  editorStatus.append(dot, text);
}

// ==========================================
// CHARACTER COUNTER
// ==========================================

promptInput.addEventListener("input", () => {
  charCount.textContent = `${promptInput.value.length} / 8000`;
});

// ==========================================
// FILE NAME
// ==========================================

function updateFileName() {
  const config = languageConfig[language.value];

  fileName.textContent = `generated-code.${config.extension}`;
  languageLabel.textContent = language.value;
}

language.addEventListener("change", updateFileName);

// ==========================================
// LINE NUMBERS
// ==========================================

function updateLineNumbers(code) {
  const totalLines = Math.max(code.split("\n").length, 1);

  lineGutter.textContent = Array.from(
    { length: totalLines },
    (_, index) => index + 1
  ).join("\n");
}

output.addEventListener("scroll", () => {
  lineGutter.scrollTop = output.scrollTop;
});

// ==========================================
// CODE DISPLAY + SYNTAX HIGHLIGHTING
// ==========================================

function displayCode(code, selectedLanguage) {
  generatedCode = code;
  hasCode = true;

  const config = languageConfig[selectedLanguage];

  codeOutput.className = `language-${config.highlight}`;
  codeOutput.textContent = code;

  if (window.hljs) {
    try {
      window.hljs.highlightElement(codeOutput);
    } catch (error) {
      console.warn("Syntax highlighting unavailable:", error);
    }
  }

  updateLineNumbers(code);

  const lines = code.split("\n").length;
  const characters = code.length;

  outputInfo.textContent =
    `${lines} lines · ${characters.toLocaleString()} characters`;

  copyBtn.disabled = false;
  downloadBtn.disabled = false;
  regenerateBtn.disabled = false;

  previewTab.disabled = selectedLanguage !== "HTML";

  if (selectedLanguage !== "HTML" && currentView === "preview") {
    switchView("code");
  }

  setStatus("Code generated", "success");
}

// ==========================================
// CLEAN AI RESPONSE
// ==========================================

function cleanGeneratedCode(rawCode) {
  let code = String(rawCode ?? "").trim();

  // Remove an outer Markdown code fence if the AI
  // returned the code inside one.

  const fenceMatch = code.match(
    /^```(?:[\w+#.-]+)?\s*\n([\s\S]*?)\n```$/
  );

  if (fenceMatch) {
    code = fenceMatch[1];
  }

  return code.trim();
}

// ==========================================
// LOADING STATE
// ==========================================

function setLoading(state) {
  isLoading = state;

  generateBtn.disabled = state;
  regenerateBtn.disabled = state || !lastRequest;

  generateBtn.querySelector(".btn-label").textContent =
    state ? "Generating..." : "✦ Generate Code";

  generateBtn.querySelector(".btn-arrow").textContent =
    state ? "…" : "→";

  loadingOverlay.hidden = !state;

  if (state) {
    setStatus("Generating", "loading");
  }
}

// ==========================================
// GENERATE CODE
// ==========================================

async function generateCode(request = null) {
  if (isLoading) return;

  let selectedRequest = request;

  if (!selectedRequest) {
    const userPrompt = promptInput.value.trim();
    const selectedLanguage = language.value;

    if (!userPrompt) {
      showToast("Please describe the code you want to generate.");
      promptInput.focus();
      return;
    }

    if (userPrompt.length > 8000) {
      showToast("Your prompt is too long.");
      return;
    }

    selectedRequest = {
      prompt: userPrompt,
      language: selectedLanguage
    };

    // Save the exact request for regeneration.
    lastRequest = { ...selectedRequest };
  }

  if (!languageConfig[selectedRequest.language]) {
    showToast("Unsupported programming language.");
    return;
  }

  if (!selectedRequest.prompt.trim()) {
    showToast("Please enter a valid prompt.");
    return;
  }

  const message = `
You are an expert ${selectedRequest.language} programmer.

Generate clean, readable and practical code.

Requirements:
- Return only the requested code.
- Do not add Markdown code fences.
- Do not add explanations outside the code.
- Use appropriate best practices.
- Include comments only when useful.
- Avoid unnecessary dependencies.

Programming Language:
${selectedRequest.language}

Task:
${selectedRequest.prompt}
`;

  activeController = new AbortController();

  setLoading(true);
  outputInfo.textContent = "Waiting for AI response...";

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: message
      }),
      signal: activeController.signal
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("The AI service returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(
        data?.error || `Request failed (HTTP ${response.status}).`
      );
    }

    if (!data || data.success !== true || typeof data.reply !== "string") {
      throw new Error(
        data?.error || "The AI service could not generate code."
      );
    }

    const code = cleanGeneratedCode(data.reply);

    if (!code) {
      throw new Error("The AI returned an empty code response.");
    }

    displayCode(code, selectedRequest.language);

    switchView("code");

    showToast("Code generated successfully!");

  } catch (error) {
    if (error.name === "AbortError") {
      showToast("Request cancelled.");
      setStatus("Cancelled", "ready");
    } else {
      console.error("Code generation error:", error);

      outputInfo.textContent = "Generation failed";
      setStatus("Generation failed", "error");

      showToast(error.message || "Something went wrong.");

      codeOutput.className = "language-plaintext";
      codeOutput.textContent =
        `Unable to generate code.\n\n${error.message}\n\nPlease try again.`;

      updateLineNumbers(codeOutput.textContent);

      hasCode = false;
      generatedCode = "";

      copyBtn.disabled = true;
      downloadBtn.disabled = true;
      previewTab.disabled = true;
    }

  } finally {
    setLoading(false);
    activeController = null;
  }
}

generateBtn.addEventListener("click", () => {
  generateCode();
});

// ==========================================
// REGENERATE SAME REQUEST
// ==========================================

regenerateBtn.addEventListener("click", () => {
  if (!lastRequest) {
    showToast("Generate code first.");
    return;
  }

  // Restore the original prompt and language.
  promptInput.value = lastRequest.prompt;
  language.value = lastRequest.language;

  charCount.textContent =
    `${promptInput.value.length} / 8000`;

  updateFileName();

  generateCode({ ...lastRequest });
});

// ==========================================
// COPY CODE
// ==========================================

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const temporary = document.createElement("textarea");

  temporary.value = text;
  temporary.style.position = "fixed";
  temporary.style.opacity = "0";

  document.body.appendChild(temporary);

  temporary.select();

  const copied = document.execCommand("copy");

  temporary.remove();

  if (!copied) {
    throw new Error("Clipboard access is unavailable.");
  }
}

copyBtn.addEventListener("click", async () => {
  if (!hasCode || !generatedCode) {
    showToast("No generated code to copy.");
    return;
  }

  try {
    await copyText(generatedCode);

    copyBtn.textContent = "✓ Copied";
    showToast("Code copied to clipboard!");

    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1800);

  } catch (error) {
    console.error(error);
    showToast("Could not copy. Please select the code manually.");
  }
});

// ==========================================
// DOWNLOAD CODE
// ==========================================

downloadBtn.addEventListener("click", () => {
  if (!hasCode || !generatedCode) {
    showToast("No generated code to download.");
    return;
  }

  const config = languageConfig[language.value];

  const blob = new Blob(
    [generatedCode],
    { type: `${config.mime};charset=utf-8` }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `toolora-code.${config.extension}`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  showToast("Code downloaded successfully!");
});

// ==========================================
// CODE / PREVIEW TABS
// ==========================================

function switchView(view) {
  currentView = view;

  const isPreview = view === "preview";

  codeTab.classList.toggle("active", !isPreview);
  previewTab.classList.toggle("active", isPreview);

  codeTab.setAttribute("aria-selected", String(!isPreview));
  previewTab.setAttribute("aria-selected", String(isPreview));

  codeStage.hidden = isPreview;
  previewStage.hidden = !isPreview;

  if (isPreview) {
    refreshPreview();
  }
}

codeTab.addEventListener("click", () => {
  switchView("code");
});

previewTab.addEventListener("click", () => {
  if (!hasCode || language.value !== "HTML") {
    showToast("Generate HTML code first.");
    return;
  }

  switchView("preview");
});

// ==========================================
// SANDBOXED HTML LIVE PREVIEW
// ==========================================

function refreshPreview() {
  if (!hasCode || language.value !== "HTML") {
    showToast("HTML preview is only available for HTML code.");
    return;
  }

  // The iframe has sandbox="allow-scripts" without
  // allow-same-origin. Generated content therefore
  // runs in an isolated origin.

  livePreview.srcdoc = generatedCode;
}

$("refresh-preview").addEventListener("click", refreshPreview);

// ==========================================
// EXAMPLE PROMPTS
// ==========================================

document.querySelectorAll(".example-chip").forEach((button) => {
  button.addEventListener("click", () => {
    promptInput.value = button.dataset.example || "";

    charCount.textContent =
      `${promptInput.value.length} / 8000`;

    promptInput.focus();

    showToast("Example prompt added.");
  });
});

// ==========================================
// KEYBOARD SHORTCUT
// ==========================================

promptInput.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.key === "Enter") {
    event.preventDefault();

    if (!isLoading) {
      generateCode();
    }
  }
});

// ==========================================
// INITIAL STATE
// ==========================================

copyBtn.disabled = true;
downloadBtn.disabled = true;
regenerateBtn.disabled = true;
previewTab.disabled = true;

updateFileName();
updateLineNumbers(codeOutput.textContent);

$("year").textContent = new Date().getFullYear();

setStatus("Ready", "ready");

console.log("Toolora AI Code Generator initialized.");
