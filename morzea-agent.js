(() => {
  "use strict";

  const config = window.MORZEA_CONFIG?.agent || {};
  const supabaseConfig = window.MORZEA_CONFIG?.supabase || {};
  const endpoint = String(config.endpoint || "");

  const legacyEndpoint =
    /^https:\/\/[a-z0-9]+\.supabase\.co\/functions\/v1\/chat$/.test(endpoint);

  const conciergeEndpoint =
    /^https:\/\/[a-z0-9]+\.supabase\.co\/functions\/v1\/morzea-concierge$/.test(endpoint);

  const allowedEndpoint =
    legacyEndpoint || conciergeEndpoint;

  if (config.enabled === false || !allowedEndpoint) {
    console.info("[MORZÉA Agent] Backend is not configured.");
    return;
  }

  const root = document.createElement("div");
  root.className = "morzea-ai";
  root.innerHTML = `
    <button class="morzea-ai__launcher" type="button"
      aria-label="فتح مساعد MORZÉA"
      aria-expanded="false">
      <span class="morzea-ai__mark">M</span>
      <span class="morzea-ai__launcher-copy">
        <b data-agent="launcher-title">MORZÉA CONCIERGE</b>
        <small data-agent="launcher-sub">Ritual · Origin · Products</small>
      </span>
      <span class="morzea-ai__status" aria-hidden="true"></span>
    </button>

    <section class="morzea-ai__panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="morzea-agent-title"
      aria-hidden="true">

      <header class="morzea-ai__head">
        <div>
          <span class="morzea-ai__eyebrow" data-agent="eyebrow">
            MORZÉA / INTELLIGENT CONCIERGE
          </span>
          <h2 id="morzea-agent-title">MORZÉA</h2>
          <p data-agent="head-sub">Origin. Ritual. Product knowledge.</p>
        </div>
        <button class="morzea-ai__close" type="button"
          aria-label="إغلاق المساعد">×</button>
      </header>

      <div class="morzea-ai__messages"
        role="log"
        aria-live="polite"
        aria-relevant="additions"></div>

      <div class="morzea-ai__quick"></div>

      <form class="morzea-ai__form">
        <label class="morzea-ai__sr-only" for="morzea-agent-input">
          اكتب رسالتك
        </label>
        <textarea id="morzea-agent-input"
          class="morzea-ai__input"
          rows="1"
          maxlength="1000"
          autocomplete="off"
          placeholder="اسأل عن منتجات MORZÉA"></textarea>

        <button class="morzea-ai__send" type="submit"
          aria-label="إرسال">
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <p class="morzea-ai__privacy" data-agent="privacy">
        Product information is general cosmetic guidance and is not medical advice.
      </p>
    </section>
  `;

  document.body.appendChild(root);

  const launcher = root.querySelector(".morzea-ai__launcher");
  const panel = root.querySelector(".morzea-ai__panel");
  const closeButton = root.querySelector(".morzea-ai__close");
  const messages = root.querySelector(".morzea-ai__messages");
  const quick = root.querySelector(".morzea-ai__quick");
  const form = root.querySelector(".morzea-ai__form");
  const input = root.querySelector(".morzea-ai__input");
  const send = root.querySelector(".morzea-ai__send");

  const storageKey = "morzea-agent-session-v2";
  let history = [];

  try {
    history = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(history)) history = [];
    history = history.slice(-8);
  } catch {
    history = [];
  }

  function isArabic() {
    return document.documentElement.lang === "ar";
  }

  function text() {
    return isArabic()
      ? {
          launcherTitle: "كونسيرج MORZÉA",
          launcherSub: "الطقس · المنشأ · المنتجات",
          eyebrow: "MORZÉA / الكونسيرج الذكي",
          headSub: "المنشأ. الطقس. معرفة المنتجات.",
          privacy:
            "معلومات المنتجات إرشاد تجميلي عام ولا تمثل تشخيصاً أو نصيحة طبية.",
          closeLabel: "إغلاق المساعد",
          sendLabel: "إرسال",
          welcome:
            "مرحباً بك في MORZÉA. اسألني عن زيت الأرجان أو الصابون البلدي أو الليفة المغربية.",
          error:
            "تعذر الوصول إلى المساعد مؤقتاً. يرجى المحاولة مرة أخرى.",
          timeout:
            "استغرق الرد وقتاً أطول من المتوقع. حاول مجدداً.",
          thinking: "جارٍ تحضير الإجابة…",
          placeholder: "اسأل عن منتجات MORZÉA",
          quick: [
            "ما سعر زيت الأركان؟",
            "كيف أستخدم الصابون البلدي والليفة؟",
            "ما هو طقس MORZÉA المغربي؟"
          ]
        }
      : {
          launcherTitle: "MORZÉA CONCIERGE",
          launcherSub: "Ritual · Origin · Products",
          eyebrow: "MORZÉA / INTELLIGENT CONCIERGE",
          headSub: "Origin. Ritual. Product knowledge.",
          privacy:
            "Product information is general cosmetic guidance and is not medical advice.",
          closeLabel: "Close concierge",
          sendLabel: "Send",
          welcome:
            "Welcome to MORZÉA. Ask about argan oil, Moroccan black soap, or the Kessa.",
          error:
            "The concierge is temporarily unavailable. Please try again.",
          timeout:
            "The response took too long. Please try again.",
          thinking: "Preparing the answer…",
          placeholder: "Ask about MORZÉA products",
          quick: [
            "What is the price of argan oil?",
            "How do I use black soap and Kessa?",
            "What is the MORZÉA ritual?"
          ]
        };
  }

  function saveHistory() {
    history = history.slice(-8);
    sessionStorage.setItem(storageKey, JSON.stringify(history));
  }

  function addMessage(role, value, save = true) {
    const item = document.createElement("article");
    item.className = `morzea-ai__message morzea-ai__message--${role}`;

    const bubble = document.createElement("div");
    bubble.className = "morzea-ai__bubble";
    bubble.textContent = value;
    item.appendChild(bubble);

    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;

    if (save) {
      history.push({ role, text: value });
      saveHistory();
    }

    return item;
  }

  function refreshLanguage() {
    const content = text();

    input.placeholder = content.placeholder;
    input.setAttribute("aria-label", content.placeholder);
    launcher.setAttribute("aria-label", content.launcherTitle);
    closeButton.setAttribute("aria-label", content.closeLabel);
    send.setAttribute("aria-label", content.sendLabel);

    root.querySelector('[data-agent="launcher-title"]').textContent =
      content.launcherTitle;
    root.querySelector('[data-agent="launcher-sub"]').textContent =
      content.launcherSub;
    root.querySelector('[data-agent="eyebrow"]').textContent =
      content.eyebrow;
    root.querySelector('[data-agent="head-sub"]').textContent =
      content.headSub;
    root.querySelector('[data-agent="privacy"]').textContent =
      content.privacy;

    root.dir = isArabic() ? "rtl" : "ltr";
    quick.replaceChildren();

    content.quick.forEach(label => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", () => {
        input.value = label;
        input.focus();
      });
      quick.appendChild(button);
    });
  }

  function openPanel() {
    root.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("morzea-agent-open");
    setTimeout(() => input.focus(), 50);
  }

  function closePanel() {
    root.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");
    document.body.classList.remove("morzea-agent-open");
    launcher.focus();
  }

  async function waitForSupabase(timeoutMs = 10000) {
    if (window.MORZEA_SUPABASE?.ready) {
      return true;
    }

    return new Promise(resolve => {
      let settled = false;

      const finish = value => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      };

      const timer = setTimeout(
        () => finish(false),
        timeoutMs
      );

      window.addEventListener(
        "morzea:supabase-ready",
        () => finish(true),
        { once: true }
      );
    });
  }

  async function requestReply(message, attempt = 0) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);

    try {
      let headers = {
        "Content-Type": "application/json"
      };

      let body = {
        message
      };

      if (conciergeEndpoint) {
        const ready =
          await waitForSupabase();

        if (!ready) {
          throw new Error(
            "Supabase authentication is not ready."
          );
        }

        const token =
          await window.MORZEA_SUPABASE
            .getAccessToken();

        const publishableKey =
          String(
            supabaseConfig.publishableKey ||
            ""
          );

        if (
          !token ||
          !publishableKey.startsWith(
            "sb_publishable_"
          )
        ) {
          throw new Error(
            "Supabase client authentication is incomplete."
          );
        }

        headers = {
          "Content-Type":
            "application/json",
          "Authorization":
            `Bearer ${token}`,
          "apikey":
            publishableKey
        };

        const requestHistory =
          history
            .slice(0, -1)
            .slice(
              -Number(
                config.maxHistoryMessages ||
                8
              )
            )
            .map(item => ({
              role:
                item.role,
              content:
                item.text
            }));

        body = {
          site:
            config.siteId ||
            "morzea-web-v1",
          message,
          lang:
            isArabic()
              ? "ar"
              : "en",
          sessionId:
            window.MORZEA_SUPABASE
              ?.sessionId ||
            window.MORZEA_TELEMETRY
              ?.sessionId ||
            "",
          history:
            requestHistory,
          page: {
            title:
              document.title,
            path:
              location.pathname,
            url:
              location.href
          }
        };
      }

      const response = await fetch(
        endpoint,
        {
          method:
            "POST",
          headers,
          body:
            JSON.stringify(body),
          signal:
            controller.signal
        }
      );

      if (
        response.status >= 500 &&
        attempt === 0
      ) {
        await new Promise(
          resolve =>
            setTimeout(
              resolve,
              900
            )
        );

        return requestReply(
          message,
          1
        );
      }

      const data =
        await response
          .json()
          .catch(
            () => ({})
          );

      if (!response.ok) {
        throw new Error(
          data.error ||
          `HTTP ${response.status}`
        );
      }

      const answer =
        conciergeEndpoint
          ? data.answer
          : data.reply;

      if (
        typeof answer !==
          "string" ||
        !answer.trim()
      ) {
        throw new Error(
          "Empty response"
        );
      }

      return answer.trim();
    } catch (error) {
      if (
        error.name ===
          "AbortError" &&
        attempt === 0
      ) {
        return requestReply(
          message,
          1
        );
      }

      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  launcher.addEventListener("click", openPanel);
  closeButton.addEventListener("click", closePanel);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && root.classList.contains("is-open")) {
      closePanel();
    }
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const message = input.value.trim();
    if (!message || send.disabled) return;

    addMessage("user", message);
    input.value = "";
    input.disabled = true;
    send.disabled = true;
    panel.setAttribute("aria-busy", "true");

    const thinking = addMessage("assistant", text().thinking, false);

    try {
      const reply = await requestReply(message);
      thinking.remove();
      addMessage("assistant", reply);
    } catch (error) {
      thinking.remove();
      addMessage(
        "assistant",
        error.name === "AbortError" ? text().timeout : text().error
      );
    } finally {
      input.disabled = false;
      send.disabled = false;
      panel.removeAttribute("aria-busy");
      input.focus();
    }
  });

  history.forEach(item => addMessage(item.role, item.text, false));

  if (!history.length) {
    addMessage("assistant", text().welcome);
  }

  refreshLanguage();

  new MutationObserver(refreshLanguage).observe(
    document.documentElement,
    { attributes: true, attributeFilter: ["lang", "dir"] }
  );
})();