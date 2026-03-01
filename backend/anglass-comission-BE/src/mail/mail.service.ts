import { Injectable } from '@nestjs/common';
import { Client } from '@microsoft/microsoft-graph-client';
import { AuthService } from 'src/auth/auth.service';

@Injectable()
export class MailService {
  constructor(private authService: AuthService) {}
  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>?/gm, '').trim();
  }
  private parseOrderMail(mail: any) {
    return {
      id: mail.id,
      from: mail.from?.emailAddress?.address || 'Brak nadawcy',
      receivedAt: mail.receivedDateTime,
      subject: mail.subject,
      content: this.stripHtml(mail.body?.content || ''),
    };
  }

  getClient(accessToken: string): Client {
    return Client.init({
      authProvider: (done) => {
        done(null, accessToken);
      },
    });
  }

  async getMails() {
    const accessToken = await this.authService.getAccessToken();

    const client = Client.init({
      authProvider: (done) => done(null, accessToken),
    });

    const result = await client
      .api('/me/mailFolders/Inbox/messages')
      .select('id,subject,from,receivedDateTime,body')
      .top(5)
      .get();

    return result.value.map((mail) => this.parseOrderMail(mail));
  }
}
