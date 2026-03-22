import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfidentialClientApplication } from '@azure/msal-node';

@Injectable()
export class AuthService {
  private account: any;
  private cca = new ConfidentialClientApplication({
    auth: {
      clientId: process.env.AZURE_CLIENT_ID!,
      authority: 'https://login.microsoftonline.com/common',
      clientSecret: process.env.AZURE_CLIENT_SECRET!,
    },
  });
  setAccount(account: any) {
    this.account = account;
  }

  async getAuthUrl() {
    return this.cca.getAuthCodeUrl({
      scopes: ['Mail.Read', 'offline_access'],
      redirectUri: process.env.REDIRECT_URI!,
    });
  }

  async acquireTokenByCode(code: string) {
    return this.cca.acquireTokenByCode({
      code,
      scopes: ['Mail.Read', 'offline_access'],
      redirectUri: process.env.REDIRECT_URI!,
    });
  }
  async getAccessToken() {
    if (!this.account) {
      throw new UnauthorizedException(
        'Skrzynka Microsoft nie jest polaczona. Najpierw zaloguj Outlooka.',
      );
    }

    const result = await this.cca.acquireTokenSilent({
      account: this.account,
      scopes: ['Mail.Read'],
    });

    return result.accessToken;
  }
}
