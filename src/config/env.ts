/**
 * Centralized, typed access to all runtime configuration.
 *
 * Vite inlines `import.meta.env.VITE_*` at build time. To keep the rest of the
 * codebase free of `import.meta.env` references (and to make tests easy to
 * fake), every consumer should read from this module.
 *
 * If a deployment ever needs *runtime* config (e.g. one bundle, many envs),
 * point `window.__APP_CONFIG__` at a script tag rendered by the host page —
 * this module already falls back to it.
 */

export type ChatMode = 'inline' | 'floating';
export type Theme = 'light' | 'dark' | 'system';

export interface AppConfig {
  appName: string;
  appTagline: string;
  defaultTheme: Theme;

  /** Salesforce My Domain URL (informational; the bootstrap uses siteUrl). */
  sfOrgUrl: string;
  /** 15-char Organization ID (00D...). First arg to bootstrap.init(). */
  sfOrgId: string;
  /** Embedded Service Deployment API Name. Second arg to bootstrap.init(). */
  deploymentName: string;
  /** Experience Cloud site URL hosting the deployment. Third arg to init(). */
  siteUrl: string;
  /** Salesforce real-time chat transport endpoint. Init option `scrt2URL`. */
  scrt2Url: string;
  /** Bootstrap script URL — copy from the deployment's "Get the code" panel. */
  accSdkUrl: string;
  /** Optional UI language code (defaults to browser locale). */
  language: string;
  /** Optional 18-char Agent ID — informational only for Embedded Messaging. */
  agentId: string;

  chatMode: ChatMode;

  authTokenEndpoint: string;
  authTokenHeader: string;

  publicBasePath: string;
}

interface RuntimeWindow extends Window {
  __APP_CONFIG__?: Partial<AppConfig>;
}

const fromWindow = (): Partial<AppConfig> => {
  if (typeof window === 'undefined') return {};
  return (window as RuntimeWindow).__APP_CONFIG__ ?? {};
};

const pick = (
  key: keyof AppConfig,
  envKey: string,
  fallback: string,
): string => {
  const runtime = fromWindow()[key];
  if (typeof runtime === 'string' && runtime.length > 0) return runtime;
  const fromEnv = import.meta.env[envKey];
  if (typeof fromEnv === 'string' && fromEnv.length > 0) return fromEnv;
  return fallback;
};

const isChatMode = (value: string): value is ChatMode =>
  value === 'inline' || value === 'floating';

const isTheme = (value: string): value is Theme =>
  value === 'light' || value === 'dark' || value === 'system';

const rawChatMode = pick('chatMode', 'VITE_CHAT_MODE', 'floating');
const rawTheme = pick('defaultTheme', 'VITE_DEFAULT_THEME', 'light');

export const env: AppConfig = {
  appName: pick('appName', 'VITE_APP_NAME', 'Employee Portal'),
  appTagline: pick('appTagline', 'VITE_APP_TAGLINE', 'Powered by Agentforce'),
  defaultTheme: isTheme(rawTheme) ? rawTheme : 'light',

  sfOrgUrl: pick('sfOrgUrl', 'VITE_SF_ORG_URL', ''),
  sfOrgId: pick('sfOrgId', 'VITE_SF_ORG_ID', ''),
  deploymentName: pick('deploymentName', 'VITE_DEPLOYMENT_NAME', ''),
  siteUrl: pick('siteUrl', 'VITE_SITE_URL', ''),
  scrt2Url: pick('scrt2Url', 'VITE_SCRT2_URL', ''),
  accSdkUrl: pick('accSdkUrl', 'VITE_ACC_SDK_URL', ''),
  language: pick('language', 'VITE_LANGUAGE', 'en_US'),
  agentId: pick('agentId', 'VITE_AGENT_ID', ''),

  chatMode: isChatMode(rawChatMode) ? rawChatMode : 'floating',

  authTokenEndpoint: pick('authTokenEndpoint', 'VITE_AUTH_TOKEN_ENDPOINT', ''),
  authTokenHeader: pick('authTokenHeader', 'VITE_AUTH_TOKEN_HEADER', 'Authorization'),

  publicBasePath: pick('publicBasePath', 'VITE_PUBLIC_BASE_PATH', '/'),
};

/**
 * Returns the list of required config keys that are missing.
 * Used by the Agent components to render a helpful "configure your env"
 * message instead of crashing the SDK with empty IDs.
 */
export const validateAgentforceConfig = (): string[] => {
  const missing: string[] = [];
  if (!env.sfOrgId) missing.push('VITE_SF_ORG_ID');
  if (!env.deploymentName) missing.push('VITE_DEPLOYMENT_NAME');
  if (!env.siteUrl) missing.push('VITE_SITE_URL');
  if (!env.scrt2Url) missing.push('VITE_SCRT2_URL');
  if (!env.accSdkUrl) missing.push('VITE_ACC_SDK_URL');
  return missing;
};
