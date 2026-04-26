import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PortfoliosModule } from './portfolios/portfolios.module';
import { PagesModule } from './pages/pages.module';
import { BlocksModule } from './blocks/blocks.module';
import { AssetsModule } from './assets/assets.module';
import { PublicModule } from './public/public.module';

import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        path.resolve(process.cwd(), '.env'),                 // packages/backend/.env
        path.resolve(process.cwd(), '..', '..', '.env'),     // root .env
      ],
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    PortfoliosModule,
    PagesModule,
    BlocksModule,
    AssetsModule,
    PublicModule,
  ],
})
export class AppModule {}
