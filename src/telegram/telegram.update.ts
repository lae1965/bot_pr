import {
  Command,
  Ctx,
  InjectBot,
  Message,
  On,
  Start,
  Update
} from 'nestjs-telegraf'
import { Context, Markup, Telegraf } from 'telegraf'

import { TelegramService } from './telegram.service'
import { BotMessage, getTelegramMessage } from '../util/bot_messages'
import { SceneContext } from 'telegraf/typings/scenes'
import { UnlinkScene } from './scenes/unlink.scene'

@Update()
export class TelegramUpdate {
  countErrorAnswer = 0
  constructor(
    @InjectBot() private readonly bot: Telegraf<Context>,
    private readonly telegramService: TelegramService,
    private readonly unlinkScene: UnlinkScene
  ) {}

  @Start()
  async startCommand(@Ctx() ctx: Context) {
    if (ctx.message.chat.type !== 'private') {
      await ctx.replyWithHTML(getTelegramMessage(BotMessage.WRONG_ACCOUNT))
      return
    }

    const userById = await this.telegramService.getUserByChatId(
      ctx.message.chat.id
    )
    const { token, startsWithSetting } = this.telegramService.getToken(ctx)

    if (userById) {
      const userByToken = await this.telegramService.getUserByToken(token)

      if (userByToken) {
        if (userById.telegram.token === userByToken.telegram.token) {
          await ctx.reply(
            `Привет, ${(ctx.update as any).message.from.first_name}!`
          )
        } else {
          await ctx.replyWithHTML(getTelegramMessage(BotMessage.USED_ID))
        }
      } else {
        await ctx.reply(
          `Привет, ${(ctx.update as any).message.from.first_name}!`
        )
      }
    } else {
      const user = await this.telegramService.updateUser(ctx)
      if (user) {
        try {
          await this.telegramService.toggleConnectUserToTelegram(
            user.telegram.token
          )
        } catch (e) {
          console.log(e)
        }

        await ctx.replyWithHTML(
          getTelegramMessage(
            startsWithSetting
              ? BotMessage.CONGRATULATION_SETTINGS
              : BotMessage.CONGRATULATION,
            (ctx.update as any).message.from.first_name,
            user.email
          ),
          Markup.inlineKeyboard([
            [
              Markup.button.url(
                'Вернуться на платформу',
                `${process.env.FRONTEND_URL}`
              )
            ]
          ])
        )
      } else {
        await ctx.replyWithHTML(getTelegramMessage(BotMessage.NOT_ON_LIST))
      }
    }
    return
  }

  @Command('unlink')
  async unlink(@Ctx() ctx: SceneContext) {
    await ctx.scene.enter('unlinkScene')
    return
  }

  @On('message')
  async getMessage(@Ctx() ctx: Context) {
    ctx.replyWithHTML(getTelegramMessage(BotMessage.WRONG_QUERY))
    return
  }
}
