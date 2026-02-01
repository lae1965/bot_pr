import { Injectable } from '@nestjs/common'
import { Context } from 'telegraf'
import { User } from '../models/user.model'

@Injectable()
export class TelegramService {
  private async updateUserInBase(
    user: User,
    token: string,
    chatId: number,
    name: string,
    nick: string
  ) {
    try {
      await user.update({ telegram: { token, chatId, name, nick } })
    } catch (e) {
      throw e
    }
  }

  async getUserByToken(token: string) {
    try {
      return await User.findOne({ where: { telegram: { token } } })
    } catch (e) {
      console.log(e.message)
    }
  }

  async getUserByChatId(chatId: number) {
    try {
      return await User.findOne({ where: { telegram: { chatId } } })
    } catch (e) {
      console.log(e)
    }
  }

  getToken(ctx: Context) {
    let token = (ctx.message as any).text.split(' ')[1]
    let startsWithSetting = false
    if (token?.startsWith('settings')) {
      token = token.slice(8).trim()
      startsWithSetting = true
    }
    return { token, startsWithSetting }
  }

  async toggleConnectUserToTelegram(param: string | number, isLink = true) {
    try {
      await fetch(
        `${process.env.API_URL}/telegram/${
          isLink ? 'link' : 'unlink'
        }/${param}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json; charset=utf-8'
          }
        }
      )
    } catch (e) {
      throw e
    }
  }

  async updateUser(ctx: Context) {
    const { id, first_name, username } = ctx.message.chat as any
    const { token } = this.getToken(ctx)
    const user = await this.getUserByToken(token)

    if (user) await this.updateUserInBase(user, token, id, first_name, username)
    return user
  }

  async unlinkUser(id: number) {
    const user = await this.getUserByChatId(id)

    if (user) await this.toggleConnectUserToTelegram(user.id, false)
  }
}
