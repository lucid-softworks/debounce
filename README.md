# @lucid-softworks/debounce

Create a trailing-edge debounced function. The latest arguments win, and the
wrapper exposes `cancel()`, `flush()`, and `pending()`.

```ts
import { debounce } from "@lucid-softworks/debounce";

const save = debounce(writeDraft, 250);
save(draft);
save.flush();
```
