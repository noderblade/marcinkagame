"""Run the library round in a browser when Playwright and Chromium are available."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sync_playwright = None


ROOT = Path(__file__).resolve().parents[1]


def land_digit(page, digit, catch):
    """Choose a lane and run the regular fall, collision and miss logic to the floor."""
    page.evaluate("""([value, catchIt]) => {
        stopFrames();
        if (mode !== "playing" || fruits.length) throw Error("Expected an empty library floor");
        spawnFruit();
        const fruit = fruits[0];
        fruit.digit = value;
        player.target = null;
        player.x = catchIt ? fruit.dest : (fruit.dest < W / 2 ? W - 31 : 31);
        for (let frame = 0; frame < 400 && fruits.includes(fruit); frame++) update(1 / 60);
        if (fruits.includes(fruit)) throw Error("The digit never landed");
        drawScene();
    }""", [digit, catch])


@unittest.skipUnless(sync_playwright, "Install Playwright to run the browser test")
class LibraryRoundTest(unittest.TestCase):
    def test_play_past_eight_and_finish_on_last_heart(self):
        with sync_playwright() as browsers, tempfile.TemporaryDirectory() as tmp:
            executable = Path(os.environ.get("MARCINKA_CHROMIUM", browsers.chromium.executable_path))
            if not executable.is_file():
                self.skipTest("Install Playwright Chromium or set MARCINKA_CHROMIUM")
            subprocess.run([sys.executable, "scripts/build.py", "standalone", "--out", tmp],
                           cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
            browser = browsers.chromium.launch(executable_path=str(executable))
            context = browser.new_context(locale="pl-PL", offline=True)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.goto((Path(tmp) / "standalone/Marcinka.html").as_uri())
            page.locator('#boardgrid [data-index="13"]').click()
            page.evaluate("""() => {
                window.calls = [];
                const say = Sound.sayLibraryDigit;
                Sound.sayLibraryDigit = digit => {
                    const accepted = say(digit);
                    if (accepted) calls.push([digit, fruits[0].age]);
                    return accepted;
                };
            }""")
            page.locator("#startChoice").click()
            page.evaluate("() => stopFrames()")
            self.assertEqual(page.evaluate("run.library.hearts"), 5)
            expected_calls = []
            operations = []
            for turn in range(12):
                first, second = turn % 10, (turn + 3) % 10
                land_digit(page, first, True)
                expected_calls.append(first)
                if turn == 0:
                    land_digit(page, 9, False)
                    expected_calls.append(9)
                    self.assertEqual(page.evaluate("run.library.first"), first)
                land_digit(page, second, True)
                expected_calls.append(second)
                question = page.evaluate("run.library.question")
                operations.append(question["operation"])
                want_correct = turn % 2 == 0
                choice = next(i for i, v in enumerate(question["options"])
                              if (v == question["total"]) == want_correct)
                page.locator("[data-choice]").nth(choice).click()
                self.assertEqual(page.evaluate("run.library.hearts"), 4)
                self.assertEqual(page.evaluate('Boolean(run.library.question.fact)'), want_correct)
                page.locator("#dialog .primary").click()
                page.evaluate("() => stopFrames()")
                self.assertEqual(page.evaluate("mode"), "playing")
            self.assertEqual(operations.count("plus"), 6)
            self.assertEqual(page.locator("#collected").inner_text(), "12")
            for hearts in range(3, -1, -1):
                land_digit(page, 0, False)
                expected_calls.append(0)
                self.assertEqual(page.evaluate("run.library.hearts"), hearts)
                self.assertEqual(page.evaluate("mode"), "playing" if hearts else "celebrate")
            calls = page.evaluate("window.calls")
            self.assertEqual([value for value, _ in calls], expected_calls)
            self.assertTrue(all(0 <= age < .02 for _, age in calls))
            page.evaluate("() => { for(let i = 0; i < 130 && mode === 'celebrate'; i++) update(1 / 60); }")
            self.assertEqual(page.evaluate("mode"), "result")
            self.assertEqual(page.locator(".summaryscore strong").all_text_contents(), ["6", "6"])
            page.locator("#dialog .secondary").click()
            self.assertEqual(page.evaluate("[run.library.hearts, run.caught, progress.best[13]]"), [5, 0, 60])
            self.assertFalse(errors, errors)
            browser.close()
