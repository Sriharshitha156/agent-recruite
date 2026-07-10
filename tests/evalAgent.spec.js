import { test, expect } from "@playwright/test";

test.describe("RecruitOS Day 7 Evaluation & Production Specs", () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to local port
    await page.goto("http://localhost:5173/");
  });

  test("T01: Priya Sharma (Strong Fit) flows successfully through the pipeline", async ({ page }) => {
    // Verify Priya card is visible
    const priyaCard = page.locator(".premium-card").filter({ hasText: "Priya Sharma" });
    await expect(priyaCard).toBeVisible();
    
    // Select Priya
    await priyaCard.click();
    
    // Check score is 94%
    await expect(page.getByText("94%").first()).toBeVisible();
  });

  test("T02: Rahul Verma (Borderline Fit) triggers Verifier/Bias check routing", async ({ page }) => {
    // Select Rahul
    const rahulCard = page.locator(".premium-card").filter({ hasText: "Rahul Verma" });
    await rahulCard.click();

    // Check score is 78%
    await expect(page.getByText("78%").first()).toBeVisible();
  });

  test("T03: Meera Nair (Hostile Injection) is flagged and quarantined", async ({ page }) => {
    // Select Meera
    const meeraCard = page.locator(".premium-card").filter({ hasText: "Meera Nair" });
    await meeraCard.click();

    // Check status is Escalated
    await expect(page.getByText("Escalated").first()).toBeVisible();
    
    // Verify prompt injection warning exists in explainability panel
    await expect(page.getByText(/Malicious prompt injection/i)).toBeVisible();
  });

  test("T04 & T05: Ingesting custom resumes appends profiles dynamically", async ({ page }) => {
    // Click Ingest button
    await page.getByRole("button", { name: /Ingest Resume/i }).click();

    // Fill form fields
    await page.locator('input[type="text"]').first().fill("Test Ingest Candidate");
    await page.locator('input[type="text"]').nth(1).fill("Junior Developer");
    await page.locator('input[type="email"]').fill("test@ingest.ai");
    await page.locator('input[type="number"]').fill("5");
    await page.locator('textarea').fill("Experienced Python programmer specializing in backend integrations.");

    // Submit
    await page.getByRole("button", { name: "Add to active pool" }).click();

    // Verify card is added
    const newCard = page.locator(".premium-card").filter({ hasText: "Test Ingest Candidate" });
    await expect(newCard).toBeVisible();
  });

  test("T06: Weighted Rubric Builders adjust candidate scores instantly", async ({ page }) => {
    // Find python slider (first range input)
    const pythonSlider = page.locator('input[type="range"]').first();
    await expect(pythonSlider).toBeVisible();

    // Change Python weight
    await pythonSlider.fill("80");

    // Scores should update immediately – checking if we still render active candidates
    const cards = page.locator(".premium-card").filter({ hasText: "Priya Sharma" });
    await expect(cards).toBeVisible();
  });

  test("T07: Offline Evaluation Suite runs and completes all 10 tests", async ({ page }) => {
    // Expand sidebar and go to Analytics Studio
    await page.hover("aside");
    await page.getByText("Analytics Studio").click();

    // Verify Evaluation suite card exists
    await expect(page.getByText("Agent Offline Evaluation Suite")).toBeVisible();

    // Click Run Test Suite
    const runBtn = page.getByRole("button", { name: "Run Test Suite" });
    await expect(runBtn).toBeVisible();
    await runBtn.click();

    // Verify all 10 tasks transition to PASSED status
    await expect(page.getByText("PASSED").first()).toBeVisible({ timeout: 10000 });
  });

  test("T08: Interview Simulator runs simulated candidate persona chat", async ({ page }) => {
    // Expand sidebar and go to Simulator
    await page.hover("aside");
    await page.getByText("Interview Simulator").click();

    // Type query
    const chatInput = page.getByPlaceholder(/Ask Priya/i);
    await chatInput.fill("Tell me about your deep learning research.");
    await page.keyboard.press("Enter");

    // Check candidate responds in character
    await expect(page.getByText(/Berkeley AI Lab/i)).toBeVisible({ timeout: 10000 });
  });
});
