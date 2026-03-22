import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MailService } from './mail/mail.service';
import { MailController } from './mail/mail.controller';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { AuthAppController } from './auth/authApp.controller';
import { AuthAppService } from './auth/authApp.service';
import { typeOrmConfig } from './database/typeorm.config';
import { User } from './users/entities/user.entity';
import { TaskActivity } from './task-activity/entities/task-activity.entity';
import { Order } from './orders/entities/order.entity';
import { OrderUpload } from './order-uploads/entities/order-upload.entity';
import { UsersService } from './users/users.service';
import { UsersController } from './users/users.controller';
import { OrderUploadsController } from './order-uploads/order-uploads.controller';
import { OrderUploadsService } from './order-uploads/order-uploads.service';
import { OrdersController } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync(typeOrmConfig),
    TypeOrmModule.forFeature([User, TaskActivity, Order, OrderUpload]),
  ],
  controllers: [
    AppController,
    MailController,
    AuthController,
    AuthAppController,
    UsersController,
    OrderUploadsController,
    OrdersController,
  ],
  providers: [
    AppService,
    MailService,
    AuthService,
    AuthAppService,
    UsersService,
    OrderUploadsService,
    OrdersService,
  ],
})
export class AppModule {}
