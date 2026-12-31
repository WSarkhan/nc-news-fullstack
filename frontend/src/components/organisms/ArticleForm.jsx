import { useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Button } from "@/components/atoms/ui/button";
import { Input } from "@/components/atoms/ui/input";
import { Label } from "@/components/atoms/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/atoms/ui/select";
import { Textarea } from "@/components/atoms/ui/textarea";
import { getRetryAdvice, postArticle } from "@/utils/api";
import { capitalise } from "@/utils/format";

const fieldStyles = "grid gap-2";

export function ArticleForm({ author, topics, onPublished }) {
  const [draft, setDraft] = useState({ title: "", topic: "", image: "", body: "" });
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState(null);

  const change = (field) => (value) => setDraft((current) => ({ ...current, [field]: value }));
  const changeText = (field) => ({ target }) => change(field)(target.value);
  const isReady = draft.title.trim() && draft.topic && draft.body.trim();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isPublishing) return;
    setIsPublishing(true);
    setError(null);
    const image = draft.image.trim();
    postArticle({
      author,
      title: draft.title.trim(),
      topic: draft.topic,
      body: draft.body.trim(),
      ...(image && { article_img_url: image }),
    })
      .then(onPublished)
      .catch((failure) => {
        setIsPublishing(false);
        setError(failure);
      });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <div className={fieldStyles}>
        <Label htmlFor="title">Headline</Label>
        <Input id="title" maxLength={150} value={draft.title} onChange={changeText("title")} />
      </div>
      <div className={fieldStyles}>
        <Label htmlFor="topic">Topic</Label>
        <Select value={draft.topic} onValueChange={change("topic")}>
          <SelectTrigger id="topic" className="w-full">
            <SelectValue placeholder="Choose a topic" />
          </SelectTrigger>
          <SelectContent position="popper">
            {topics.map(({ slug }) => (
              <SelectItem key={slug} value={slug}>
                {capitalise(slug)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className={fieldStyles}>
        <Label htmlFor="image">Picture address (optional)</Label>
        <Input
          id="image"
          type="url"
          pattern="https?://.+"
          title="A web address starting with https://"
          placeholder="https://"
          value={draft.image}
          onChange={changeText("image")}
        />
      </div>
      <div className={fieldStyles}>
        <Label htmlFor="body">Story</Label>
        <Textarea id="body" className="min-h-60" value={draft.body} onChange={changeText("body")} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={!isReady} aria-disabled={isPublishing}>
          {isPublishing ? "Publishing…" : "Publish"}
        </Button>
        {error && <ErrorText>Your article wasn&apos;t published. {getRetryAdvice(error)}</ErrorText>}
      </div>
    </form>
  );
}
