import { invariant } from "@lucid-softworks/invariant";

export type Debounced<TArguments extends readonly unknown[]> = ((
  ...arguments_: TArguments
) => void) & {
  cancel: () => void;
  flush: () => void;
  pending: () => boolean;
};

/** Creates a trailing-edge debounced function with explicit controls. */
export function debounce<TArguments extends readonly unknown[]>(
  target: (...arguments_: TArguments) => void,
  wait: number,
): Debounced<TArguments> {
  invariant(
    Number.isFinite(wait) && wait >= 0,
    "wait must be a finite, non-negative number",
  );

  let timeout: ReturnType<typeof setTimeout> | undefined;
  let latestArguments: TArguments | undefined;

  function invoke(): void {
    const argumentsToUse = latestArguments as TArguments;
    timeout = undefined;
    latestArguments = undefined;
    target(...argumentsToUse);
  }

  const debounced = (...arguments_: TArguments): void => {
    if (timeout !== undefined) {
      clearTimeout(timeout);
    }
    latestArguments = arguments_;
    timeout = setTimeout(invoke, wait);
  };

  return Object.assign(debounced, {
    cancel(): void {
      if (timeout !== undefined) {
        clearTimeout(timeout);
        timeout = undefined;
        latestArguments = undefined;
      }
    },
    flush(): void {
      if (timeout !== undefined) {
        clearTimeout(timeout);
        invoke();
      }
    },
    pending(): boolean {
      return timeout !== undefined;
    },
  });
}
