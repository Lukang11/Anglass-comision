import { Controller, Get, Query, Res } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('login')
  async login(@Res() res) {
    const url = await this.authService.getAuthUrl();
    return res.redirect(url);
  }

  @Get('callback')
  async callback(@Query('code') code: string) {
    const tokenResponse = await this.authService.acquireTokenByCode(code);

    console.log('ACCESS TOKEN:', tokenResponse?.accessToken);
    this.authService.setAccount(tokenResponse.account);

    return 'Zalogowano poprawnie!';
  }
}
