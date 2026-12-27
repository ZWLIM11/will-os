import type { Page } from "@playwright/test";

export async function gestures(page: Page) {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 5,
  });
  return async (y: number | number[], ...frames: number[][]) => {
    for (const [i, points] of frames.entries())
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: points.map((x, id) => ({
          x,
          y: typeof y === "number" ? y : y[i],
          id,
        })),
      });
    // End the gesture at rest instead of issuing a high-velocity fling.
    if (frames.length > 1) await page.waitForTimeout(100);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await page.evaluate(() => new Promise(requestAnimationFrame));
  };
}
