export const zitadelConfig = {
  authority: import.meta.env.VITE_ZITADEL_AUTHORITY?.replace(/\/$/, '') ?? '',
  clientId: import.meta.env.VITE_ZITADEL_CLIENT_ID ?? '',
  scope: [
    'openid',
    'profile',
    'email',
    'offline_access',
    import.meta.env.VITE_ZITADEL_API_SCOPE,
  ]
    .filter(Boolean)
    .join(' '),
  redirectUri:
    import.meta.env.VITE_ZITADEL_REDIRECT_URI ??
    `${window.location.origin}/auth/callback`,
  postLogoutRedirectUri:
    import.meta.env.VITE_ZITADEL_POST_LOGOUT_REDIRECT_URI ??
    window.location.origin,
}

export const isZitadelConfigured =
  zitadelConfig.authority.length > 0 && zitadelConfig.clientId.length > 0
