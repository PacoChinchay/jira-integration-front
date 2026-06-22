import { Configuration } from '@azure/msal-browser';

// TODO: Reemplaza estos valores con tu configuración de Microsoft Entra
const TENANT_ID = 'YOUR_TENANT_ID';
const CLIENT_ID = 'YOUR_CLIENT_ID';
const REDIRECT_URI = 'http://localhost:4200';
const SCOPES = ['user.read'];

export const msalConfig: Configuration = {
  auth: {
    clientId: CLIENT_ID,
    authority: `https://login.microsoftonline.com/${TENANT_ID}`,
    redirectUri: REDIRECT_URI,
    postLogoutRedirectUri: REDIRECT_URI,
  },
  cache: {
    cacheLocation: 'localStorage',
  },
  system: {
    loggerOptions: {
      loggerCallback: () => {},
      piiLoggingEnabled: false,
    },
  },
};

export const loginRequest = {
  scopes: SCOPES,
};
