import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../extension/src/content/download-link.js", import.meta.url), "utf8");
const context = { URL };
context.globalThis = context;
vm.runInNewContext(source, context);

const { isInterceptableDownload, isNexusDownloadStartPage } = context.SmartDownloadLinks;
const nexusPage = "https://www.nexusmods.com/phantombladezero/mods/61?tab=files&file_id=5887";

test("recognizes Nexus download-start pages", () => {
  assert.equal(isNexusDownloadStartPage(nexusPage), true);
  assert.equal(isNexusDownloadStartPage("https://www.nexusmods.com/phantombladezero/mods/61?tab=files"), false);
});

test("accepts downloads from the dedicated Nexus CDN", () => {
  assert.equal(isInterceptableDownload("https://supporter-files.nexus-cdn.com/file/5887", nexusPage), true);
});

test("accepts Nexus intermediate download links", () => {
  assert.equal(isInterceptableDownload("https://www.nexusmods.com/Core/Libs/Common/Widgets/DownloadPopUp?id=5887", nexusPage), true);
  assert.equal(isInterceptableDownload("https://www.nexusmods.com/phantombladezero/mods/61?file_id=5887", nexusPage), true);
});

test("rejects look-alike and unrelated CDN hosts", () => {
  assert.equal(isInterceptableDownload("https://supporter-files.nexus-cdn.com.evil.example/file/5887", nexusPage), false);
  assert.equal(isInterceptableDownload("https://downloads.example.com/file.zip", nexusPage), false);
});

test("does not trust Nexus CDN links from unrelated pages", () => {
  assert.equal(isInterceptableDownload("https://supporter-files.nexus-cdn.com/file/5887", "https://example.com/"), false);
});
