import { useState, useEffect } from "react";
import { Routes, Route } from "react-router";
import Home from "./pages/Home/Home";
import Header from "./components/Header/Header";
import { socket, connectSocket, disconnectSocket } from "./services/socket";

import {
  createNews,
  deleteNews,
  type CreateNewsData,
} from "./services/newsService";

import "./App.css";
import type { NewsPost } from "./types/NewsPost";
import CreateNews from "./pages/CreateNews/CreateNews";
import NewsPostPage from "./pages/NewsPostPage/NewsPostPage";
import Auth from "./pages/Auth/Auth";

function App() {
  const [dataPosts, setData] = useState<NewsPost[]>([]);

  const handleCreate = async (data: CreateNewsData) => {
    const newPost = await createNews(data);
    setData((prevPosts) => [...prevPosts, newPost]);
  };

  const handleDelete = async (id: number) => {
    await deleteNews(id);

    setData((prevPosts) => prevPosts.filter((post) => post.id !== id));
  };

  const getData = async () =>
    await fetch("/api/newsposts/")
      .then((response) => response.json())
      .then((data) => setData(data));

  useEffect(() => {
    getData();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    const handleNewPost = (notification: {
      title: string;
      text: string;
      link: string;
      channel: "log" | "alert";
    }) => {
      if (notification.channel === "log") {
        console.log("New notification:", {
          title: notification.title,
          text: notification.text,
          link: notification.link,
        });
      }

      if (notification.channel === "alert") {
        window.alert(notification.title);
      }
    };

    socket.on("new-post", handleNewPost);
    connectSocket();

    return () => {
      socket.off("new-post", handleNewPost);
      disconnectSocket();
    };
  }, []);

  return (
    <>
      <Header />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              handleCreate={handleCreate}
              handleDelete={handleDelete}
              postsData={dataPosts}
            />
          }
        />

        <Route
          path="/create"
          element={<CreateNews handleCreate={handleCreate} />}
        />

        <Route
          path="/news/:id"
          element={<NewsPostPage handleDelete={handleDelete} />}
        />

        <Route path="/login" element={<Auth />} />
      </Routes>
    </>
  );
}

export default App;
