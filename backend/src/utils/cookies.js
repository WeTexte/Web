"use strict";

/**
 * Lecture minimaliste de l'en-tête Cookie (pas de dépendance externe).
 */

function parseCookies(header) {
  const cookies = {};
  if (!header) return cookies;

  for (const pair of header.split(";")) {
    const separatorIndex = pair.indexOf("=");
    if (separatorIndex === -1) continue;

    const name = pair.slice(0, separatorIndex).trim();
    const value = pair.slice(separatorIndex + 1).trim();
    if (name) {
      cookies[name] = decodeURIComponent(value);
    }
  }

  return cookies;
}

function getCookie(req, name) {
  return parseCookies(req.headers.cookie)[name] ?? null;
}

module.exports = { parseCookies, getCookie };
