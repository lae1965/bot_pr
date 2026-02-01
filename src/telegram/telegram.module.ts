import { Module } from '@nestjs/common'
import { TelegrafModule } from 'nestjs-telegraf'
import { ConfigModule } from '@nestjs/config'
import * as LocalSession from 'telegraf-session-local'

import { TelegramService } from './telegram.service'
import { TelegramUpdate } from './telegram.update'
import { UnlinkScene } from './scenes/unlink.scene'

const session = new LocalSession()

@Module({
  imports: [
    ConfigModule,
    TelegrafModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async () => ({
        middlewares: [session.middleware()],
        token: process.env.TOKEN
      })
    })
  ],
  providers: [TelegramService, TelegramUpdate, UnlinkScene]
})
export class TelegramModule {}