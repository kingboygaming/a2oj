import assert from "node:assert/strict";
import React, { act } from "react";
import { createRoot } from "react-dom/client";

// Minimal DOM stub for react-dom/client when rendering a component that returns null
function createMinimalDom() {
  const doc: Record<string, unknown> = {
    nodeType: 9,
    createElement: (tag: string) => ({
      nodeType: 1,
      tagName: tag.toUpperCase(),
      ownerDocument: doc,
      childNodes: [],
      appendChild(child: unknown) {
        (this.childNodes as unknown[]).push(child);
        return child;
      },
      removeChild(child: unknown) {
        const arr = this.childNodes as unknown[];
        const idx = arr.indexOf(child);
        if (idx >= 0) arr.splice(idx, 1);
        return child;
      },
      addEventListener() {},
      removeEventListener() {},
    }),
    createTextNode: (text: string) => ({ nodeType: 3, textContent: text }),
    createComment: (text: string) => ({ nodeType: 8, textContent: text }),
    addEventListener() {},
    removeEventListener() {},
  };
  const container = (doc.createElement as (t: string) => Record<string, unknown>)("div");
  doc.body = container;
  doc.activeElement = container;
  (globalThis as unknown as { HTMLElement: unknown }).HTMLElement = function HTMLElement() {};
  (globalThis as unknown as { HTMLIFrameElement: unknown }).HTMLIFrameElement = function HTMLIFrameElement() {};
  (globalThis as unknown as { Element: unknown }).Element = function Element() {};
  (globalThis as unknown as { Node: unknown }).Node = function Node() {};
  (globalThis as unknown as { document: unknown }).document = doc;
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  return { container };
}

// Controllable Mock Image
interface MockImageControl {
  src: string;
  crossOrigin: string | null;
  onload: (() => void) | null;
  onerror: ((err: unknown) => void) | null;
  triggerLoad: () => void;
  triggerError: () => void;
}

const createdImages: MockImageControl[] = [];

class MockImage implements MockImageControl {
  src = "";
  crossOrigin: string | null = null;
  onload: (() => void) | null = null;
  onerror: ((err: unknown) => void) | null = null;

  constructor() {
    createdImages.push(this);
  }

  triggerLoad() {
    this.onload?.();
  }

  triggerError() {
    this.onerror?.(new Error(`Mock error: ${this.src}`));
  }
}

(globalThis as unknown as { Image: typeof MockImage }).Image = MockImage;

import { clearCache } from "../AssetLoader";
import { PreloadAssets } from "../WorldScene2D";

async function runPreloadTests() {
  const { container } = createMinimalDom();
  let passed = 0;

  // 1. Equivalent asset arrays and new callback identities must NOT trigger unnecessary reloads
  {
    clearCache();
    createdImages.length = 0;

    let completeCount = 0;
    const progressValues: number[] = [];
    const root = createRoot(container as unknown as Element);

    await act(async () => {
      root.render(
        React.createElement(PreloadAssets, {
          assetIds: ["a.png", "b.png"],
          onComplete: () => {
            completeCount++;
          },
          onProgress: (p: number) => {
            progressValues.push(p);
          },
        })
      );
    });

    assert.equal(createdImages.length, 2, "Initial mount should start loading 2 images");

    // Re-render with new array reference (same items) and new inline callbacks
    await act(async () => {
      root.render(
        React.createElement(PreloadAssets, {
          assetIds: ["a.png", "b.png"],
          onComplete: () => {
            completeCount += 10;
          },
          onProgress: (p: number) => {
            progressValues.push(p);
          },
        })
      );
    });

    assert.equal(createdImages.length, 2, "Re-render with equivalent assetIds must NOT re-trigger preload");

    // Resolve images and verify latest onComplete ref is called once
    await act(async () => {
      createdImages[0].triggerLoad();
      createdImages[1].triggerLoad();
      await new Promise((r) => setTimeout(r, 0));
    });

    assert.equal(completeCount, 10, "Latest onComplete callback ref should be invoked once");
    assert.ok(progressValues.includes(1), "onProgress should receive 1 on completion");

    await act(async () => {
      root.unmount();
    });
    passed++;
    console.log("PASS: 1. Equivalent asset arrays do not trigger unnecessary reloads");
  }

  // 2. Unmount cancellation prevents callbacks (onComplete and onError) after unmount
  {
    clearCache();
    createdImages.length = 0;

    let completeCalled = false;
    const root = createRoot(container as unknown as Element);

    await act(async () => {
      root.render(
        React.createElement(PreloadAssets, {
          assetIds: ["slow.png"],
          onComplete: () => {
            completeCalled = true;
          },
        })
      );
    });

    assert.equal(createdImages.length, 1);

    await act(async () => {
      root.unmount();
    });

    createdImages[0].triggerLoad();
    await new Promise((r) => setTimeout(r, 0));

    assert.equal(completeCalled, false, "onComplete must NOT be called after unmount");

    // Also verify onError is not called after unmount when image load rejects
    clearCache();
    createdImages.length = 0;

    let errorCalledAfterUnmount = false;
    let unhandledAfterUnmount = false;
    const onUnhandled = () => {
      unhandledAfterUnmount = true;
    };
    process.on("unhandledRejection", onUnhandled);
    const origConsoleError = console.error;
    console.error = () => {};

    try {
      const root2 = createRoot(container as unknown as Element);
      await act(async () => {
        root2.render(
          React.createElement(PreloadAssets, {
            assetIds: ["slow-fail.png"],
            onError: () => {
              errorCalledAfterUnmount = true;
            },
          })
        );
      });

      await act(async () => {
        root2.unmount();
      });

      createdImages[0].triggerError();
      await new Promise((r) => setTimeout(r, 0));

      assert.equal(errorCalledAfterUnmount, false, "onError must NOT be called after unmount");
      assert.equal(unhandledAfterUnmount, false, "Rejected load after unmount must not cause unhandledRejection");
    } finally {
      console.error = origConsoleError;
      process.off("unhandledRejection", onUnhandled);
    }

    passed++;
    console.log("PASS: 2. Unmount cancellation prevents callbacks after unmount");
  }

  // 3. Rejected asset loads are handled, reported via onError + console.error, and cause no unhandledRejection
  {
    clearCache();
    createdImages.length = 0;

    let unhandledCalled = false;
    const onUnhandled = () => {
      unhandledCalled = true;
    };
    process.on("unhandledRejection", onUnhandled);

    const origConsoleError = console.error;
    const loggedErrors: unknown[] = [];
    console.error = (...args: unknown[]) => {
      loggedErrors.push(args);
    };

    let receivedError: unknown = null;
    let completeCalled = false;
    const root = createRoot(container as unknown as Element);

    try {
      await act(async () => {
        root.render(
          React.createElement(PreloadAssets, {
            assetIds: ["broken.png"],
            onComplete: () => {
              completeCalled = true;
            },
            onError: (err: unknown) => {
              receivedError = err;
            },
          })
        );
      });

      await act(async () => {
        createdImages[0].triggerError();
        await new Promise((r) => setTimeout(r, 0));
      });

      assert.equal(unhandledCalled, false, "Preload rejection must not cause unhandledRejection");
      assert.equal(completeCalled, false, "onComplete must not be called on error");
      assert.ok(receivedError instanceof Error, "onError should receive the rejection error");
      assert.ok(loggedErrors.length >= 1, "Preload error must be logged via console.error");
    } finally {
      console.error = origConsoleError;
      process.off("unhandledRejection", onUnhandled);
      await act(async () => {
        root.unmount();
      });
    }

    passed++;
    console.log("PASS: 3. Rejected asset loads handled without unhandledRejection");
  }

  console.log(`\nAll ${passed} PreloadAssets lifecycle tests passed.`);
}

runPreloadTests().catch((err) => {
  console.error("PreloadAssets test suite failed:", err);
  process.exit(1);
});
