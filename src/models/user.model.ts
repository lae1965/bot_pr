import { InferAttributes, InferCreationAttributes } from 'sequelize'
import { Table, Model, Column, DataType } from 'sequelize-typescript'

@Table({ tableName: 'users' })
export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true
  })
  declare id: number

  @Column({ type: DataType.JSON })
  declare telegram: UserTelegram

  @Column({ type: DataType.STRING, unique: true })
  declare email: string
}

export interface UserTelegram {
  name: string
  nick: string
  chatId: number
  token: string
}
