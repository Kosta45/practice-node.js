import CreatePostForm from "../../components/CreatePostForm/CreatePostForm";
import { Link } from "react-router";

import "./CreateNews.css";
import type { CreateNewsData } from "../../services/newsService";

type CreateNewsProps = {
  handleCreate: (data: CreateNewsData) => Promise<void>;
};

function CreateNews({ handleCreate }: CreateNewsProps) {
  return (
    <div className="main-form-wrapper">
      <Link className="create-news__back" type="button" to={"/"}>
        ← Back to news
      </Link>
      <CreatePostForm onCreate={handleCreate} />
    </div>
  );
}

export default CreateNews;
