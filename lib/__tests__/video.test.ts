import { test } from "node:test";
import assert from "node:assert/strict";
import { splitMedia, youTubeId } from "../video.ts";

test("youTubeId reads every common YouTube link form", () => {
  for (const u of [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ?si=abc",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
  ])
    assert.equal(youTubeId(u), "dQw4w9WgXcQ", u);
  assert.equal(youTubeId("https://example.com/video.mp4"), null);
  assert.equal(youTubeId("/products/photos/nc-9001g.webp"), null);
});

test("splitMedia keeps photos first and pulls out videos", () => {
  assert.deepEqual(splitMedia(["/a.webp", "https://youtu.be/dQw4w9WgXcQ", "/b.webp"]), {
    images: ["/a.webp", "/b.webp"],
    videos: ["https://youtu.be/dQw4w9WgXcQ"],
  });
});
