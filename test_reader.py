"""Run with Playwright and a Chromium binary. Only synthetic text is used."""

import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
    errors, requests = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: requests.append(r.url) if r.url.startswith("http") else None,
    )
    page.goto(Path(__file__).with_name("index.html").resolve().as_uri())
    page.set_default_timeout(4000)

    def load(items):
        page.set_input_files(
            "#open",
            {
                "name": "qa.json",
                "mimeType": "application/json",
                "buffer": json.dumps(items).encode(),
            },
        )

    items = [
        dict(id=str(i), title=f"Mục {i}", text=f"  Mẫu {i}\nDòng hai  ")
        for i in range(228)
    ]
    items[0]["text"] = "Đất Mũi <test>"
    load(items)
    expect(page.locator("#parts button")).to_have_count(228)
    page.fill("#search", "dat mui")
    assert page.locator("#parts button").count() == 1
    assert not page.locator("#copy test").count()
    page.fill("#search", "")
    page.click("#next")
    page.fill("#role", "Người kể")
    page.fill("#note", "00:04 đọc lại")
    page.select_option("#status", "checked")
    with page.expect_download() as download:
        page.click("#export")
    report = json.loads(download.value.path().read_text())
    assert [i["text"] for i in report["parts"]] == [i["text"] for i in items]
    assert report["parts"][1]["status"] == "checked"
    load([items[0], items[0]])
    expect(page.locator("#message")).to_contain_text("Trùng mã")
    assert page.input_value("#note") == "00:04 đọc lại"
    page.on("dialog", lambda d: d.accept())
    load(report)
    expect(page.locator("#badge")).to_contain_text("1 / 228")
    page.click("#next")
    assert page.input_value("#role") == "Người kể"
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors and not requests, (errors, requests)
    browser.close()
    print(
        "PASS 228 synthetic parts, filtering, exact text, notes, roundtrip and invalid input"
    )
