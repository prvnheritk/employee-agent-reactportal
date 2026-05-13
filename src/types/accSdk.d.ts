/**
 * Ambient types for Salesforce Messaging for In-App and Web (a.k.a. the ACC
 * client bootstrap that ships Agentforce conversations to a website).
 *
 * The bootstrap script registers a global `embeddedservice_bootstrap`
 * namespace. Init signature:
 *
 *   embeddedservice_bootstrap.init(
 *     orgId,           // 15-char 00D...
 *     deploymentName,  // Embedded Service Deployment API Name
 *     siteUrl,         // Experience Cloud site URL hosting the deployment
 *     { scrt2URL }     // Salesforce real-time chat transport endpoint
 *   );
 *
 * Reference: https://developer.salesforce.com/docs/platform/accsdk/guide/acc-sdk-integrate.html
 */

export interface AgentforceUser {
  /** External / federated identity for the visitor. */
  userId?: string;
  name?: string;
  email?: string;
  /** Pre-chat fields forwarded to Agentforce. */
  attributes?: Record<string, string | number | boolean>;
}

export interface AgentforceTheme {
  primaryColor?: string;
  fontFamily?: string;
  mode?: 'light' | 'dark';
  logoUrl?: string;
}

export interface EmbeddedMessagingInitOptions {
  /** Real-time chat transport host (scrt2URL). */
  scrt2URL: string;
  /** Optional UI language override (default: browser locale). */
  language?: string;
  /** Optional bag of extra config forwarded as-is. */
  [key: string]: unknown;
}

/**
 * Public surface of `window.embeddedservice_bootstrap`.
 *
 * Only the bits we actually use are typed; the SDK exposes many more
 * internal helpers we deliberately don't depend on.
 */
export interface EmbeddedServiceBootstrap {
  settings: {
    language?: string;
    [key: string]: unknown;
  };
  init: (
    orgId: string,
    deploymentName: string,
    siteUrl: string,
    options: EmbeddedMessagingInitOptions,
  ) => void;
  /** Programmatic chat-launch API. Available after init resolves. */
  utilAPI?: {
    launchChat: () => Promise<void> | void;
    minimizeChat?: () => void;
    endChat?: () => void;
  };
  /** Set / merge pre-chat fields before init. */
  prechatAPI?: {
    setHiddenPrechatFields?: (fields: Record<string, string>) => void;
  };
  /** Set / merge JWT auth token used by the conversation client. */
  userVerificationAPI?: {
    setIdentityToken?: (token: { identityTokenType: string; identityToken: string }) => void;
  };
}

declare global {
  interface Window {
    /** Registered by the Embedded Messaging bootstrap script after load. */
    embeddedservice_bootstrap?: EmbeddedServiceBootstrap;
  }
}

export {};
