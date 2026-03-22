import { Controller, Get } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailResponse } from '../types/mails/Mail.types';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Get()
  async getMails(): Promise<MailResponse[]> {
    return this.mailService.getMails();
  }
}
