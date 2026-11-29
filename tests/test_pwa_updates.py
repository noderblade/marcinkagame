"""Exercise real service worker upgrades at a stable URL in Chromium."""
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import sys
import tempfile
import threading
import unittest
from urllib.parse import urlsplit

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sync_playwright = None

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build
from media import Cartridge


class ReleaseHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        self.directory = str(self.server.release)
        path = urlsplit(self.path).path
        self.server.requests.append(self.path)
        if path == self.server.corrupt:
            body = b"Partial deployment"
            self.send_response(200)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "public, max-age=31536000")
        super().end_headers()

    def log_message(self, *args):
        pass


@unittest.skipUnless(sync_playwright, "Install Playwright to run the browser tests")
class PwaUpdateTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        playwright = sync_playwright().start()
        cls.addClassCleanup(playwright.stop)
        executable = Path(os.environ.get("MARCINKA_CHROMIUM", playwright.chromium.executable_path))
        if not executable.is_file():
            raise unittest.SkipTest("Install Playwright Chromium or set MARCINKA_CHROMIUM")
        cls.browser = playwright.chromium.launch(executable_path=str(executable))
        cls.addClassCleanup(cls.browser.close)
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.first, cls.second, cls.new_media = (Path(tmp.name) / name for name in ("first", "second", "media"))
        media = build.build_cartridge(ROOT)
        common = build.common_fields(media, build.read_locales())
        template = build.read(build.SRC / "index.html")
        for index, root in enumerate((cls.first, cls.second, cls.new_media)):
            stage = root / "game"
            stage.mkdir(parents=True)
            if root == cls.new_media:
                image = (ROOT / "assets/art/interface/loading.webp").read_bytes()
                data = media.data + image
                digest = sha256(data).hexdigest()
                cls.new_pack = f"polana-{digest[:16]}.bin"
                media = Cartridge(data, cls.new_pack, digest,
                                  [*media.entries, ["test-picture", "image/webp", len(image)]])
            fields = {**common, "GAME": common["GAME"] + f"\n// Release {index}\n"}
            fields["MEDIA_INFO"] = build.compact(media.descriptor())
            build.write_web(stage, media, template, fields)
            # Distinct HTTP validators even when both builds finish in one second.
            for file in stage.iterdir():
                os.utime(file, (1700000000 + 60 * index,) * 2)

    def setUp(self):
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), ReleaseHandler)
        self.server.release, self.server.corrupt = self.first, None
        self.server.requests = []
        thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(self.server.shutdown)
        self.url = f"http://127.0.0.1:{self.server.server_port}/game/"
        self.context = self.browser.new_context(locale="pl-PL")
        self.addCleanup(self.context.close)
        self.context.add_init_script("""if (location.protocol === 'http:') {
            window.starts = Number(sessionStorage.starts || 0) + 1;
            sessionStorage.starts = starts;
            navigator.serviceWorker.addEventListener('message', event => {
                if (event.data?.type === 'marcinka:version') {
                    document.documentElement.dataset.controller = event.data.build;
                    document.documentElement.dataset.starts = starts;
                }
            });
        }""")

    def open_game(self, clock=False):
        page = self.context.new_page()
        if clock:
            page.clock.install()
        page.goto(self.url)
        page.locator('#offlineStatus[data-i18n="pwa.ready"]').wait_for()
        page.locator(f'html[data-controller="{page.evaluate("pwaBuild")}"]').wait_for(state="attached")
        self.assertEqual(page.evaluate("starts"), 1)
        return page

    def wait_for_upgrade(self, page, previous, starts=2):
        page.locator(f'html[data-starts="{starts}"]:not([data-controller="{previous}"])').wait_for(state="attached")
        page.locator('#offlineStatus[data-i18n="pwa.ready"]').wait_for()
        self.assertNotEqual(page.evaluate("pwaBuild"), previous)
        self.assertEqual(page.locator("html").get_attribute("data-controller"), page.evaluate("pwaBuild"))

    def test_periodic_check_updates_menu_and_reuses_offline_media(self):
        page = self.open_game(clock=True)
        old = page.evaluate("pwaBuild")
        page.locator(".topbar .language-select").select_option("en")
        self.server.release = self.second
        page.clock.fast_forward(5 * 60 * 1000)
        page.clock.run_for(300)
        self.wait_for_upgrade(page, old)
        self.assertEqual(page.evaluate("language"), "en")
        self.assertEqual(sum(urlsplit(r).path.endswith(".bin") for r in self.server.requests), 1)
        current = page.evaluate("pwaBuild")
        self.context.set_offline(True)
        page.reload()
        page.locator('#offlineStatus[data-i18n="pwa.ready"]').wait_for()
        self.assertEqual(page.evaluate("[pwaBuild, language, starts]"), [current, "en", 3])
        page.locator("#start").click()
        self.assertEqual(page.evaluate("mode"), "playing")

    def test_quiz_survives_another_tabs_update(self):
        menu = self.open_game()
        game = self.open_game()
        old = game.evaluate("pwaBuild")
        game.locator('#boardgrid [data-index="13"]').click()
        game.locator("#startChoice").click()
        game.evaluate("""() => {
            catchLibraryDigit({digit: 2, x: player.x}, 200);
            catchLibraryDigit({digit: 5, x: player.x}, 200);
        }""")
        question = game.evaluate("run.library.question")
        self.server.release = self.second
        menu.evaluate("window.dispatchEvent(new Event('focus'))")
        self.wait_for_upgrade(menu, old)
        game.locator(f'html[data-controller]:not([data-controller="{old}"])').wait_for(state="attached")
        self.assertEqual(game.evaluate("[pwaBuild, starts, run.library.question]"), [old, 1, question])
        if game.evaluate("mode") == "paused":
            game.locator("#dialog .primary").click()
        game.locator("[data-choice]").nth(question["options"].index(question["total"])).click()
        fact = game.evaluate("run.library.question.fact.id")
        self.assertEqual(game.evaluate("mode"), "libraryFeedback")
        game.locator("[data-library-pause]").click()
        self.assertEqual(game.evaluate("[pwaBuild, starts, mode]"), [old, 1, "paused"])
        game.locator("#dialog .dialogactions > button.quiet").click()
        self.wait_for_upgrade(game, old)
        self.assertEqual(game.evaluate("[mode, progress.best[13], progress.librarySeen]"),
                         ["menu", 10, [fact]])

    def test_incomplete_release_keeps_old_game_and_retries_on_reconnect(self):
        page = self.open_game()
        old = page.evaluate("pwaBuild")
        page.locator("#help").click()
        self.server.release = self.new_media
        self.server.corrupt = "/game/" + self.new_pack
        page.evaluate("""async () => {
            const reg = await navigator.serviceWorker.ready;
            reg.addEventListener('updatefound', () => {
                const candidate = reg.installing;
                candidate.addEventListener('statechange', () => {
                    if (candidate.state === 'redundant') document.documentElement.dataset.rejected = 'true';
                });
            }, {once: true});
            window.dispatchEvent(new Event('focus'));
        }""")
        page.locator("html[data-rejected]").wait_for(state="attached")
        self.assertEqual(page.evaluate("[pwaBuild, document.documentElement.dataset.controller, starts]"),
                         [old, old, 1])
        self.context.set_offline(True)
        page.reload()
        page.locator('#offlineStatus[data-i18n="pwa.ready"]').wait_for()
        self.assertEqual(page.evaluate("pwaBuild"), old)
        page.locator("#help").click()
        self.server.corrupt = None
        self.context.set_offline(False)
        page.locator(f'html[data-controller]:not([data-controller="{old}"])').wait_for(state="attached")
        self.assertEqual(page.evaluate("[starts, dialogName]"), [2, "help"])
        page.locator("#dialog .primary").click()
        self.wait_for_upgrade(page, old, starts=3)
        self.assertEqual(page.evaluate("packageInfo.file"), self.new_pack)
        self.assertEqual(self.server.requests.count("/game/" + self.new_pack), 2)
