import { afterEach, describe, expect, it, vi } from "vitest";

import { debounce } from "../src/index.js";

describe("debounce", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("invokes once with the latest arguments after inactivity", async () => {
    vi.useFakeTimers();
    const target = vi.fn<(value: string) => void>();
    const wrapped = debounce(target, 20);
    wrapped("first");
    await vi.advanceTimersByTimeAsync(10);
    wrapped("second");
    await vi.advanceTimersByTimeAsync(19);
    expect(target).not.toHaveBeenCalled();
    expect(wrapped.pending()).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(target).toHaveBeenCalledOnce();
    expect(target).toHaveBeenCalledWith("second");
    expect(wrapped.pending()).toBe(false);
  });

  it("cancels a pending invocation and tolerates repeated cancellation", () => {
    vi.useFakeTimers();
    const target = vi.fn<() => void>();
    const wrapped = debounce(target, 10);
    wrapped();
    wrapped.cancel();
    wrapped.cancel();
    vi.runAllTimers();
    expect(target).not.toHaveBeenCalled();
    expect(wrapped.pending()).toBe(false);
  });

  it("flushes a pending invocation once and ignores empty flushes", () => {
    vi.useFakeTimers();
    const target = vi.fn<(value: number) => void>();
    const wrapped = debounce(target, 10);
    wrapped(1);
    wrapped.flush();
    wrapped.flush();
    expect(target).toHaveBeenCalledOnce();
    expect(target).toHaveBeenCalledWith(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects the invalid wait %s",
    (wait) => {
      expect(() => debounce(() => {}, wait)).toThrow(
        "wait must be a finite, non-negative number",
      );
    },
  );
});
