import { useState, type FormEvent } from "react";
import "../../components/CreatePostForm/CreatePostForm.css";

type NewsGenre = "Politic" | "Business" | "Sport" | "Other";

type CreateNewsData = {
  title: string;
  text: string;
  genre: NewsGenre;
  isPrivate: boolean;
};

type CreateNewsCardProps = {
  onCreate: (data: CreateNewsData) => Promise<void>;
};

function CreatePostForm({ onCreate }: CreateNewsCardProps) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [genre, setGenre] = useState<NewsGenre>("Other");
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearForm() {
    setTitle("");
    setText("");
    setGenre("Other");
    setIsPrivate(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || !text.trim()) return;

    setIsSubmitting(true);

    try {
      await onCreate({
        title: title.trim(),
        text: text.trim(),
        genre,
        isPrivate,
      });

      clearForm();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="create-news-card" onSubmit={handleSubmit}>
      <div className="create-news-card__heading">
        <h2>Create a news post</h2>
        <p>Share your news with everyone.</p>
      </div>

      <input
        className="create-news-card__input"
        type="text"
        placeholder="Enter a title..."
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={50}
        required
      />

      <textarea
        className="create-news-card__textarea"
        placeholder="Write your news..."
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={256}
        required
        rows={4}
      />

      <div className="create-news-genre-options">
        <label htmlFor="genres">Choose a genre:</label>

        <select
          id="genres"
          value={genre}
          onChange={(event) => setGenre(event.target.value as NewsGenre)}
        >
          <option value="Politic">Politic</option>
          <option value="Business">Business</option>
          <option value="Sport">Sport</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <label>
        <input
          type="checkbox"
          checked={isPrivate}
          onChange={(event) => setIsPrivate(event.target.checked)}
        />
        Private post
      </label>

      <div className="create-news-card__actions">
        <button
          className="create-news-card__submit"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating..." : "Create post"}
        </button>

        <button
          className="create-news-card__clear"
          type="button"
          onClick={clearForm}
          disabled={isSubmitting}
        >
          Clear
        </button>
      </div>
    </form>
  );
}

export default CreatePostForm;
