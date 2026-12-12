import { type Consent, scope } from "./Calendar";
type TokenResponse = { access_token?: string; scope?: string; error?: string };
interface Identity {
  initTokenClient: (options: {
    client_id: string;
    scope: string;
    include_granted_scopes: false;
    callback: (r: TokenResponse) => void;
    error_callback: () => void;
  }) => { requestAccessToken: () => void };
  revoke: (
    token: string,
    callback: (response: { successful: boolean }) => void,
  ) => void;
}
// An approved integration host supplies Google Identity Services. The demo never loads remote scripts.
export function googleConsent(clientId: string, gis: Identity): Consent {
  return {
    authorize: (requested) =>
      new Promise<string>((resolve, reject) => {
        const fail = () => reject(Error("Calendar permission unavailable"));
        if (requested !== scope || !clientId) return fail();
        gis
          .initTokenClient({
            client_id: clientId,
            scope,
            include_granted_scopes: false,
            callback: (r) => {
              if (
                r.error ||
                !r.access_token ||
                !r.scope?.split(" ").includes(scope)
              )
                return fail();
              resolve(r.access_token);
            },
            error_callback: fail,
          })
          .requestAccessToken();
      }),
    revoke: (token) =>
      new Promise<void>((resolve, reject) =>
        gis.revoke(token, (response) =>
          response.successful ? resolve() : reject(Error("Revocation failed")),
        ),
      ),
  };
}
