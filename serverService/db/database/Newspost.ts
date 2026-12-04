import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  type Relation,
  CreateDateColumn,
  JoinColumn,
} from "typeorm";
import { User } from "./User.js";

export type NewsGenre = "Politic" | "Business" | "Sport" | "Other";

@Entity("newsPosts")
export class Newspost {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "header", type: "varchar", length: 50 })
  title!: string;

  @Column({ type: "varchar", length: 256 })
  text!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({
    type: "enum",
    enum: ["Politic", "Business", "Sport", "Other"],
  })
  genre!: NewsGenre;

  @Column({ type: "boolean", default: false })
  isPrivate!: boolean;

  @ManyToOne(() => User, (user) => user.newsposts, { nullable: false })
  @JoinColumn({ name: "authorId" })
  author!: Relation<User>;

  @Column({ type: "boolean", default: false })
  deleted!: boolean;
}
