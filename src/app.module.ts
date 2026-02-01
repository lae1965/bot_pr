import { ConfigModule } from '@nestjs/config'
import { Module } from '@nestjs/common'

import { TelegramModule } from './telegram/telegram.module'
import { DatabaseModule } from './database/database.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `.${process.env.NODE_ENV}.env`,
      isGlobal: true
    }),
    TelegramModule,
    DatabaseModule
  ]
})
export class AppModule {}
