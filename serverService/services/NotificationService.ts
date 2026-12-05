import AppDataSource from "../db/data-source.js";
import { User } from "../db/database/User.js";
import { getIO } from "../socket.js";
import type { Newspost } from "../db/database/Newspost.js";

class NotificationService {
  async notifyNewPost(post: Newspost) {
    const io = getIO();

    if (!io) return;

    const userRepository = AppDataSource.getRepository(User);

    const users = await userRepository.find({
      where: {
        sendNotification: true,
        deleted: false,
      },
    });

    users.forEach((user) => {
      io.to(`user:${user.id}`).emit("new-post", {
        title: post.title,
        text: post.text,
        link: `/news/${post.id}`,
        channel: user.notificationChannel,
      });
    });
  }
}

export default new NotificationService();
