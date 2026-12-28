import { expect, test } from "@playwright/test";

const flavors = ["Original", "Zero Ultra", "Mango Loco", "Pipeline Punch", "Ultra Paradise"];

const waitForExperience = async (page) => {
  await page.goto("/");
  await page.waitForFunction(() => !document.querySelector(".preloader"), {
    timeout: 15_000,
  });
  await expect(page.getByTestId("app-shell")).toBeVisible();
};

test.describe("homepage smoke", () => {
  let browserErrors;

  test.beforeEach(async ({ page }) => {
    browserErrors = [];

    page.on("console", (message) => {
      if (message.type() === "error") {
        browserErrors.push(message.text());
      }
    });

    page.on("pageerror", (error) => {
      browserErrors.push(error.message);
    });
  });

  test.afterEach(() => {
    expect(browserErrors ?? []).toEqual([]);
  });

  test("homepage loads and hero section renders", async ({ page }) => {
    await waitForExperience(page);

    await expect(page).toHaveTitle(/Monster Energy Redesign Concept/i);
    await expect(page.getByTestId("site-nav")).toBeVisible();
    await expect(page.getByTestId("hero-section")).toBeVisible();
  });

  test("mobile navigation opens", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await waitForExperience(page);

    await page.getByTestId("mobile-menu-toggle").click();

    await expect(page.getByTestId("mobile-navigation")).toBeVisible();
    await expect(page.getByText("ENERGY DRINKS").last()).toBeVisible();
  });

  test("testimonials modal opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await waitForExperience(page);

    await page.getByTestId("testimonials-section").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /Open 3ameed's Monster review/i }).click();

    await expect(page.getByTestId("testimonial-modal")).toBeVisible();

    await page.getByTestId("testimonial-modal-close").click();
    await expect(page.getByTestId("testimonial-modal")).toBeHidden();
  });

  test("scroll reaches footer", async ({ page }) => {
    await waitForExperience(page);

    await page.getByTestId("site-footer").scrollIntoViewIfNeeded();

    await expect(page.getByTestId("site-footer")).toBeVisible();
  });

  test("page has a single h1", async ({ page }) => {
    await waitForExperience(page);
    await expect(page.getByTestId("site-footer")).toBeAttached();

    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("energy dropdown opens with the keyboard", async ({ page }) => {
    await waitForExperience(page);

    const trigger = page.getByRole("button", { name: "ENERGY DRINKS" });
    await trigger.focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Original Monster" })).toBeFocused();
    await expect(page.getByRole("link", { name: "Monster Ultra" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("nav ul a").first()).toBeHidden();
  });

  test("landscape menu can scroll to the last link", async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await waitForExperience(page);
    const toggle = page.getByTestId("mobile-menu-toggle");
    await toggle.click();
    const menu = page.getByTestId("mobile-navigation");
    await menu.getByRole("button", { name: "ENERGY DRINKS" }).click();
    const events = menu.getByRole("link", { name: "EVENTS" });
    await events.scrollIntoViewIfNeeded();
    await expect(events).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(menu).toBeHidden();
  });

  test("mobile flavor link closes the menu and selects the flavor", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await waitForExperience(page);

    const menu = page.getByTestId("mobile-navigation");
    await page.getByTestId("mobile-menu-toggle").click();
    await menu.getByRole("button", { name: "ENERGY DRINKS" }).click();
    await menu.getByRole("link", { name: "Monster Ultra" }).click();

    await expect(menu).toBeHidden();
    await expect(page.locator(".choose-energy-details h3")).toHaveText("Zero Ultra");
  });

  for (const width of [375, 768, 1440]) {
    test(`reduced motion keeps all flavors static at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await waitForExperience(page);
      const section = page.locator("#flavors");
      await expect(section.locator(".flavor-card")).toHaveCount(flavors.length);
      await expect(section.locator(".flavor-text-scroll")).toHaveCSS("clip-path", "none");
      await expect(section.locator(".first-text-split h2 > *")).toHaveCount(0);
      await expect(page.locator(".pin-spacer > #flavors")).toHaveCount(0);
      for (const card of await section.locator(".flavor-card").all()) {
        await expect(card.locator(".flavor-bg")).toHaveCSS("opacity", "1");
        await card.scrollIntoViewIfNeeded();
        await expect.poll(() => card.locator(".flavor-bg").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
        await expect(card.locator(".drinks")).toBeInViewport({ ratio: 0.99 });
      }
    });
  }

  const expectChoice = async (page, name) => {
    const chooser = page.locator("#choose-energy");
    await expect(page).toHaveURL(/#choose-energy$/);
    await expect(chooser).toBeInViewport({ ratio: 0.5 });
    await expect(chooser.getByRole("heading", { level: 3 })).toHaveText(name);
    await expect(chooser.getByRole("button", { name: "Select " + name, exact: true }))
      .toHaveAttribute("aria-pressed", "true");
    await expect(chooser.getByRole("img", { name, exact: true })).toHaveCSS("opacity", "1");
  };

  test("Tab reveals each pinned card and the whole card activates its flavor", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await waitForExperience(page);
    await page.locator(".message-next-link").focus();
    for (const name of flavors) {
      await page.keyboard.press("Tab");
      const link = page.getByRole("link", { name: "Choose " + name, exact: true });
      await expect(link).toBeFocused();
      await expect(link.locator(".flavor-action")).toHaveCSS("color", "rgb(0, 0, 0)");
      await expect(link).toBeInViewport({ ratio: 0.99 });
    }
    await page.keyboard.press("Enter");
    await expectChoice(page, "Ultra Paradise");
    await expect(page.locator("#choose-energy")).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("button", { name: "Pause flavor marquee" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("link", { name: "Choose Ultra Paradise" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("link", { name: "Choose Pipeline Punch" })).toBeFocused();
    await page.keyboard.press("Space");
    await expectChoice(page, "Pipeline Punch");
    await page.locator(".message-next-link").focus();
    await page.keyboard.press("Tab");
    const first = page.locator(".flavor-card").first();
    await expect(first).toBeInViewport({ ratio: 0.99 });
    await first.locator(".drinks").click();
    await expectChoice(page, "Original");
  });

  test("desktop hover highlights the can and action without moving the card", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await waitForExperience(page);
    const card = page.locator(".flavor-card").last();
    await page.locator(".pin-spacer:has(> #flavors)").evaluate((pin) => {
      window.scrollTo({ top: pin.getBoundingClientRect().bottom + scrollY - innerHeight - 1, behavior: "instant" });
    });
    await expect(card).toBeInViewport({ ratio: 0.99 });
    await expect(card.getByText("Choose flavor")).toBeVisible();
    await expect(card.getByText("Tap to choose")).toBeHidden();
    await card.hover();
    await expect(card.locator(".drinks")).toHaveCSS("scale", "1.055");
    await expect(card.locator(".flavor-action")).toHaveCSS("background-color", "rgb(76, 186, 94)");
    await page.mouse.move(0, 0);
    await expect(card.locator(".drinks")).toHaveCSS("scale", "none");
  });

  test.describe("touch flavor cards", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
    test("tapping each flavor selects it with reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await waitForExperience(page);
      for (const name of flavors) {
        const link = page.getByRole("link", { name: "Choose " + name, exact: true });
        await expect(link.getByText("Tap to choose")).toBeVisible();
        await expect(link.getByText("Choose flavor")).toBeHidden();
        await link.getByText("Tap to choose").tap();
        await expectChoice(page, name);
      }
    });
  });

  test("desktop pin reaches the final can and caption", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await waitForExperience(page);
    const pin = page.locator(".pin-spacer:has(> #flavors)");
    await pin.evaluate((el) => window.scrollTo({
      top: window.scrollY + el.getBoundingClientRect().bottom - window.innerHeight - 1,
      behavior: "instant",
    }));
    const last = page.locator(".flavor-card").last();
    await expect(last).toBeInViewport({ ratio: 0.99 });
    await expect(last.locator("h3")).toHaveText("Ultra Paradise");
    await expect(last.locator(".flavor-bg")).toHaveCSS("opacity", "1");
  });

  test("flavors fit below the horizontal slider breakpoint", async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 800 });
    await waitForExperience(page);
    const card = page.locator(".flavor-card").first();
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeInViewport({ ratio: 0.99 });
  });

  test("the desktop shortcut selects the stage and the accent follows the can", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await waitForExperience(page);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Choose energy" }).click();
    await expect(page).toHaveURL(/#choose-energy$/);
    await expect(page.locator("#choose-energy")).toBeInViewport();
    for (const name of flavors) {
      const option = page.getByRole("button", { name: "Select " + name });
      await option.click();
      await expect(option).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".choose-energy-details h3")).toHaveText(name);
      await expect(page.locator(".choose-energy-copy h2")).toHaveText("Choose your energy.");
      await expect(page.locator(".choose-energy-kicker")).toHaveText("0" + (flavors.indexOf(name) + 1) + " / 05");
      // Both cans are present during the crossfade. Check the settled state.
      const stage = page.locator(".choose-energy-stage");
      await expect(stage.getByRole("img", { name, exact: true })).toHaveCSS("opacity", "1");
      await expect(stage.locator("img:visible")).toHaveCount(1);
      await expect.poll(() => option.evaluate((button) =>
        getComputedStyle(button).backgroundColor === getComputedStyle(button.closest("section").querySelector(".choose-energy-kicker")).color
      )).toBe(true);
    }
    await expect(page.locator(".choose-energy-next")).toHaveAttribute("href", "#pull-tab");
    await expect.poll(() => page.locator(".nav-progress").evaluate((line) => line.getBoundingClientRect().width)).toBeGreaterThan(0);
  });

  test("marquee can pause and motion preferences stop decorative movement", async ({ page }) => {
    await waitForExperience(page);
    const track = page.locator(".energy-band:not(.lineup-band) .band-track");
    const lineup = page.locator(".lineup-band .band-track");
    await page.getByRole("button", { name: "Pause flavor marquee" }).click();
    await expect(lineup).toHaveCSS("animation-play-state", "paused");
    await expect(track).toHaveCSS("animation-play-state", "running");
    await page.getByRole("button", { name: "Pause marquee" }).click();
    await expect(track).toHaveCSS("animation-play-state", "paused");
    await page.getByRole("button", { name: "Play marquee" }).click();
    await expect(track).toHaveCSS("animation-play-state", "running");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(track).toHaveCSS("animation-name", "none");
    await expect(lineup).toHaveCSS("animation-name", "none");
    await expect(page.locator(".wave-field")).toHaveCSS("transform", "none");
    await expect(page.locator(".hero-video")).not.toHaveAttribute("src");
    await expect(page.locator(".hero-video")).toHaveJSProperty("paused", true);
  });

  test("finder keeps zero sugar and announces an alternative for unsupported tastes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await waitForExperience(page);
    await page.getByRole("button", { name: "Help me choose" }).click();
    const finder = page.locator("#finder");
    const status = finder.getByRole("status");
    const tastes = ["Original", "Citrus", "Tropical fruit", "Kiwi & lime"];
    for (const sugar of ["Any", "Zero sugar"]) {
      await finder.getByRole("checkbox").setChecked(sugar === "Zero sugar");
      for (const taste of tastes) {
        await finder.locator("fieldset").getByText(taste, { exact: true }).click();
        const fallback = sugar === "Zero sugar" && ["Original", "Tropical fruit"].includes(taste);
        const expected = fallback ? "Zero Ultra" : flavors[[0, 1, 2, 4][tastes.indexOf(taste)]];
        await expect(status.locator("h3")).toHaveText(expected);
        await expect(status.locator("p")).toContainText(fallback ? "alternative" : "Your match");
        if (sugar === "Zero sugar") await expect(status.locator("div")).toContainText("Zero sugar");
        await expect(finder.locator(".featured img")).toHaveCSS("transition-duration", "0s");
      }
    }
  });

  test("Kevin Le opens his local clip and returns focus on Escape", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await waitForExperience(page);
    const kevin = page.getByRole("button", { name: /Open Kevin Le/ });
    await kevin.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator("iframe")).toHaveCount(0);
    await expect(dialog.locator("video")).toHaveJSProperty("paused", false);
    await expect.poll(() => dialog.locator("video").evaluate(video => video.currentSrc))
      .toMatch(/\/videos\/f7\.(webm|mp4)$/);
    await page.keyboard.press("Escape");
    await expect(kevin).toBeFocused();
  });

  for (const width of [390, 768, 1440]) {
    test.describe(`story and reviews at ${width}px`, () => {
      const touch = width < 1000;
      test.use({
        viewport: { width, height: width === 768 ? 1024 : touch ? 844 : 900 },
        hasTouch: touch,
      });

      test("hero shows the silent film and headline without product controls", async ({ page }) => {
        await waitForExperience(page);
        const hero = page.getByTestId("hero-section");
        const film = hero.locator("video");
        await expect(film).toHaveAttribute("src", "/videos/drift-snap.mp4");
        await expect(film).toHaveJSProperty("muted", true);
        await expect(film).toHaveJSProperty("paused", false);
        await expect(hero.locator("img, button, a")).toHaveCount(0);
        await expect(page.locator("#behind-the-drift")).toHaveCount(0);
        await expect(page.locator("#about")).toBeAttached();
        const intro = await hero.boundingBox();
        const story = await page.locator("#about").boundingBox();
        expect(Math.abs(story.y - intro.y - intro.height)).toBeLessThan(2);
        await expect(hero.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
      });

      test("finder displays five cans and transfers the selected flavor", async ({ page }) => {
        await waitForExperience(page);
        await page.getByRole("button", { name: "Help me choose" }).click();
        const finder = page.locator("#finder");
        await expect(finder.locator("img")).toHaveCount(5);
        await expect(finder.getByRole("radio")).toHaveCount(4);
        for (const label of await finder.locator("label").all()) {
          const box = await label.boundingBox();
          expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
        }
        if (touch) {
          await finder.getByText("Tropical fruit", { exact: true }).tap();
        } else {
          await finder.getByRole("radio", { name: "Original" }).focus();
          await page.keyboard.press("ArrowRight");
          await page.keyboard.press("ArrowRight");
        }
        await expect(finder.getByRole("status")).toContainText("Mango Loco");
        await expect(finder.locator(".match img")).toHaveAttribute("src", /pipeline-punch/);
        const pipeline = finder.getByRole("button", { name: "Preview Pipeline Punch" });
        await expect(finder.getByRole("button", { name: "Preview Original" })).toBeDisabled();
        if (touch) await pipeline.tap();
        else {
          await page.keyboard.press("Tab");
          await expect(finder.getByRole("checkbox")).toBeFocused();
          await page.keyboard.press("Tab");
          await expect(finder.getByRole("button", { name: "Preview Mango Loco" })).toBeFocused();
          await page.keyboard.press("Tab");
          await expect(pipeline).toBeFocused();
          await page.keyboard.press("Space");
        }
        await expect(pipeline).toHaveAttribute("aria-pressed", "true");
        await expect(finder.getByRole("status")).toContainText("Passion fruit");
        const action = finder.getByRole("link", { name: "Choose Pipeline Punch" });
        if (touch) await action.tap();
        else {
          await page.keyboard.press("Tab");
          await expect(action).toBeFocused();
          await page.keyboard.press("Enter");
        }
        await expectChoice(page, "Pipeline Punch");
        await expect(page.locator("#choose-energy")).toBeFocused();
      });

      test("new menu links select the matching flavor and notes", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await waitForExperience(page);
        await expect(page.locator(".choose-energy-option")).toHaveCount(5);
        const nav = page.getByTestId("site-nav");
        for (const [name, notes] of [
          ["Pipeline Punch", ["Passion fruit", "Orange", "Guava"]],
          ["Ultra Paradise", ["Kiwi", "Lime", "Hint of cucumber", "Zero sugar"]],
        ]) {
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          if (touch) await page.getByTestId("mobile-menu-toggle").click();
          const trigger = nav.getByRole("button", { name: "ENERGY DRINKS" });
          if (await trigger.getAttribute("aria-expanded") !== "true") await trigger.click();
          await nav.getByRole("link", { name, exact: true }).click();
          await expect(page.locator("#choose-energy")).toBeInViewport();
          await expect(page.locator(".choose-energy-details h3")).toHaveText(name);
          await expect(page.locator(".choose-energy-notes span")).toHaveText(notes);
          await expect(page.getByRole("button", { name: "Select " + name })).toHaveAttribute("aria-pressed", "true");
          await expect(page.locator(".choose-energy-stage img:visible")).toHaveAttribute("alt", name);
          await expect(nav.getByRole("link", { name, exact: true })).toBeHidden();
        }
      });

      test("headline bands are separate and every creator is reachable", async ({ page }) => {
        await waitForExperience(page);
        const helper = page.locator(".testimonial-helper");
        await expect(helper).toContainText(touch ? "Tap" : "Hover");
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        const undersized = await page.locator("a:visible, button:visible").evaluateAll(
          (controls) => controls.filter((node) => Math.min(node.offsetWidth, node.offsetHeight) < 44)
            .map((node) => node.getAttribute("aria-label") || node.textContent),
        );
        expect(undersized).toEqual([]);
        await expect(page.locator(".flavor-card h3")).toHaveText(flavors);
        await expect(page.locator(".first-text-split h2")).toHaveText("Explore 5");
        await expect(page.locator(".flavor-notes li")).toHaveCount(16);
        for (const card of await page.locator(".flavor-card").all()) {
          const can = await card.locator(".drinks").boundingBox();
          const name = await card.locator("h3").boundingBox();
          expect(can.y + can.height).toBeLessThan(name.y);
        }
        const [first, band, last] = await page.locator(".msg-wrapper > *").evaluateAll(
          (nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()),
        );
        expect(first.bottom).toBeLessThan(band.top);
        expect(band.bottom).toBeLessThan(last.top);
        expect(band.left).toBeGreaterThanOrEqual(0);
        expect(band.right).toBeLessThanOrEqual(width);
        await helper.scrollIntoViewIfNeeded();
        const cards = page.locator(".vd-card");
        await expect(cards).toHaveCount(7);
        for (const card of await cards.all()) {
          await card.click({ trial: true });
        }
        if (touch) {
          await expect(cards.first().locator(".testimonial-play-icon")).toHaveCSS("opacity", "1");
          await cards.first().tap();
          await expect(page.getByRole("dialog")).toBeVisible();
          await page.keyboard.press("Escape");
          await expect(cards.first()).toBeFocused();
        }
      });
    });
  }
});

test("the short brand message leads straight to flavors", async ({ page }) => {
  await waitForExperience(page);
  await page.locator(".message-next-link").press("Enter");
  await expect(page).toHaveURL(/#flavors$/);
  await expect(page.locator("#flavors")).toBeInViewport();
});

test("scrolling leaves the film without a second pinned claw", async ({ page }) => {
  await waitForExperience(page);
  await page.evaluate(() => window.scrollTo({ top: innerHeight, behavior: "instant" }));
  await expect(page.locator("#about")).toBeInViewport();
  await expect(page.locator(".hero-copy")).not.toBeInViewport();
  await expect(page.locator(".claw-transition")).toHaveCount(0);
});

for (const [width, height] of [[390, 844], [1280, 720]]) {
  test("flavor selection keeps the pull action in view at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await waitForExperience(page);
    const chooser = page.locator("#choose-energy");
    await chooser.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
    for (const name of flavors) {
      await chooser.getByRole("button", { name: "Select " + name, exact: true }).click();
      await expect(chooser.locator(".choose-energy-next")).toBeInViewport({ ratio: 1 });
      await expect(chooser).toHaveJSProperty("scrollTop", 0);
    }
  });
}

test("the footer claw reveals progressively as it enters the viewport", async ({ page }) => {
  await waitForExperience(page);
  const finale = page.locator(".finale");
  await finale.evaluate(el => {
    const offset = innerHeight * 0.775 - el.offsetHeight / 4;
    scrollBy({ top: el.getBoundingClientRect().top - offset, behavior: "instant" });
  });
  await expect.poll(() => page.locator(".finale-claw").evaluate(el => {
    const clip = getComputedStyle(el).clipPath;
    const bottom = parseFloat(clip.split(" ")[2]);
    return bottom > 10 && bottom < 90;
  })).toBe(true);
});

test("open by keyboard, reset and change the selected flavor", async ({ page }) => {
  await waitForExperience(page);
  await page.getByRole("button", { name: "Select Pipeline Punch" }).click();
  const button = page.locator(".tab-handle");
  const title = page.locator("#pull-title");
  const before = await title.evaluate(el => el.offsetHeight);
  await button.press("Space");
  await expect(title).toHaveAccessibleName(/beast unleashed/i);
  expect(await title.evaluate(el => el.offsetHeight)).toBe(before);
  await expect(page.locator("#pull-tab [role=status]")).toHaveText("Pipeline Punch opened");
  await expect(page.locator(".opened-can")).toHaveCSS("opacity", "1");
  await button.press("Enter");
  await expect(title).toHaveAccessibleName(/pull the tab/i);
  await expect(page.locator(".opened-can")).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "Select Mango Loco" }).click();
  await expect(button).toHaveAccessibleName("Open Mango Loco");
});

test.describe("touch reveal", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("a short pull cancels, a full pull opens, and a tap resets", async ({ page }) => {
    await waitForExperience(page);
    const button = page.locator(".tab-handle");
    await button.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const box = await button.boundingBox();
    const client = await page.context().newCDPSession(page);
    const pull = async distance => {
      const x = box.x + box.width / 2;
      const y = box.y + box.height * 0.75;
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - distance }] });
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await pull(18);
    await expect(button).toHaveAttribute("data-open", "false");
    await pull(90);
    await expect(page.locator(".opened-can")).toHaveCSS("opacity", "1");
    await button.tap();
    await expect(button).toHaveAttribute("data-open", "false");
    await button.tap();
    await expect(button).toHaveAttribute("data-open", "true");
  });

  test("selected accent carries through reviews and footer without motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await waitForExperience(page);
    await expect(page.locator(".soda-spray")).toHaveCount(0);
    await expect(page.locator(".finale-claw")).toHaveCSS("clip-path", "none");
    for (const name of flavors) {
      await page.getByRole("button", { name: "Select " + name, exact: true }).tap();
      const accent = await page.locator(".scene-label").evaluate(el => getComputedStyle(el).color);
      await expect(page.locator(".flavor-theme .energy-band")).toHaveCSS("background-color", accent);
      await expect(page.locator(".sec-title")).toHaveCSS("color", accent);
      await expect(page.locator(".finale em")).toHaveCSS("color", accent);
      await expect(page.locator('.finale a[href="#top"]')).toHaveCSS("border-top-color", accent);
    }
  });

  test("tap reveals the pick without requiring a hold or motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await waitForExperience(page);
    await expect(page.locator("#about h2")).toBeVisible();
    for (const name of flavors) {
      await page.getByRole("button", { name: "Select " + name, exact: true }).tap();
      await page.locator(".choose-energy-next").tap();
      const button = page.locator(".tab-handle");
      await button.tap();
      await expect(page.locator(".opened-can")).toHaveCSS("opacity", "1");
      await expect(page.locator("#pull-tab [role=status]")).toHaveText(name + " opened");
    }
  });
});

test("the intro can be skipped while a critical image is pending", async ({ page }) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route("**/images/monster-energy-logo.webp", async route => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".intro-reel")).toHaveAttribute("src", "/videos/claw-motion.mp4");
    await expect(page.getByTestId("app-shell")).toHaveJSProperty("inert", true);
    await page.getByRole("button", { name: /Skip intro/i }).press("Enter");
    await expect(page.locator(".preloader")).toHaveCount(0);
    await expect(page.getByTestId("app-shell")).toHaveJSProperty("inert", false);
    await expect(page.locator(".hero-video")).toHaveJSProperty("paused", false);
  } finally {
    release();
  }
});

test("reduced motion bypasses the intro shots and keeps the film paused", async ({ page }) => {
  const shots = [];
  page.on("request", request => {
    if (request.url().includes("/images/world/") || request.url().endsWith("/videos/claw-motion.mp4")) shots.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waitForExperience(page);
  await expect(page.locator(".hero-video")).toHaveJSProperty("paused", true);
  expect(shots).toEqual([]);
});

test("product journey has working links and returns to the film", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waitForExperience(page);
  await expect(page.locator("footer")).toBeAttached();
  await expect(page.locator("#world, #energy-build, #energy-profile")).toHaveCount(0);
  expect(await page.locator("section[id]").evaluateAll(nodes => nodes.map(n => n.id)))
    .toEqual(["top", "about", "flavors", "choose-energy", "pull-tab", "testimonials"]);
  expect(await page.locator('a[href^="#"]').evaluateAll(links =>
    links.map(a => a.hash).filter(hash => !document.getElementById(hash.slice(1)))
  )).toEqual([]);
  await page.locator(".pull-next").press("Enter");
  await expect(page.locator("#testimonials")).toBeInViewport();
  await page.getByRole("button", { name: "Next review" }).press("Enter");
  await expect.poll(() => page.locator(".pin-box").evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await page.locator('footer a[href="#top"]').press("Enter");
  await expect(page.locator("#top")).toBeFocused();
});

test("the default silent claw reel opens directly onto the playing hero", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const intro = page.locator(".intro-reel");
  await expect(intro).toHaveJSProperty("muted", true);
  await expect(intro).toHaveCSS("clip-path", "none");
  await expect(page.locator(".intro-frames")).toHaveCSS("background-image", "none");
  await expect(page.locator(".intro-claw")).toHaveCount(0);
  await expect.poll(() => intro.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await expect(page.locator(".intro-cut img")).toHaveCount(0);
  const hero = page.locator(".hero-video");
  await expect(hero).toHaveJSProperty("paused", false);
  await expect(page.locator(".preloader")).toHaveCount(0);
  await expect(hero).toHaveAttribute("src", "/videos/drift-snap.mp4");
  await expect.poll(() => hero.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await expect(page.locator(".hero-copy")).toHaveCSS("opacity", "1");
  await expect(page.locator(".hero-copy h1")).toHaveCSS("opacity", "1");
});

test("offscreen reviews wait for scroll and the hero resumes in place", async ({ page }) => {
  await waitForExperience(page);
  const hero = page.locator(".hero-video");
  const posters = page.locator(".vd-card video[poster]");
  await expect(posters).toHaveCount(0);
  await expect.poll(() => hero.evaluate(video => video.currentTime)).toBeGreaterThan(0);
  await page.locator("#testimonials").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await expect(posters).toHaveCount(7);
  await expect(hero).toHaveJSProperty("paused", true);
  const position = await hero.evaluate(video => video.currentTime);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(hero).toHaveJSProperty("paused", false);
  await expect.poll(() => hero.evaluate(video => video.currentTime)).toBeGreaterThan(position);
});

test("the reel gets priority and a stalled clip cannot block the hero", async ({ page }) => {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/videos/claw-motion.mp4", async route => {
    await pending;
    await route.abort();
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".intro-reel")).toBeAttached();
    await expect(page.locator(".hero-video")).not.toHaveAttribute("src");
    await expect(page.locator(".intro-title span")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)", { timeout: 2000 });
    await expect(page.getByRole("button", { name: /skip intro/i })).toBeVisible();
    await expect(page.locator(".preloader")).toHaveCount(0);
    await expect(page.locator(".hero-video")).toHaveJSProperty("paused", false);
  } finally {
    release();
  }
});

test("Help me choose is optional and returns focus on Escape", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waitForExperience(page);
  const trigger = page.getByRole("button", { name: "Help me choose" });
  const dialog = page.locator("#finder");
  await expect(dialog).toBeHidden();
  await trigger.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
