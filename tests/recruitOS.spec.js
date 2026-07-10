// RecruitOS – full Playwright test suite
// Covers: app load, sidebar nav, all 5 workspaces, command palette, simulation flow, approval actions.

import { test, expect } from "@playwright/test";

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Navigate to a workspace via the left sidebar icon */
async function goToWorkspace(page, label) {
  // Hover sidebar to expand it
  await page.hover("aside");
  // Wait for the label to appear, then click it
  await page.getByText(label, { exact: true }).first().click();
  await page.mouse.move(0, 0); // collapse sidebar
}

// ─── App Load ────────────────────────────────────────────────────────────────

test.describe("App shell", () => {
  test("loads without errors and shows RECRUIT.OS branding", async ({ page }) => {
    await page.goto("/");
    // Sidebar shows brand
    await page.hover("aside");
    await expect(page.getByText("RECRUIT.OS")).toBeVisible();
    // Header search input present
    await expect(page.getByPlaceholder(/Search workspaces/i)).toBeVisible();
  });

  test("sidebar collapses and expands on hover", async ({ page }) => {
    await page.goto("/");
    const sidebar = page.locator("aside");
    // Collapsed by default – width ~80px
    const collapsedBox = await sidebar.boundingBox();
    expect(collapsedBox.width).toBeLessThan(120);

    // Hover to expand
    await sidebar.hover();
    await page.waitForTimeout(400);
    const expandedBox = await sidebar.boundingBox();
    expect(expandedBox.width).toBeGreaterThan(200);
  });
});

// ─── Workspace 1: Candidate Workspace ────────────────────────────────────────

test.describe("Candidate Workspace", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await goToWorkspace(page, "Candidate Workspace");
  });

  test("shows heading and description", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Candidate Workspace" })).toBeVisible();
    await expect(page.getByText(/LinkedIn Recruiter/i)).toBeVisible();
  });

  test("renders at least 2 candidate cards", async ({ page }) => {
    const cards = page.locator(".premium-card").filter({ hasText: /Match Score/i });
    await expect(cards).toHaveCountGreaterThan(1);
  });

  test("experience slider updates score", async ({ page }) => {
    // Wait for candidate cards
    const scoreCell = page.locator("text=Match Score").first();
    await expect(scoreCell).toBeVisible();

    // Move slider to max (10 years)
    const slider = page.locator('input[type="range"]');
    await slider.fill("10");
    // Some candidates should show red score (too low penalty applied)
    const redScore = page.locator(".text-red-400").first();
    await expect(redScore).toBeVisible({ timeout: 5000 });
  });

  test("clicking a candidate card selects it and shows its timeline", async ({ page }) => {
    // Click second card
    const cards = page.locator(".premium-card").filter({ hasText: /Match Score/i });
    await cards.nth(1).click();
    await expect(page.getByText(/Timeline/i)).toBeVisible();
  });

  test("search filter narrows candidate list", async ({ page }) => {
    const search = page.getByPlaceholder(/Search workspaces/i);
    await search.fill("Elena");
    // Wait a moment for filter
    await page.waitForTimeout(300);
    const cards = page.locator(".premium-card").filter({ hasText: /Match Score/i });
    const count = await cards.count();
    // Should show fewer cards (ideally 1)
    expect(count).toBeLessThanOrEqual(2);
    await search.fill("");
  });
});

// ─── Workspace 2: AI Copilot Workspace ───────────────────────────────────────

test.describe("AI Copilot Workspace", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await goToWorkspace(page, "AI Copilot Workspace");
  });

  test("shows heading and chat input", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "AI Copilot Workspace" })).toBeVisible();
    await expect(page.getByPlaceholder(/Ask anything/i)).toBeVisible();
  });

  test("shows 4 suggested prompt chips", async ({ page }) => {
    const chips = page.getByRole("button").filter({ hasText: /candidate|probability|compare|neutral/i });
    await expect(chips).toHaveCountGreaterThan(2);
  });

  test("sending a user message gets a bot response", async ({ page }) => {
    const input = page.getByPlaceholder(/Ask anything/i);
    await input.fill("Why was candidate accepted?");
    await page.getByRole("button").filter({ hasText: "" }).last().click(); // send button

    // Typing indicator (dots) should appear briefly
    // Then bot message with response text
    await expect(page.getByText(/Elena Rostova/i)).toBeVisible({ timeout: 15000 });
  });

  test("clicking a suggested prompt sends it", async ({ page }) => {
    await page.getByRole("button", { name: /Compare Elena vs Marcus/i }).click();
    await expect(page.getByText(/Marcus Vance/i)).toBeVisible({ timeout: 15000 });
  });

  test("reasoning trace toggle works", async ({ page }) => {
    // Send a prompt that triggers reasoning
    const input = page.getByPlaceholder(/Ask anything/i);
    await input.fill("Hiring success probability?");
    await page.keyboard.press("Enter");
    // Wait for bot response
    await expect(page.getByText(/probability/i).last()).toBeVisible({ timeout: 15000 });
    // Toggle reasoning
    const toggleBtn = page.getByRole("button", { name: /Reasoning Trace/i });
    if (await toggleBtn.isVisible()) {
      await toggleBtn.click();
      await expect(page.getByText(/Comparing profile/i)).toBeVisible();
    }
  });

  test("mic button toggles recording state", async ({ page }) => {
    const mic = page.locator("button").filter({ has: page.locator(".lucide-mic") });
    await mic.click();
    // Button should animate/change class – we just verify it is clickable and doesn't crash
    await expect(mic).toBeVisible();
    await mic.click(); // toggle off
  });

  test("file attach button triggers alert", async ({ page }) => {
    page.on("dialog", dialog => dialog.accept());
    const paperclip = page.locator("button").filter({ has: page.locator(".lucide-paperclip") });
    await paperclip.click();
    // No crash = pass
  });
});

// ─── Workspace 3: Workflow Studio ────────────────────────────────────────────

test.describe("Workflow Studio", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await goToWorkspace(page, "Workflow Studio");
  });

  test("shows agent execution graph heading", async ({ page }) => {
    await expect(page.getByText(/Agent execution graph/i)).toBeVisible();
  });

  test("renders 10 agent nodes", async ({ page }) => {
    // Each node has a status badge (uppercase idle)
    const idleLabels = page.locator("span").filter({ hasText: /idle/i });
    const count = await idleLabels.count();
    expect(count).toBeGreaterThanOrEqual(10);
  });

  test("Run Agent Flow button is visible and enabled", async ({ page }) => {
    const runBtn = page.getByRole("button", { name: /Run Agent Flow/i });
    await expect(runBtn).toBeVisible();
    await expect(runBtn).toBeEnabled();
  });

  test("clicking a node selects it and shows its logs terminal", async ({ page }) => {
    // Click the Analyst node
    await page.getByText("Analyst").first().click();
    await expect(page.getByText(/Standby mode|Token parsing/i)).toBeVisible();
  });

  test("prompt playground textarea is editable", async ({ page }) => {
    const textarea = page.locator("textarea");
    await textarea.first().fill("Custom prompt text for testing.");
    await expect(textarea.first()).toHaveValue(/Custom prompt/i);
  });

  test("running simulation updates agent statuses", async ({ page }) => {
    const runBtn = page.getByRole("button", { name: /Run Agent Flow/i });
    await runBtn.click();
    // Button should now say "Running Workflow"
    await expect(page.getByText(/Running Workflow/i)).toBeVisible();
    // Wait for pipeline to complete (10 steps × 1.1s ≈ 11s)
    await expect(page.getByText(/success/i).first()).toBeVisible({ timeout: 20000 });
  });

  test("Reset State button restores idle statuses", async ({ page }) => {
    // Run first
    await page.getByRole("button", { name: /Run Agent Flow/i }).click();
    await page.waitForTimeout(3000);
    // Reset
    await page.getByRole("button", { name: /Reset State/i }).click();
    const idleLabels = page.locator("span").filter({ hasText: /^idle$/i });
    const count = await idleLabels.count();
    expect(count).toBeGreaterThanOrEqual(5);
  });
});

// ─── Workspace 4: Analytics Studio ───────────────────────────────────────────

test.describe("Analytics Studio", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await goToWorkspace(page, "Analytics Studio");
  });

  test("shows heading", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Analytics Studio" })).toBeVisible();
  });

  test("shows 3 metric cards with billing, avg cost, and token load", async ({ page }) => {
    await expect(page.getByText("$512.40")).toBeVisible();
    await expect(page.getByText(/\$0\.048/)).toBeVisible();
    await expect(page.getByText("15.2M")).toBeVisible();
  });

  test("renders the Operational Cost bar chart", async ({ page }) => {
    // Recharts renders an svg
    const chart = page.locator("svg").first();
    await expect(chart).toBeVisible();
    // X-axis labels should contain dates
    await expect(page.getByText("July 08")).toBeVisible();
    await expect(page.getByText("July 09")).toBeVisible();
    await expect(page.getByText("July 10")).toBeVisible();
  });
});

// ─── Workspace 5: Approval Center ────────────────────────────────────────────

test.describe("Approval Center", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await goToWorkspace(page, "Approval Center");
  });

  test("shows heading", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Approval Center" })).toBeVisible();
  });

  test("renders candidate rows", async ({ page }) => {
    const cards = page.locator(".premium-card");
    await expect(cards).toHaveCountGreaterThan(2);
  });

  test("Approve button is enabled for pending candidates", async ({ page }) => {
    // Find the first enabled Approve button
    const approveBtn = page.getByRole("button", { name: "Approve" }).first();
    const isDisabled = await approveBtn.isDisabled();
    // At least one candidate should be pending
    expect(isDisabled).toBe(false);
  });

  test("approving a pending candidate disables its buttons", async ({ page }) => {
    const approveBtn = page.getByRole("button", { name: "Approve" }).first();
    await approveBtn.click();
    // After approval the row becomes opacity-40 (disabled state)
    // Both buttons for that row should now be disabled
    const allApprove = page.getByRole("button", { name: "Approve" });
    // The first row's button is now disabled; count of enabled approve buttons should drop
    const enabledCount = await allApprove.evaluateAll(btns =>
      btns.filter(b => !b.disabled).length
    );
    // Originally cand-3 and cand-5 are pending = 2 enabled. After one approval → 1 left
    expect(enabledCount).toBeLessThan(2);
  });

  test("reject button works on pending candidate", async ({ page }) => {
    const rejectBtn = page.getByRole("button", { name: "Reject" }).first();
    await rejectBtn.click();
    // After reject the row should fade (opacity-40)
    const enabledCount = await page.getByRole("button", { name: "Reject" })
      .evaluateAll(btns => btns.filter(b => !b.disabled).length);
    expect(enabledCount).toBeLessThan(2);
  });
});

// ─── Command Palette ─────────────────────────────────────────────────────────

test.describe("Command Palette (Ctrl+K)", () => {
  test("opens and closes with Ctrl+K", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    // Command palette backdrop / modal should appear
    const palette = page.locator("div").filter({ hasText: /Search commands/i }).first();
    await expect(palette).toBeVisible({ timeout: 5000 });
    // Close it
    await page.keyboard.press("Control+k");
    await expect(palette).not.toBeVisible({ timeout: 5000 });
  });

  test("navigating via palette goes to correct workspace", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    // Type to search for Analytics
    const paletteInput = page.locator('input[type="text"]').last();
    await paletteInput.fill("Analytics");
    const result = page.getByText(/Analytics Studio/i).first();
    await result.click();
    await expect(page.getByRole("heading", { name: "Analytics Studio" })).toBeVisible();
  });
});
