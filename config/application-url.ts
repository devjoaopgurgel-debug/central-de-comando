import "server-only";

const LOCAL_APPLICATION_URL = "http://localhost:3000";

type ApplicationEnvironment = {
  NEXT_PUBLIC_APP_URL?: string;
  VERCEL_ENV?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_URL?: string;
};

function normalizeUrl(value?: string) {
  const candidate = value?.trim();
  if (!candidate) return null;

  const withProtocol = /^https?:\/\//i.test(candidate)
    ? candidate
    : `https://${candidate}`;

  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function isLocalUrl(value: string) {
  const hostname = new URL(value).hostname;
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

export function getApplicationUrl(
  environment: ApplicationEnvironment = process.env as ApplicationEnvironment,
) {
  const configuredUrl = normalizeUrl(environment.NEXT_PUBLIC_APP_URL);

  if (environment.VERCEL_ENV === "production") {
    if (configuredUrl && !isLocalUrl(configuredUrl)) return configuredUrl;

    const productionUrl = normalizeUrl(
      environment.VERCEL_PROJECT_PRODUCTION_URL ?? environment.VERCEL_URL,
    );
    if (productionUrl && !isLocalUrl(productionUrl)) return productionUrl;

    throw new Error(
      "URL pública de produção ausente. Configure NEXT_PUBLIC_APP_URL ou exponha VERCEL_PROJECT_PRODUCTION_URL.",
    );
  }

  if (environment.VERCEL_ENV === "preview") {
    const previewUrl = normalizeUrl(environment.VERCEL_URL);
    if (previewUrl && !isLocalUrl(previewUrl)) return previewUrl;
    if (configuredUrl) return configuredUrl;

    throw new Error(
      "URL do Preview ausente. Exponha VERCEL_URL ou configure NEXT_PUBLIC_APP_URL.",
    );
  }

  return configuredUrl ?? LOCAL_APPLICATION_URL;
}
