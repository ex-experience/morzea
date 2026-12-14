/*
 * MORZÉA — Supabase Auth + Postgres Telemetry
 * =============================================
 *
 * Production replacement for morzea-firebase.js.
 * It is committed before cutover but is not loaded by index.html
 * until the publishable key is verified.
 */

import {
  createClient
} from "https://esm.sh/@supabase/supabase-js@2.95.0";

const CONFIG =
  window.MORZEA_CONFIG || {};

const supabaseCfg =
  CONFIG.supabase || {};

const telemetryCfg =
  CONFIG.telemetry || {};

const SESSION_KEY =
  "morzea-session-id";

function clean(
  value,
  max = 1000
) {
  return String(
    value ?? ""
  )
    .replace(
      /\s+/g,
      " "
    )
    .trim()
    .slice(
      0,
      max
    );
}

function randomId() {
  return (
    window.crypto
      ?.randomUUID?.() ||
    `morzea_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`
  );
}

function sessionId() {
  let id =
    localStorage.getItem(
      SESSION_KEY
    );

  if (!id) {
    id =
      randomId();

    localStorage.setItem(
      SESSION_KEY,
      id
    );
  }

  return id;
}

function language() {
  return (
    document
      .documentElement
      .lang ||
    navigator.language ||
    "en"
  );
}

function deviceType() {
  const width =
    Math.max(
      window.innerWidth || 0,
      window.screen?.width || 0
    );

  if (width <= 767) {
    return "mobile";
  }

  if (width <= 1100) {
    return "tablet";
  }

  return "desktop";
}

function campaign() {
  const query =
    new URLSearchParams(
      location.search
    );

  return {
    utm_source:
      clean(
        query.get(
          "utm_source"
        ),
        120
      ),
    utm_medium:
      clean(
        query.get(
          "utm_medium"
        ),
        120
      ),
    utm_campaign:
      clean(
        query.get(
          "utm_campaign"
        ),
        160
      ),
    utm_content:
      clean(
        query.get(
          "utm_content"
        ),
        160
      ),
    utm_term:
      clean(
        query.get(
          "utm_term"
        ),
        160
      )
  };
}

function sanitize(
  input = {}
) {
  const output = {};

  for (
    const [key, value]
    of Object.entries(
      input || {}
    )
  ) {
    if (
      value ===
        undefined ||
      typeof value ===
        "function"
    ) {
      continue;
    }

    if (
      value === null ||
      typeof value ===
        "number" ||
      typeof value ===
        "boolean"
    ) {
      output[key] =
        value;
      continue;
    }

    if (
      typeof value ===
      "string"
    ) {
      output[key] =
        clean(
          value,
          1500
        );
      continue;
    }

    try {
      output[key] =
        JSON.parse(
          JSON.stringify(
            value
          )
        );
    } catch {
      output[key] =
        clean(
          value,
          500
        );
    }
  }

  return output;
}

function configured() {
  return (
    telemetryCfg.enabled !==
      false &&
    /^https:\/\/[a-z0-9]+\.supabase\.co$/i
      .test(
        String(
          supabaseCfg.url ||
          ""
        )
      ) &&
    String(
      supabaseCfg
        .publishableKey ||
      ""
    ).startsWith(
      "sb_publishable_"
    )
  );
}

const state = {
  configured:
    configured(),
  ready:
    false,
  client:
    null,
  user:
    null,
  session:
    null,
  sessionId:
    sessionId(),
  queue:
    []
};

async function getAccessToken() {
  if (
    !state.client
  ) {
    return "";
  }

  const {
    data,
    error
  } =
    await state.client
      .auth
      .getSession();

  if (error) {
    console.warn(
      "[MORZÉA Supabase] getSession failed",
      error
    );
    return "";
  }

  state.session =
    data?.session ||
    null;

  state.user =
    data?.session
      ?.user ||
    state.user;

  return (
    data?.session
      ?.access_token ||
    ""
  );
}

async function track(
  eventName,
  data = {}
) {
  if (
    !state.ready ||
    !state.client ||
    !state.user
  ) {
    state.queue.push([
      eventName,
      data
    ]);

    if (
      state.queue.length >
      100
    ) {
      state.queue.shift();
    }

    return;
  }

  const {
    error
  } =
    await state.client
      .from(
        "morzea_events"
      )
      .insert({
        user_id:
          state.user.id,
        session_id:
          state.sessionId,
        event_name:
          clean(
            eventName,
            80
          ),
        path:
          location.pathname,
        language:
          language(),
        data:
          sanitize(data)
      });

  if (error) {
    console.warn(
      "[MORZÉA Supabase] event write failed",
      error
    );
  }
}

async function lead(
  type,
  data = {}
) {
  if (
    !state.ready ||
    !state.client ||
    !state.user
  ) {
    return;
  }

  const payload =
    sanitize(data);

  const email =
    clean(
      payload.email ||
      "",
      320
    ) || null;

  delete payload.email;

  const {
    error
  } =
    await state.client
      .from(
        "morzea_leads"
      )
      .insert({
        user_id:
          state.user.id,
        session_id:
          state.sessionId,
        type:
          clean(
            type,
            60
          ),
        email,
        language:
          language(),
        payload
      });

  if (error) {
    console.warn(
      "[MORZÉA Supabase] lead write failed",
      error
    );
  }
}

async function touchVisitor() {
  const {
    error
  } =
    await state.client
      .rpc(
        "morzea_touch_visitor",
        {
          p_session_id:
            state.sessionId,
          p_first_path:
            location.pathname,
          p_last_path:
            location.pathname,
          p_referrer:
            clean(
              document.referrer,
              1200
            ),
          p_language:
            language(),
          p_timezone:
            Intl
              .DateTimeFormat()
              .resolvedOptions()
              .timeZone ||
            "",
          p_device_type:
            deviceType(),
          p_viewport:
            `${innerWidth}x${innerHeight}`,
          p_screen:
            `${screen?.width || 0}x${screen?.height || 0}`,
          p_user_agent:
            clean(
              navigator.userAgent,
              1000
            ),
          p_platform:
            clean(
              navigator.platform ||
              "",
              120
            ),
          p_campaign:
            campaign(),
          p_consent_version:
            telemetryCfg
              .consentVersion ||
            ""
        }
      );

  if (error) {
    throw error;
  }
}

async function flushQueue() {
  const pending =
    state.queue.splice(
      0
    );

  for (
    const [
      name,
      payload
    ]
    of pending
  ) {
    await track(
      name,
      payload
    );
  }
}

window.MORZEA_TELEMETRY = {
  get ready() {
    return state.ready;
  },

  get uid() {
    return (
      state.user?.id ||
      ""
    );
  },

  get sessionId() {
    return state.sessionId;
  },

  track,
  lead,

  // AI exchanges are logged server-side by morzea-concierge.
  async aiMessage() {}
};

window.MORZEA_SUPABASE = {
  get ready() {
    return state.ready;
  },

  get client() {
    return state.client;
  },

  get user() {
    return state.user;
  },

  get sessionId() {
    return state.sessionId;
  },

  getAccessToken
};

async function initialize() {
  if (
    !state.configured
  ) {
    console.info(
      "[MORZÉA Supabase] Waiting for a valid publishable key."
    );
    return;
  }

  try {
    state.client =
      createClient(
        supabaseCfg.url,
        supabaseCfg
          .publishableKey,
        {
          auth: {
            persistSession:
              true,
            autoRefreshToken:
              true,
            detectSessionInUrl:
              false,
            storageKey:
              "morzea-supabase-auth"
          },
          global: {
            headers: {
              "X-Client-Info":
                "morzea-web/production"
            }
          }
        }
      );

    let {
      data:
        sessionData,
      error:
        sessionError
    } =
      await state.client
        .auth
        .getSession();

    if (sessionError) {
      throw sessionError;
    }

    if (
      !sessionData
        ?.session
    ) {
      const {
        data,
        error
      } =
        await state.client
          .auth
          .signInAnonymously();

      if (error) {
        throw error;
      }

      sessionData = {
        session:
          data.session
      };
    }

    state.session =
      sessionData
        .session;

    state.user =
      state.session
        ?.user ||
      null;

    if (!state.user) {
      throw new Error(
        "Anonymous Supabase authentication returned no user."
      );
    }

    state.ready =
      true;

    await touchVisitor();

    await track(
      "page_view",
      {
        title:
          document.title,
        url:
          location.href,
        referrer:
          document.referrer,
        ...campaign()
      }
    );

    await flushQueue();

    window.dispatchEvent(
      new CustomEvent(
        "morzea:supabase-ready",
        {
          detail: {
            uid:
              state.user.id,
            sessionId:
              state.sessionId
          }
        }
      )
    );

    console.info(
      "[MORZÉA Supabase] Ready"
    );
  } catch (
    error
  ) {
    console.error(
      "[MORZÉA Supabase] Initialization failed",
      error
    );
  }
}

function setupInteractionTracking() {
  document.addEventListener(
    "click",
    (
      event
    ) => {
      const element =
        event.target
          .closest?.(
            "button,a"
          );

      if (!element) {
        return;
      }

      const handler =
        element
          .getAttribute(
            "onclick"
          ) || "";

      if (
        handler.includes(
          "add("
        )
      ) {
        const match =
          handler.match(
            /add\(['"]([^'"]+)/
          );

        track(
          "add_to_bag",
          {
            productId:
              match?.[1] ||
              ""
          }
        );
        return;
      }

      if (
        handler.includes(
          "removeItem("
        )
      ) {
        const match =
          handler.match(
            /removeItem\(['"]([^'"]+)/
          );

        track(
          "remove_from_bag",
          {
            productId:
              match?.[1] ||
              ""
          }
        );
        return;
      }

      if (
        handler.includes(
          "openProduct("
        )
      ) {
        const match =
          handler.match(
            /openProduct\(['"]([^'"]+)/
          );

        track(
          "product_detail_open",
          {
            productId:
              match?.[1] ||
              ""
          }
        );
        return;
      }

      if (
        element.matches(
          "[data-cart]"
        )
      ) {
        track(
          "bag_open"
        );
        return;
      }

      if (
        element.classList
          .contains(
            "lang"
          )
      ) {
        track(
          "language_switch",
          {
            language:
              language()
          }
        );
      }
    },
    true
  );

  document.addEventListener(
    "submit",
    (
      event
    ) => {
      if (
        event.target?.id !==
        "news"
      ) {
        return;
      }

      const email =
        clean(
          event.target
            .querySelector(
              "input[type='email']"
            )
            ?.value ||
          "",
          320
        );

      if (!email) {
        return;
      }

      lead(
        "newsletter",
        { email }
      );

      track(
        "newsletter_submit",
        {
          hasEmail:
            true
        }
      );
    },
    true
  );
}

function setupErrorTracking() {
  window.addEventListener(
    "error",
    async (
      event
    ) => {
      if (
        !state.ready ||
        !state.user
      ) {
        return;
      }

      await state.client
        .from(
          "morzea_errors"
        )
        .insert({
          user_id:
            state.user.id,
          session_id:
            state.sessionId,
          message:
            clean(
              event.message,
              1200
            ),
          source:
            clean(
              event.filename,
              700
            ),
          line:
            Number(
              event.lineno ||
              0
            ),
          column_no:
            Number(
              event.colno ||
              0
            )
        });
    }
  );

  window.addEventListener(
    "unhandledrejection",
    async (
      event
    ) => {
      if (
        !state.ready ||
        !state.user
      ) {
        return;
      }

      await state.client
        .from(
          "morzea_errors"
        )
        .insert({
          user_id:
            state.user.id,
          session_id:
            state.sessionId,
          message:
            clean(
              event.reason
                ?.message ||
              event.reason ||
              "Unhandled promise rejection",
              1200
            ),
          source:
            "unhandledrejection"
        });
    }
  );
}

setupInteractionTracking();
setupErrorTracking();

[
  30,
  60,
  180
].forEach(
  (
    seconds
  ) => {
    setTimeout(
      () =>
        track(
          "engagement_time",
          { seconds }
        ),
      seconds * 1000
    );
  }
);

initialize();
