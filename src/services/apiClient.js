let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
}

function isExpiredSessionResponse(response, data) {
  if (response.status === 401) return true;
  if (response.status !== 403) return false;

  const message = String(data?.error || data?.mensaje || "").toLowerCase();
  return (
    message.includes("token") ||
    message.includes("sesion") ||
    message.includes("sesión") ||
    message.includes("expir")
  );
}

export async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new Error(error?.message || "No se pudo conectar con el servidor");
  }
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  if (!response.ok) {
    if (isExpiredSessionResponse(response, data) && unauthorizedHandler) {
      await unauthorizedHandler();
    }
    const rawMessage = typeof data?.raw === "string" ? data.raw.trim().slice(0, 180) : "";
    const detailSuffix = data?.detalle ? ` (${data.detalle})` : "";
    const baseMessage = data?.error || data?.mensaje || rawMessage || `HTTP ${response.status}`;
    const message = `${baseMessage}${detailSuffix}`;
    throw new Error(message);
  }

  return data;
}

export function withAuth(token, extraHeaders = {}) {
  return {
    Authorization: `Bearer ${token}`,
    ...extraHeaders,
  };
}
