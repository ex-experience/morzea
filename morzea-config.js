/*
 * MORZÉA — Public Runtime Configuration
 * =====================================
 *
 * This file may contain browser-safe public configuration only.
 *
 * NEVER place here:
 * - Gemini API keys
 * - Supabase secret/service-role keys
 * - database passwords
 */

window.MORZEA_CONFIG = Object.freeze({

  /*
   * CURRENT TELEMETRY RUNTIME
   *
   * Firebase remains loaded until the Supabase publishable key
   * is verified and the cutover check passes.
   */
  firebase: {

    apiKey:
      "AIzaSyCs-gBedeVDKUs5ZxNheiQTrDsBehNbB6Y",

    authDomain:
      "ex-experience-morzea.firebaseapp.com",

    projectId:
      "ex-experience-morzea",

    storageBucket:
      "ex-experience-morzea.firebasestorage.app",

    messagingSenderId:
      "208965841703",

    appId:
      "1:208965841703:web:e84ed83392a0ccd88fa02",

    measurementId:
      "G-CT98FYFHQI",

    databaseId:
      "default"
  },


  /*
   * TARGET SUPABASE RUNTIME
   *
   * Publishable keys are intentionally public browser keys.
   * The placeholder prevents accidental partial cutover.
   */
  supabase: {

    url:
      "https://uqvmmthvnllgllkyqguy.supabase.co",

    publishableKey:
      "sb_publishable_lRAfVvlTvojQV30g6fe12w_7LIifL6r"
  },


  /*
   * MORZÉA INTELLIGENT CONCIERGE
   *
   * Current endpoint remains /chat until the authenticated
   * Supabase client is enabled in index.html.
   */
  agent: {

    enabled:
      true,

    endpoint:
      "https://uqvmmthvnllgllkyqguy.supabase.co/functions/v1/morzea-concierge",

    productionEndpoint:
      "https://uqvmmthvnllgllkyqguy.supabase.co/functions/v1/morzea-concierge",

    siteId:
      "morzea-web-v1",

    maxHistoryMessages:
      8,

    maxMessageChars:
      2500
  },


  telemetry: {

    enabled:
      true,

    collectionPrefix:
      "MORZEA",

    consentVersion:
      "2026-12-14"
  }

});
