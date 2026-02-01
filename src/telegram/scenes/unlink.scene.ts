import { TelegramService } from '../telegram.service'
import { Injectable } from '@nestjs/common'
import { Action, Ctx, Scene, SceneEnter } from 'nestjs-telegraf'
import { Markup } from 'telegraf'
import { SceneContext } from 'telegraf/typings/scenes'

import { BotMessage, getTelegramMessage } from 'src/util/bot_messages'

@Injectable()
@Scene('unlinkScene')
export class UnlinkScene {
  constructor(private readonly appService: TelegramService) {}
  @SceneEnter()
  async unlinkEnter(@Ctx() ctx: SceneContext) {
    await ctx.replyWithHTML(
      getTelegramMessage(BotMessage.UNLINK),
      Markup.inlineKeyboard([
        Markup.button.callback('Да', 'unlink'),
        Markup.button.callback('Нет', 'link')
      ])
    )
  }

  @Action('unlink')
  async unlinking(@Ctx() ctx: SceneContext) {
    await this.appService.unlinkUser((ctx.update as any).callback_query.from.id)
    return await ctx.scene.leave()
  }

  @Action('link')
  async linking(@Ctx() ctx: SceneContext) {
    await ctx.replyWithHTML(getTelegramMessage(BotMessage.UNLINK_NO))
    return await ctx.scene.leave()
  }
}
