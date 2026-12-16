"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlayerActionBody } from "@/lib/player-types";

type AddTrackFormProps = {
  busy?: boolean;
  onAction?: (body: PlayerActionBody) => void | Promise<void>;
};

export const AddTrackForm = ({ busy = false, onAction }: AddTrackFormProps) => {
  const [query, setQuery] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || !onAction || busy) return;
    await onAction({ action: "play", query: trimmed });
    setQuery("");
  };

  return (
    <section
      aria-labelledby="add-track-heading"
      className="rounded-xl border border-outline-variant bg-surface-container p-4 space-y-3"
    >
      <div>
        <h2 id="add-track-heading" className="text-title-lg">
          Add to queue
        </h2>
        <p className="text-body-md text-on-surface-variant">
          Paste a link or search YouTube, Spotify, or SoundCloud.
        </p>
      </div>
      <form
        className="flex flex-col sm:flex-row sm:items-center gap-2"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <label className="sr-only" htmlFor="add-track-query">
          Song name or link
        </label>
        <Input
          id="add-track-query"
          name="query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Song name or URL"
          maxLength={1000}
          disabled={busy || !onAction}
          className="h-10 flex-1 rounded-full border-outline-variant bg-surface-container-high px-4 text-foreground placeholder:text-outline"
          aria-label="Song name or link"
        />
        <Button
          type="submit"
          disabled={busy || !onAction || !query.trim()}
          className="h-10 rounded-full shrink-0 px-5"
          aria-label="Add track to queue"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add
        </Button>
      </form>
    </section>
  );
};
