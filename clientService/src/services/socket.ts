import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export const socket = io(SOCKET_URL, {
  autoConnect: false,
});

export const connectSocket = () => {
  const token = localStorage.getItem("token");

  socket.auth = {
    token: token?.replace(/^Bearer\s+/i, ""),
  };

  socket.connect();
};

export const disconnectSocket = () => {
  socket.disconnect();
};
