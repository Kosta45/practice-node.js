import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  type Relation,
} from "typeorm";
import { Newspost } from "./Newspost.js";

export type NotificationChannel = "log" | "alert";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 255 })
  password!: string;

  @OneToMany(() => Newspost, (newspost) => newspost.author)
  newsposts!: Relation<Newspost[]>;

  @Column({ type: "boolean", default: false })
  deleted!: boolean;

  @Column({ type: "boolean", default: false })
  sendNotification!: boolean;

  @Column({
    type: "varchar",
    length: 10,
    default: "log",
  })
  notificationChannel!: NotificationChannel;
}
