
/* =========================================
   TOOLORA AI - VISITOR WELCOME & ANALYTICS
   ========================================= */

(() => {
  "use strict";

  const SUPABASE_URL = "https://hwzdztmhbavstdpsrzpo.supabase.co";

  const SUPABASE_KEY = "sb_publishable_QccK3ONZssPeB6X5QcF1GQ_76r-AWZY";

  const STORAGE_KEY = "toolora_visitor_profile";

  if (!window.supabase) {
    console.error("Supabase library not loaded.");
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  function getVisitorId() {
    let id = localStorage.getItem("toolora_visitor_id");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("toolora_visitor_id", id);
    }

    return id;
  }

  function getPageName() {
    return location.pathname || "/";
  }

  async function trackVisit(profile) {
    try {
      const { error } = await db.rpc("log_toolora_visit", {
        p_visitor_id: getVisitorId(),
        p_username: profile.username,
        p_page_name: getPageName()
      });

      if (error) throw error;

      console.info("Toolora visitor tracking active.");
    } catch (error) {
      console.error("Visitor tracking failed:", error.message);
    }
  }

  function createWelcomePopup() {
    if (document.getElementById("toolora-welcome")) return;

    const style = document.createElement("style");

    style.textContent = `
      #toolora-welcome {
        position:fixed;
        inset:0;
        z-index:999999;
        background:rgba(0,0,0,.82);
        backdrop-filter:blur(12px);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
        font-family:Outfit,Poppins,sans-serif;
      }

      .toolora-welcome-card {
        width:100%;
        max-width:430px;
        background:#10111b;
        border:1px solid rgba(255,255,255,.12);
        border-radius:24px;
        padding:32px 25px;
        text-align:center;
        color:white;
        box-shadow:0 25px 90px rgba(0,0,0,.6);
        animation:tooloraEnter .35s ease;
      }

      @keyframes tooloraEnter {
        from {opacity:0;transform:translateY(20px) scale(.96)}
        to {opacity:1;transform:translateY(0) scale(1)}
      }

      .toolora-welcome-logo {
        width:65px;
        height:65px;
        margin:0 auto 18px;
        border-radius:20px;
        display:grid;
        place-items:center;
        background:linear-gradient(135deg,#ff3348,#9b35ff);
        font-size:30px;
      }

      .toolora-welcome-card h2 {
        font-size:27px;
        margin:0 0 10px;
      }

      .toolora-welcome-card p {
        color:#aaaabd;
        font-size:14px;
        line-height:1.7;
        margin:0 0 22px;
      }

      #toolora-username {
        width:100%;
        box-sizing:border-box;
        padding:15px;
        border:1px solid #343448;
        border-radius:12px;
        background:#1b1c29;
        color:white;
        outline:none;
        font-size:15px;
        margin-bottom:15px;
      }

      #toolora-username:focus {
        border-color:#ff4357;
      }

      #toolora-enter {
        width:100%;
        border:0;
        border-radius:12px;
        padding:15px;
        background:linear-gradient(100deg,#ff344b,#a43aff);
        color:white;
        font-size:15px;
        font-weight:700;
        cursor:pointer;
      }

      #toolora-guest {
        margin-top:14px;
        border:0;
        background:none;
        color:#b7b7ca;
        cursor:pointer;
        padding:8px;
        font-size:13px;
      }

      #toolora-privacy {
        font-size:11px;
        color:#858599;
        margin-top:17px;
      }

      #toolora-error {
        color:#ff7886;
        font-size:12px;
        min-height:18px;
        margin-bottom:8px;
      }
    `;

    document.head.appendChild(style);

    const overlay = document.createElement("div");
    overlay.id = "toolora-welcome";

    overlay.innerHTML = `
      <div class="toolora-welcome-card">

        <div class="toolora-welcome-logo">⚡</div>

        <h2>Welcome to Toolora AI</h2>

        <p>
          Your all-in-one digital platform.
          What should we call you?
        </p>

        <form id="toolora-welcome-form">

          <input
            id="toolora-username"
            type="text"
            maxlength="30"
            placeholder="Enter your username..."
            autocomplete="nickname"
            required
          >

          <div id="toolora-error"></div>

          <button id="toolora-enter" type="submit">
            ENTER TOOLORA AI →
          </button>

        </form>

        <button id="toolora-guest" type="button">
          Continue without username
        </button>

        <div id="toolora-privacy">
          Your chosen username, visited page and visit time
          are recorded for website analytics.
          Do not enter sensitive personal information.
        </div>

      </div>
    `;

    document.body.appendChild(overlay);

    const input = document.getElementById("toolora-username");

    input.focus();

    document.getElementById("toolora-welcome-form")
      .addEventListener("submit", async (event) => {

        event.preventDefault();

        const username = input.value.trim();

        if (username.length < 2 || username.length > 30) {
          document.getElementById("toolora-error").textContent =
            "Please enter a username between 2 and 30 characters.";
          return;
        }

        const profile = {
          username: username,
          consent: true
        };

        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(profile)
        );

        overlay.remove();

        await trackVisit(profile);
      });

    document.getElementById("toolora-guest")
      .addEventListener("click", () => {
        overlay.remove();
      });
  }

  async function initialize() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const profile = JSON.parse(saved);

        if (
          profile.consent === true &&
          typeof profile.username === "string"
        ) {
          await trackVisit(profile);
          return;
        }
      } catch (error) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    createWelcomePopup();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }

})();
