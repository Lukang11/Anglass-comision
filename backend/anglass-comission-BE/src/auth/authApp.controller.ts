import { Body, Controller, Post } from '@nestjs/common';
import { AuthAppService } from './authApp.service';
import type {
  LoginUserPayload,
  RegisterUserPayload,
} from '../types/user/user.types';

@Controller('auth')
export class AuthAppController {
  constructor(private readonly authAppService: AuthAppService) {}

  @Post('login')
  async login(@Body() body: LoginUserPayload) {
    return this.authAppService.login(body);
  }

  @Post('register')
  async register(@Body() body: RegisterUserPayload) {
    return this.authAppService.register(body);
  }
}
