// ==UserScript==
// @name         贝报 GIF 助手
// @namespace    https://www.bk0717.com/
// @version      1.6.14
// @description  B站直播回溯、视频框选录制与 GIF 编辑
// @author       贝极星周报
// @homepageURL  https://github.com/Bellaris-Weekly/bella-gif-helper
// @icon         https://i0.hdslb.com/bfs/garb/item/70de4619ce5e8a7b5bbe5c4124aa69353d8102e4.png
// @license      MIT (own code) + MPL-2.0 + GPL-2.0-only (runtime deps)
// @downloadURL  https://share.bellaris.fans/bella-gif-helper.user.js
// @updateURL    https://share.bellaris.fans/bella-gif-helper.user.js
// @match        https://www.bilibili.com/video/*
// @match        https://www.bilibili.com/list/*
// @match        https://www.bilibili.com/bangumi/play/*
// @match        https://www.bilibili.com/medialist/play/*
// @match        https://www.bilibili.com/cheese/play/*
// @match        https://live.bilibili.com/*
// @match        https://m.bilibili.com/video/*
// @match        https://studio.bk0717.com/*
// @resource     MODERN_PALETTE_MODULE https://share.bellaris.fans/dependencies/modern-palette@2.0.0/dist/index.mjs
// @resource     GIFENC_MODULE https://share.bellaris.fans/dependencies/gifenc@1.0.3/dist/gifenc.esm.js
// @resource     GIFSICLE_MODULE https://share.bellaris.fans/dependencies/gifsicle-wasm-browser@1.5.19/dist/gifsicle.min.js
// @resource     MEDIABUNNY_MODULE https://share.bellaris.fans/dependencies/mediabunny@1.55.3/+esm
// @grant        GM_getResourceText
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @connect      share.bellaris.fans
// @connect      bilivideo.com
// @grant        unsafeWindow
// @run-at       document-start
// ==/UserScript==

// 本脚本的自有代码以 MIT License 发布，全文见仓库根目录 LICENSE。
// 运行时会从 CDN 加载以下第三方组件，它们各自遵循其上游许可证，不适用 MIT；
// 完整声明与源码获取方式见仓库根目录 THIRD-PARTY-NOTICES.md。
// GIF 调色使用 modern-palette 2.0.0，编码使用 gifenc 1.0.3（均为 MIT License）。
// GIF 后压缩使用 Gifsicle WASM（Gifsicle GPL-2.0-only，经 gifsicle-wasm-browser 1.5.19 内嵌）。
// 媒体解复用与解码调度使用 Mediabunny 1.55.3（MPL-2.0 License）。

"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <define:__SCRIPT_METADATA__>
  var define_SCRIPT_METADATA_default;
  var init_define_SCRIPT_METADATA = __esm({
    "<define:__SCRIPT_METADATA__>"() {
      define_SCRIPT_METADATA_default = { version: "1.6.14", updateURL: "https://share.bellaris.fans/bella-gif-helper.user.js", downloadURL: "https://share.bellaris.fans/bella-gif-helper.user.js" };
    }
  });

  // src/update-check.js
  var require_update_check = __commonJS({
    "src/update-check.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      function parseVersion(version) {
        const match = /^(\d+(?:\.\d+)*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(version);
        if (!match) throw new Error("无效版本号");
        return { core: match[1].split(".").map(BigInt), pre: match[2]?.split(".") || [] };
      }
      function compareVersions(left, right) {
        const a = parseVersion(left);
        const b = parseVersion(right);
        for (let i = 0; i < Math.max(a.core.length, b.core.length); i += 1) {
          const x = a.core[i] ?? 0n;
          const y = b.core[i] ?? 0n;
          if (x !== y) return x > y ? 1 : -1;
        }
        if (!a.pre.length || !b.pre.length) return Math.sign(b.pre.length) - Math.sign(a.pre.length);
        for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i += 1) {
          const x = a.pre[i];
          const y = b.pre[i];
          if (x === y) continue;
          if (x === void 0) return -1;
          if (y === void 0) return 1;
          const nx = /^\d+$/.test(x);
          const ny = /^\d+$/.test(y);
          if (nx && ny) {
            if (BigInt(x) !== BigInt(y)) return BigInt(x) > BigInt(y) ? 1 : -1;
            continue;
          }
          if (nx !== ny) return nx ? -1 : 1;
          return x > y ? 1 : -1;
        }
        return 0;
      }
      function readRemoteVersion(source) {
        const header = /^\s*\/\/ ==UserScript==\s*\r?\n([\s\S]*?)^\/\/ ==\/UserScript==/m.exec(source);
        const version = header?.[1].match(/^\/\/\s*@version\s+(\S+)\s*$/m)?.[1];
        if (!version) throw new Error("更新响应缺少版本号");
        parseVersion(version);
        return version;
      }
      function bindVersionButton({ button, version, updateUrl, downloadUrl, request, openTab }) {
        let latest = null;
        let checking = false;
        function render(message = "") {
          button.textContent = `v${version}`;
          button.classList.toggle("update-available", latest !== null);
          button.setAttribute("aria-busy", String(checking));
          button.title = latest ? `发现新版本 v${latest}，点击更新（在安装页确认后刷新本页）` : message || `当前版本 v${version}，点击检查更新`;
          button.setAttribute("aria-label", button.title);
        }
        function check() {
          if (checking) return;
          checking = true;
          render("正在检查更新…");
          function fail() {
            checking = false;
            render("检查失败，点击重试");
          }
          try {
            request({
              method: "GET",
              url: `${updateUrl}${updateUrl.includes("?") ? "&" : "?"}_check=${Date.now()}`,
              anonymous: true,
              timeout: 15e3,
              onload(response) {
                try {
                  if (response.status !== 200) throw new Error("更新请求失败");
                  const remote = readRemoteVersion(response.responseText);
                  latest = compareVersions(remote, version) > 0 ? remote : null;
                  checking = false;
                  render("已是最新版本，点击重新检查");
                } catch (_) {
                  fail();
                }
              },
              onerror: fail,
              ontimeout: fail,
              onabort: fail
            });
          } catch (_) {
            fail();
          }
        }
        button.addEventListener("click", () => {
          if (latest) {
            try {
              openTab(downloadUrl, { active: true, insert: true });
            } catch (_) {
              button.title = "无法打开更新页，请重试";
              button.setAttribute("aria-label", button.title);
            }
          } else check();
        });
        render();
        check();
      }
      module.exports = { compareVersions, readRemoteVersion, bindVersionButton };
    }
  });

  // src/live-screenshot.js
  var require_live_screenshot = __commonJS({
    "src/live-screenshot.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var FEEDBACK_SELECTOR = ".web-player-icon-feedback, .bpx-player-top-issue";
      var INSTALLED_ATTRIBUTE = "data-bella-live-screenshot-installed";
      var SCREENSHOT_LABEL = "截图";
      var CAMERA_ICON = '<svg data-bella-screenshot-icon viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="display:block;margin:8px;pointer-events:none;filter:drop-shadow(0 1px 2px #000a)"><path fill="white" fill-rule="evenodd" d="M8 5l1.5-2h5L16 5h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M12 8a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9z"/></svg>';
      function findScreenshotVideo(control, selectVideo) {
        for (let parent = control.parentElement; parent && parent !== control.ownerDocument?.body; parent = parent.parentElement) {
          if (parent.querySelector("video")) return selectVideo(parent);
        }
        return null;
      }
      function captureImageSourcePng(source, rootDocument, crop = null) {
        const fullWidth = source?.videoWidth || source?.width || 0;
        const fullHeight = source?.videoHeight || source?.height || 0;
        if (!source || !fullWidth || !fullHeight) {
          return Promise.reject(new Error("暂无画面，请稍后重试"));
        }
        return new Promise((resolve, reject) => {
          const sx = crop ? Math.min(fullWidth - 1, Math.max(0, Math.round(crop.x * fullWidth))) : 0;
          const sy = crop ? Math.min(fullHeight - 1, Math.max(0, Math.round(crop.y * fullHeight))) : 0;
          const sw = crop ? Math.max(1, Math.min(fullWidth - sx, Math.round(crop.w * fullWidth))) : fullWidth;
          const sh = crop ? Math.max(1, Math.min(fullHeight - sy, Math.round(crop.h * fullHeight))) : fullHeight;
          const canvas = rootDocument.createElement("canvas");
          canvas.width = sw;
          canvas.height = sh;
          const context = canvas.getContext("2d", { alpha: false });
          if (!context) {
            canvas.width = canvas.height = 0;
            throw new Error("截图失败，请重试");
          }
          try {
            if (crop) context.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
            else context.drawImage(source, 0, 0, sw, sh);
            canvas.toBlob((blob) => {
              canvas.width = canvas.height = 0;
              if (blob) resolve(blob);
              else reject(new Error("截图失败，请重试"));
            }, "image/png");
          } catch (error) {
            canvas.width = canvas.height = 0;
            throw error;
          }
        });
      }
      function captureVideoPng(video, rootDocument, crop = null) {
        if (!video || video.readyState < 2 || video.seeking || !video.videoWidth || !video.videoHeight) {
          return Promise.reject(new Error("暂无画面，请稍后重试"));
        }
        return captureImageSourcePng(video, rootDocument, crop);
      }
      function formatScreenshotFileName(date, identity) {
        const pad = (value, length = 2) => String(value).padStart(length, "0");
        const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}_${pad(date.getMilliseconds(), 3)}`;
        const raw = String(identity.videoId || identity.streamerName || identity.roomId || "直播间");
        const source = raw.replace(/[\u0000-\u001f<>:"/\\|?*]+/g, "_").replace(/\s+/g, "_").replace(/_+/g, "_").replace(/^[_.]+|[_.]+$/g, "") || "直播间";
        return `${source}_${stamp}.png`;
      }
      function installLiveScreenshot({ rootDocument, selectVideo, getIdentity, download }) {
        const root = rootDocument.documentElement;
        if (root.hasAttribute(INSTALLED_ATTRIBUTE)) return false;
        root.setAttribute(INSTALLED_ATTRIBUTE, "");
        const view = rootDocument.defaultView;
        const controls = /* @__PURE__ */ new WeakSet();
        let notice = null;
        let noticeTimer = null;
        const clearNotice = () => {
          notice?.remove();
          notice = null;
          view.clearTimeout(noticeTimer);
        };
        const showNotice = (control, message) => {
          if (!control.isConnected) return;
          clearNotice();
          notice = rootDocument.createElement("div");
          notice.setAttribute("role", "status");
          notice.textContent = message;
          notice.style.cssText = "position:absolute;top:44px;right:12px;z-index:101;max-width:calc(100% - 24px);padding:8px 12px;border-radius:6px;background:#000c;color:#fff;font:13px/1.5 sans-serif;pointer-events:none;";
          control.parentElement.appendChild(notice);
          noticeTimer = view.setTimeout(clearNotice, 3500);
        };
        const enhance = (control) => {
          const isVideoControl = control.matches(".bpx-player-top-issue");
          const slot = isVideoControl ? control.querySelector(".bpx-player-top-issue-icon") : control;
          if (!slot) return;
          if (slot.childElementCount !== 1 || !slot.firstElementChild.hasAttribute("data-bella-screenshot-icon")) {
            slot.innerHTML = CAMERA_ICON;
            if (isVideoControl) {
              const icon = slot.firstElementChild;
              icon.style.margin = "0 auto";
              icon.style.width = icon.style.height = "100%";
            }
          }
          control.title = SCREENSHOT_LABEL;
          control.setAttribute("aria-label", SCREENSHOT_LABEL);
          control.setAttribute("role", "button");
          control.tabIndex = 0;
          if (controls.has(control)) return;
          controls.add(control);
          if (isVideoControl) {
            control.addEventListener("mouseenter", (event) => event.stopImmediatePropagation(), true);
          }
          let busy = false;
          const capture = async (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (busy) return;
            clearNotice();
            busy = true;
            control.setAttribute("aria-busy", "true");
            try {
              const video = findScreenshotVideo(control, selectVideo);
              const fileName = formatScreenshotFileName(/* @__PURE__ */ new Date(), getIdentity());
              const blob = await captureVideoPng(video, rootDocument);
              download(blob, fileName);
            } catch (error) {
              showNotice(control, error.name === "SecurityError" ? "浏览器不允许截图" : error.message);
            } finally {
              busy = false;
              control.removeAttribute("aria-busy");
            }
          };
          control.addEventListener("click", capture, true);
          control.addEventListener("dblclick", (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
          }, true);
          control.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            if (event.repeat) {
              event.preventDefault();
              event.stopImmediatePropagation();
              return;
            }
            capture(event);
          }, true);
        };
        const scan = (root2) => {
          if (root2.nodeType !== 1) return;
          if (root2.matches(FEEDBACK_SELECTOR)) enhance(root2);
          root2.querySelectorAll(FEEDBACK_SELECTOR).forEach(enhance);
        };
        const observer = new view.MutationObserver((records) => {
          for (const record of records) {
            const control = record.target.closest?.(FEEDBACK_SELECTOR);
            if (control) enhance(control);
            record.addedNodes.forEach(scan);
          }
        });
        observer.observe(rootDocument.documentElement, { childList: true, subtree: true });
        scan(rootDocument.documentElement);
        return true;
      }
      module.exports = { captureImageSourcePng, captureVideoPng, findScreenshotVideo, formatScreenshotFileName, installLiveScreenshot };
    }
  });

  // src/screenshot-shortcut.js
  var require_screenshot_shortcut = __commonJS({
    "src/screenshot-shortcut.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var SCREENSHOT_PREF_KEY = "bellaScreenshotShortcutV1";
      var CONFIG = "data-bella-screenshot-shortcut-v1";
      var OWNER = "data-bella-screenshot-keys-v1";
      var CHANGE = "bella-screenshot-shortcut-change-v1";
      var ACTION = "data-bella-shortcut-action-";
      var CHANNEL = "bella-screenshot-shortcut-v1";
      var DEFAULT_SCREENSHOT_SHORTCUT = Object.freeze({
        code: "KeyP",
        ctrlKey: false,
        altKey: false,
        shiftKey: false,
        metaKey: false
      });
      function normalizeScreenshotShortcut(value) {
        if (typeof value?.code !== "string" || !value.code || value.code.length > 40 || /^(Control|Alt|Shift|Meta|OS|Fn)(Left|Right)?$/.test(value.code) || ["Escape", "Unidentified"].includes(value.code))
          return null;
        return Object.fromEntries(
          ["code", "ctrlKey", "altKey", "shiftKey", "metaKey"].map((key) => [
            key,
            key === "code" ? value.code : Boolean(value[key])
          ])
        );
      }
      function sameShortcut(left, right) {
        return Boolean(
          left && right && ["code", "ctrlKey", "altKey", "shiftKey", "metaKey"].every((key) => left[key] === right[key])
        );
      }
      function readRecord(value) {
        try {
          const parsed = typeof value === "string" ? JSON.parse(value) : value;
          const shortcut = normalizeScreenshotShortcut(parsed?.shortcut);
          if (!shortcut || !Number.isSafeInteger(parsed.updatedAt) || parsed.updatedAt < 0 || typeof parsed.source !== "string" || parsed.source.length > 80)
            return null;
          return { shortcut, updatedAt: parsed.updatedAt, source: parsed.source };
        } catch (_) {
          return null;
        }
      }
      function newer(left, right) {
        return left && (!right || left.updatedAt > right.updatedAt || left.updatedAt === right.updatedAt && left.source > right.source);
      }
      function createScreenshotShortcut({ document: doc, clientId, read = () => null, write = () => {
      } }) {
        const view = doc.defaultView;
        const root = doc.documentElement;
        const listeners = /* @__PURE__ */ new Set();
        let record = { shortcut: DEFAULT_SCREENSHOT_SHORTCUT, updatedAt: 0, source: "" };
        const persist = () => {
          if (!record.updatedAt) return;
          try {
            write(record);
          } catch (_) {
          }
          try {
            view.localStorage.setItem(SCREENSHOT_PREF_KEY, JSON.stringify(record));
          } catch (_) {
          }
        };
        const accept = (next) => {
          if (!newer(next, record)) return false;
          record = next;
          persist();
          listeners.forEach((listener) => listener(record.shortcut));
          return true;
        };
        const publish = (next) => {
          if (!accept(next)) return;
          root.setAttribute(CONFIG, JSON.stringify(record));
          root.dispatchEvent(new view.Event(CHANGE));
        };
        const receive = () => accept(readRecord(root.getAttribute(CONFIG)));
        root.addEventListener(CHANGE, receive);
        let initial = readRecord(root.getAttribute(CONFIG));
        try {
          const saved = readRecord(read());
          if (newer(saved, initial)) initial = saved;
        } catch (_) {
        }
        try {
          const saved = readRecord(view.localStorage.getItem(SCREENSHOT_PREF_KEY));
          if (newer(saved, initial)) initial = saved;
        } catch (_) {
        }
        accept(initial);
        root.setAttribute(CONFIG, JSON.stringify(record));
        root.dispatchEvent(new view.Event(CHANGE));
        const conflicts = (value, except = "screenshot") => {
          if (except !== "screenshot" && sameShortcut(value, record.shortcut)) return true;
          return root.getAttributeNames().filter((name) => name.startsWith(ACTION) && name !== ACTION + except).some((name) => {
            try {
              return sameShortcut(value, JSON.parse(root.getAttribute(name)));
            } catch (_) {
              return false;
            }
          });
        };
        const api = {
          get: () => record.shortcut,
          set(value) {
            const shortcut = normalizeScreenshotShortcut(value);
            if (!shortcut || conflicts(shortcut)) return false;
            let saved = null;
            try {
              saved = readRecord(view.localStorage.getItem(SCREENSHOT_PREF_KEY));
            } catch (_) {
            }
            publish({
              shortcut,
              updatedAt: Math.max(Date.now(), record.updatedAt + 1, (saved?.updatedAt || 0) + 1),
              source: clientId
            });
            return true;
          },
          conflicts,
          registerAction(name, value) {
            const shortcut = normalizeScreenshotShortcut(value);
            if (shortcut) root.setAttribute(ACTION + name, JSON.stringify(shortcut));
          },
          subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
          }
        };
        if (root.hasAttribute(OWNER)) return api;
        root.setAttribute(OWNER, "");
        const childFrames = /* @__PURE__ */ new Set();
        const frameOrigin = (frame) => {
          try {
            return new view.URL(frame.src, doc.baseURI).origin;
          } catch (_) {
            return "";
          }
        };
        const allowedOrigin = (origin) => {
          if (origin === view.location.origin && origin !== "null") return true;
          try {
            const url = new view.URL(origin);
            return url.protocol === "https:" && ["www.bilibili.com", "live.bilibili.com"].includes(url.hostname);
          } catch (_) {
            return false;
          }
        };
        const send = (target, origin, type, extra = {}) => {
          if (target && allowedOrigin(origin)) target.postMessage({ channel: CHANNEL, type, ...extra }, origin);
        };
        let parentOrigin = "";
        try {
          parentOrigin = new view.URL(doc.referrer).origin;
        } catch (_) {
        }
        try {
          if (view.parent !== view) parentOrigin = view.parent.location.origin;
        } catch (_) {
        }
        const relay = () => {
          if (view.parent !== view) send(view.parent, parentOrigin, "config", { record });
          for (const frame of childFrames) {
            if (!frame.isConnected) childFrames.delete(frame);
            else send(frame.contentWindow, frameOrigin(frame), "config", { record });
          }
        };
        root.addEventListener(CHANGE, relay);
        const visibleArea = (element) => {
          const rect = element.getBoundingClientRect();
          const style = view.getComputedStyle(element);
          return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || 1) > 0 ? rect.width * rect.height : 0;
        };
        const players = () => [...doc.querySelectorAll(".web-player-icon-feedback, .bpx-player-top-issue")].filter((control) => control.querySelector("[data-bella-screenshot-icon]")).map((control) => {
          for (let parent = control.parentElement; parent && parent !== doc.body; parent = parent.parentElement) {
            const videos = [...parent.querySelectorAll("video")];
            if (videos.length) {
              const video = videos.sort((a, b) => visibleArea(b) - visibleArea(a))[0];
              return { control, video, area: visibleArea(video) };
            }
          }
          return null;
        }).filter((player) => player && player.area > 0);
        let activeControl = null;
        const trackPlayer = (event) => {
          const target = event.composedPath?.()[0] || event.target;
          const player = players().find((item) => {
            for (let parent = item.control.parentElement; parent && parent !== doc.body; parent = parent.parentElement) {
              if (parent.contains(item.video)) return target?.nodeType && parent.contains(target);
            }
            return false;
          });
          if (player) activeControl = player.control;
        };
        doc.addEventListener("pointerdown", trackPlayer, true);
        doc.addEventListener("focusin", trackPlayer, true);
        const chooseTarget = () => {
          const full = doc.fullscreenElement || doc.webkitFullscreenElement;
          const candidates = [
            ...players().map((player) => ({ ...player, element: player.video })),
            ...[...childFrames].filter((frame) => frame.isConnected && visibleArea(frame) > 0).map((frame) => ({ frame, element: frame, area: visibleArea(frame) }))
          ];
          if (full)
            return candidates.filter((item) => full === item.element || full.contains(item.element)).sort((a, b) => b.area - a.area)[0];
          return candidates.find((item) => item.frame && item.frame === doc.activeElement) || candidates.find((item) => item.control === activeControl) || candidates.sort((a, b) => b.area - a.area)[0];
        };
        const capture = (target) => {
          if (!target) return;
          if (target.control) target.control.click();
          else send(target.frame.contentWindow, frameOrigin(target.frame), "capture");
        };
        view.addEventListener("message", (event) => {
          if (event.data?.channel !== CHANNEL || !allowedOrigin(event.origin)) return;
          const fromParent = view.parent !== view && event.source === view.parent;
          const frame = [...doc.querySelectorAll("iframe")].find(
            (item) => item.contentWindow === event.source && frameOrigin(item) === event.origin
          );
          if (!fromParent && !frame) return;
          if (fromParent) parentOrigin = event.origin;
          if (frame) childFrames.add(frame);
          if (event.data.type === "hello") {
            send(event.source, event.origin, "config", { record });
          } else if (event.data.type === "config") {
            publish(readRecord(event.data.record));
          } else if (event.data.type === "capture" && fromParent) {
            capture(chooseTarget());
          }
        });
        if (view.parent !== view) {
          if (allowedOrigin(parentOrigin)) send(view.parent, parentOrigin, "hello");
          else view.parent.postMessage({ channel: CHANNEL, type: "hello" }, "*");
        }
        for (const frame of doc.querySelectorAll("iframe")) send(frame.contentWindow, frameOrigin(frame), "hello");
        relay();
        view.addEventListener(
          "keydown",
          (event) => {
            if (event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229) return;
            if ([event.target, ...event.composedPath?.() || []].some(
              (target2) => ["INPUT", "TEXTAREA", "SELECT"].includes(target2?.tagName) || target2?.isContentEditable || target2?.getAttribute?.("role") === "combobox"
            ))
              return;
            if (!sameShortcut(event, record.shortcut) || conflicts(record.shortcut)) return;
            const target = chooseTarget();
            if (!target) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            capture(target);
          },
          true
        );
        return api;
      }
      function bindScreenshotShortcut({ input, shortcut, format, onConflict }) {
        let recording = false;
        const render = () => {
          input.value = recording ? "按下快捷键" : format(shortcut.get());
        };
        input.addEventListener("focus", () => {
          recording = true;
          input.classList.add("recording");
          render();
        });
        input.addEventListener("blur", () => {
          recording = false;
          input.classList.remove("recording");
          render();
        });
        input.addEventListener("keydown", (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (event.key === "Escape") return input.blur();
          if (event.repeat || event.isComposing || event.keyCode === 229) return;
          const value = normalizeScreenshotShortcut(event);
          if (!value) return;
          if (!shortcut.set(value)) return onConflict();
          input.blur();
        });
        shortcut.subscribe(render);
        render();
      }
      module.exports = { SCREENSHOT_PREF_KEY, DEFAULT_SCREENSHOT_SHORTCUT, createScreenshotShortcut, bindScreenshotShortcut };
    }
  });

  // src/loop-preview.js
  var require_loop_preview = __commonJS({
    "src/loop-preview.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var RAW_BUDGET_BYTES = 64 * 1024 * 1024;
      var COMPRESSED_BUDGET_BYTES = 96 * 1024 * 1024;
      var COMPRESSED_BYTES_PER_PIXEL = 0.35;
      var PREVIEW_MAX_EDGE = 960;
      var PREVIEW_MIN_EDGE = 240;
      var DECODED_WINDOW = 12;
      var MAX_PENDING_DECODES = 3;
      var HOLD_MS = 1e-3;
      function createLoopPreviewClock(plan, { isReady = null } = {}) {
        const frames = Array.isArray(plan) ? plan : [];
        const ends = [];
        let duration = 0;
        for (const frame of frames) ends.push(duration += Math.max(0, Number(frame?.delay) || 0));
        if (!frames.length || duration <= 0) {
          const empty = { frame: frames[0] || null, index: 0, elapsed: 0, duration: 0, waiting: false, reverse: false };
          return { sample: () => ({ ...empty }), setRunning() {
          } };
        }
        let elapsed = 0;
        let previous = null;
        let running = false;
        let waiting = false;
        const indexAt = (time) => {
          let index = 0;
          while (index < ends.length - 1 && time >= ends[index]) index += 1;
          return index;
        };
        const advance = (delta) => {
          if (!isReady) {
            elapsed = (elapsed + delta) % duration;
            waiting = false;
            return;
          }
          let index = indexAt(elapsed);
          if (!isReady(index)) {
            waiting = true;
            return;
          }
          let next = elapsed + delta;
          const followingOf = (value) => value + 1 < plan.length ? value + 1 : 0;
          for (let guard = 0; guard <= plan.length && next >= ends[index]; guard += 1) {
            const following = followingOf(index);
            if (!isReady(following)) {
              next = Math.max(elapsed, ends[index] - HOLD_MS);
              break;
            }
            if (following === 0) {
              next -= duration;
              elapsed -= duration;
            }
            index = following;
          }
          elapsed = Math.max(0, next) % duration;
          waiting = elapsed >= ends[index] - HOLD_MS * 1.5 && !isReady(followingOf(index));
        };
        const sample = (now) => {
          if (running && previous !== null) advance(Math.max(0, now - previous));
          else if (isReady) waiting = !isReady(indexAt(elapsed));
          previous = now;
          const index = indexAt(elapsed);
          return {
            frame: plan[index],
            index,
            elapsed,
            duration,
            waiting,
            reverse: index > 0 && plan[index].sourceIndex < plan[index - 1].sourceIndex
          };
        };
        return {
          sample,
          setRunning(value, now) {
            sample(now);
            running = value;
          }
        };
      }
      function fullRegion() {
        return { x: 0, y: 0, w: 1, h: 1 };
      }
      function normalizeRegion(region) {
        const r = region || fullRegion();
        const x = Math.min(1, Math.max(0, Number(r.x) || 0));
        const y = Math.min(1, Math.max(0, Number(r.y) || 0));
        const w = Math.min(1 - x, Math.max(1e-4, Number(r.w) || 1));
        const h = Math.min(1 - y, Math.max(1e-4, Number(r.h) || 1));
        return { x, y, w, h };
      }
      function planPreviewStorage({
        sourceWidth,
        sourceHeight,
        region,
        frameCount,
        maxEdge = PREVIEW_MAX_EDGE,
        rawBudgetBytes = RAW_BUDGET_BYTES,
        compressedBudgetBytes = COMPRESSED_BUDGET_BYTES
      }) {
        const safeWidth = Math.max(1, Math.round(Number(sourceWidth) || 0));
        const safeHeight = Math.max(1, Math.round(Number(sourceHeight) || 0));
        const safeRegion = normalizeRegion(region);
        const sx = Math.min(safeWidth - 1, Math.max(0, Math.floor(safeRegion.x * safeWidth)));
        const sy = Math.min(safeHeight - 1, Math.max(0, Math.floor(safeRegion.y * safeHeight)));
        const rect = {
          sx,
          sy,
          sw: Math.max(1, Math.min(safeWidth - sx, Math.round(safeRegion.w * safeWidth))),
          sh: Math.max(1, Math.min(safeHeight - sy, Math.round(safeRegion.h * safeHeight)))
        };
        const edge = Math.max(PREVIEW_MIN_EDGE, Math.min(PREVIEW_MAX_EDGE, Math.round(maxEdge) || PREVIEW_MAX_EDGE));
        let scale = Math.min(1, edge / Math.max(rect.sw, rect.sh));
        const pixels = () => Math.max(1, Math.floor(rect.sw * scale)) * Math.max(1, Math.floor(rect.sh * scale));
        const count = Math.max(1, frameCount);
        let mode = "raw";
        if (pixels() * 4 * count > rawBudgetBytes) {
          mode = "compressed";
          const estimate = pixels() * COMPRESSED_BYTES_PER_PIXEL * count;
          if (estimate > compressedBudgetBytes) scale *= Math.sqrt(compressedBudgetBytes / estimate);
        }
        return {
          mode,
          rect,
          size: {
            resizeWidth: Math.max(1, Math.floor(rect.sw * scale)),
            resizeHeight: Math.max(1, Math.floor(rect.sh * scale)),
            resizeQuality: "medium"
          }
        };
      }
      async function defaultEncodeBitmap(bitmap) {
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        canvas.getContext("2d").drawImage(bitmap, 0, 0);
        return canvas.convertToBlob({ type: "image/jpeg", quality: 0.85 });
      }
      function defaultCreateBitmap(frame, options) {
        return createImageBitmap(frame, options.sx, options.sy, options.sw, options.sh, {
          resizeWidth: options.resizeWidth,
          resizeHeight: options.resizeHeight,
          resizeQuality: options.resizeQuality
        });
      }
      function createPreviewFrameStore({ count, region, decodeBlob, onDecoded, window: window2 = DECODED_WINDOW }) {
        const bitmaps = new Array(count).fill(null);
        const blobs = new Array(count).fill(null);
        const pending = /* @__PURE__ */ new Map();
        const failed = /* @__PURE__ */ new Set();
        let mode = "raw";
        let filled = 0;
        let disposed = false;
        let wanted = /* @__PURE__ */ new Set();
        let order = [];
        const closeBitmap = (index) => {
          const bitmap = bitmaps[index];
          bitmaps[index] = null;
          try {
            bitmap?.close();
          } catch (_) {
          }
        };
        function evict() {
          if (mode !== "compressed") return;
          order = order.filter((index) => bitmaps[index]);
          while (order.length > window2) {
            const victim = order.find((index) => !wanted.has(index));
            if (victim === void 0) break;
            order.splice(order.indexOf(victim), 1);
            closeBitmap(victim);
          }
        }
        function decode(index) {
          const job = Promise.resolve().then(() => decodeBlob(blobs[index])).then((bitmap) => {
            pending.delete(index);
            if (disposed || bitmaps[index] || !blobs[index]) {
              bitmap.close();
              return;
            }
            bitmaps[index] = bitmap;
            order.push(index);
            evict();
            onDecoded?.(index);
          }, () => {
            pending.delete(index);
            if (disposed) return;
            failed.add(index);
            onDecoded?.(index);
          });
          pending.set(index, job);
        }
        return {
          count,
          region,
          get mode() {
            return mode;
          },
          get filled() {
            return filled;
          },
          get complete() {
            return filled === count;
          },
          setMode(next) {
            mode = next;
          },
          has: (index) => Boolean(bitmaps[index]),
          failed: (index) => failed.has(index),
          get: (index) => bitmaps[index] || null,
          stored: (index) => Boolean(bitmaps[index] || blobs[index]),
          putBitmap(index, bitmap) {
            if (disposed) {
              bitmap.close();
              return;
            }
            bitmaps[index] = bitmap;
            filled += 1;
          },
          putBlob(index, blob) {
            if (disposed) return;
            blobs[index] = blob;
            filled += 1;
          },
          // 声明接下来要用的帧：compressed 档会解码缺的帧，并把窗口外的位图释放掉。
          request(indices) {
            if (disposed || mode !== "compressed") return;
            wanted = new Set(indices);
            for (const index of indices) {
              if (pending.size >= MAX_PENDING_DECODES) break;
              if (index < 0 || index >= count || bitmaps[index] || !blobs[index] || pending.has(index) || failed.has(index)) continue;
              decode(index);
            }
            evict();
          },
          dispose() {
            if (disposed) return;
            disposed = true;
            for (let index = 0; index < count; index += 1) closeBitmap(index);
            blobs.fill(null);
          }
        };
      }
      async function prepareLoopPreviewFrames({
        clip,
        frameTimes,
        createSource,
        signal,
        createBitmap = defaultCreateBitmap,
        encodeBitmap = defaultEncodeBitmap,
        decodeBlob = (blob) => createImageBitmap(blob),
        region = null,
        maxEdge = PREVIEW_MAX_EDGE,
        rawBudgetBytes = RAW_BUDGET_BYTES,
        compressedBudgetBytes = COMPRESSED_BUDGET_BYTES,
        onFrame = null,
        onDecoded = null
      }) {
        const store = createPreviewFrameStore({
          count: frameTimes.length,
          region: normalizeRegion(region),
          decodeBlob,
          onDecoded
        });
        let source = null;
        const disposeSource = () => {
          const owned = source;
          source = null;
          owned?.dispose();
        };
        const checkCancelled = () => {
          if (signal.aborted) throw new DOMException("预览已取消", "AbortError");
        };
        signal.addEventListener("abort", disposeSource, { once: true });
        try {
          checkCancelled();
          source = await createSource(clip);
          checkCancelled();
          let storage;
          for await (const decoded of source.framesAt(frameTimes, { signal })) {
            let bitmap;
            try {
              checkCancelled();
              if (!storage) {
                storage = planPreviewStorage({
                  sourceWidth: decoded.frame.displayWidth || clip.width,
                  sourceHeight: decoded.frame.displayHeight || clip.height,
                  region: store.region,
                  frameCount: frameTimes.length,
                  maxEdge,
                  rawBudgetBytes,
                  compressedBudgetBytes
                });
                store.setMode(storage.mode);
              }
              bitmap = await createBitmap(decoded.frame, { ...storage.rect, ...storage.size });
              checkCancelled();
              const index = decoded.index ?? store.filled;
              if (storage.mode === "raw") {
                store.putBitmap(index, bitmap);
                bitmap = null;
              } else {
                const blob = await encodeBitmap(bitmap);
                checkCancelled();
                store.putBlob(index, blob);
              }
            } finally {
              bitmap?.close();
              decoded.frame.close();
            }
            onFrame?.(store);
          }
          checkCancelled();
          if (!store.complete) throw new Error("循环预览画面不完整。");
          return store;
        } catch (error) {
          store.dispose();
          throw error;
        } finally {
          signal.removeEventListener("abort", disposeSource);
          disposeSource();
        }
      }
      module.exports = {
        createLoopPreviewClock,
        createPreviewFrameStore,
        planPreviewStorage,
        prepareLoopPreviewFrames
      };
    }
  });

  // src/ui/panel.css
  var require_panel = __commonJS({
    "src/ui/panel.css"(exports, module) {
      module.exports = `  :host {
    all: initial;
    color-scheme: light;
    /* --glass-* 只给面板外壳与浮层用，内部卡片用实色 surface 保证对比度。 */
    --glass-bg: rgba(246, 246, 249, .80);
    --glass-bg-strong: rgba(250, 250, 252, .92);
    --glass-filter: saturate(180%) blur(28px);
    --glass-border: rgba(255, 255, 255, .6);
    --color-surface: rgba(255, 255, 255, .78);
    --color-surface-solid: #ffffff;
    --color-thumb: #fff;
    --color-scrollbar: rgba(0, 0, 0, .22);
    --timeline-mask: rgba(246, 246, 249, .62);
    --color-fill: rgba(60, 60, 67, .08);
    --color-fill-hover: rgba(60, 60, 67, .13);
    --color-text: #1d1d1f;
    --color-text-secondary: #46464d;
    --color-text-muted: #6e6e78;
    --color-border: rgba(0, 0, 0, .08);
    --color-border-strong: rgba(0, 0, 0, .14);
    --color-brand: #db7d74;
    --color-brand-rgb: 219, 125, 116;
    --color-brand-strong: #c45a51;
    --color-brand-strong-hover: #b54f47;
    --color-brand-text: #b4544b;
    --color-brand-soft: rgba(var(--color-brand-rgb), .14);
    --color-on-brand: #ffffff;
    --color-success: #1e8a57;
    --color-danger: #d43d37;
    --color-danger-hover: #bf3530;
    --color-danger-soft: rgba(212, 61, 55, .12);
    --color-recording: #ff514a;
    --avatar-image: url('https://i0.hdslb.com/bfs/garb/item/70de4619ce5e8a7b5bbe5c4124aa69353d8102e4.png');
    --color-focus: rgba(var(--color-brand-rgb), .60);
    --color-stage: #121316;
    --radius-panel: 18px;
    --radius-card: 12px;
    --radius-control: 9px;
    --radius-compact: 7px;
    --shadow-panel: 0 24px 64px rgba(15, 15, 20, .24), 0 2px 10px rgba(15, 15, 20, .10);
    --shadow-float: 0 12px 36px rgba(15, 15, 20, .22), 0 1px 4px rgba(15, 15, 20, .10);
    --shadow-control: 0 1px 2px rgba(0, 0, 0, .10), 0 1px 1px rgba(0, 0, 0, .04);
    --motion-fast: 120ms ease-out;
    --motion-standard: 200ms cubic-bezier(.2, .8, .2, 1);
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Segoe UI", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
    font-size: 13px;
    line-height: 1.5;
    letter-spacing: 0;
    color: var(--color-text);
  }
  :host([data-theme="dark"]) {
    color-scheme: dark;
    --glass-bg: rgba(28, 28, 32, .93);
    --glass-bg-strong: rgba(32, 32, 36, .97);
    --glass-border: rgba(255, 255, 255, .16);
    --color-surface: rgba(49, 49, 55, .94);
    --color-surface-solid: #303036;
    --color-thumb: #58585f;
    --color-scrollbar: rgba(255, 255, 255, .30);
    --timeline-mask: rgba(16, 16, 20, .65);
    --color-fill: rgba(230, 230, 245, .09);
    --color-fill-hover: rgba(230, 230, 245, .15);
    --color-text: #f4f4f6;
    --color-text-secondary: #dadade;
    --color-text-muted: #b7b7bf;
    --color-border: rgba(255, 255, 255, .10);
    --color-border-strong: rgba(255, 255, 255, .20);
    --color-brand: #ee9b92;
    --color-brand-rgb: 238, 155, 146;
    --color-brand-strong: #ec9d94;
    --color-brand-strong-hover: #f6ada5;
    --color-brand-text: #ffb3a9;
    --color-on-brand: #2d1715;
    --color-success: #7ed7a6;
    --color-danger: #ff9a95;
    --color-danger-hover: #ffb0ab;
    --color-danger-soft: rgba(255, 154, 149, .16);
    --shadow-control: 0 1px 3px rgba(0, 0, 0, .36);
  }
  * { box-sizing: border-box; }
  button, input, select, textarea { font: inherit; color: inherit; }
  button {
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible,
  select:focus-visible,
  textarea:focus-visible,
  input:focus-visible,
  [role="button"]:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }
  .hidden { display: none !important; }

  /* ---------- 悬浮球 ---------- */
  #launcher {
    position: fixed;
    right: 18px;
    bottom: 120px;
    z-index: 2147483638;
    width: 54px;
    height: 54px;
    border: 0;
    border-radius: 16px;
    overflow: hidden;
    background-image: var(--avatar-image);
    background-color: #fff;
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
    box-shadow: 0 10px 28px rgba(0, 0, 0, .22), 0 0 0 1px rgba(255, 255, 255, .7), 0 0 0 2px rgba(0, 0, 0, .06);
    cursor: grab;
    touch-action: none;
    user-select: none;
    transition: transform var(--motion-fast), filter var(--motion-fast), box-shadow var(--motion-fast);
  }
  #launcher:hover { transform: translateY(-2px); filter: brightness(1.04); }
  #launcher.dragging { cursor: grabbing; transition: none; transform: none !important; }
  #launcher.recording {
    outline: 3px solid var(--color-recording);
    outline-offset: 2px;
    animation: launcherPulse 1.25s ease-in-out infinite;
  }
  #launcher.recording::after {
    content: "";
    position: absolute;
    right: 4px;
    top: 4px;
    width: 10px;
    height: 10px;
    border: 2px solid #fff;
    border-radius: 50%;
    background: var(--color-recording);
    box-shadow: 0 1px 5px rgba(0,0,0,.45);
  }
  @keyframes launcherPulse {
    0%, 100% { box-shadow: 0 10px 28px rgba(233, 75, 69, .30); }
    50% { box-shadow: 0 10px 36px rgba(233, 75, 69, .68); }
  }

  /* ---------- 面板外壳 ---------- */
  #panel {
    position: fixed;
    right: 14px;
    top: 14px;
    z-index: 2147483639;
    display: flex;
    flex-direction: column;
    width: min(400px, calc(100vw - 20px));
    height: calc(100vh - 28px);
    max-height: calc(100vh - 28px);
    overflow: visible;
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-panel);
    background: var(--glass-bg);
    -webkit-backdrop-filter: var(--glass-filter);
    backdrop-filter: var(--glass-filter);
    color: var(--color-text);
    box-shadow: var(--shadow-panel), 0 0 0 .5px rgba(0, 0, 0, .12);
  }
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    #panel { background: var(--glass-bg-strong); }
  }
  .panel-resize-handle {
    position: absolute;
    z-index: 20;
    display: block;
    outline: none;
    touch-action: none;
  }
  .panel-resize-handle::after {
    content: "";
    position: absolute;
    opacity: 0;
    background: var(--color-brand);
    transition: opacity var(--motion-fast);
  }
  .panel-resize-handle:hover::after,
  .panel-resize-handle:focus-visible::after { opacity: .9; }
  .panel-resize-handle:focus-visible { outline: none; }
  [data-panel-resize="n"], [data-panel-resize="s"] {
    left: 28px;
    right: 28px;
    height: 24px;
    cursor: ns-resize;
  }
  [data-panel-resize="n"] { top: -12px; }
  [data-panel-resize="s"] { bottom: -12px; }
  [data-panel-resize="n"]::after, [data-panel-resize="s"]::after {
    left: 50%;
    width: 40px;
    height: 3px;
    border-radius: 99px;
    transform: translateX(-50%);
  }
  [data-panel-resize="n"]::after { top: 2px; }
  [data-panel-resize="s"]::after { bottom: 2px; }
  [data-panel-resize="e"], [data-panel-resize="w"] {
    top: 28px;
    bottom: 28px;
    width: 24px;
    cursor: ew-resize;
  }
  [data-panel-resize="e"] { right: -12px; }
  [data-panel-resize="w"] { left: -12px; }
  [data-panel-resize="e"]::after, [data-panel-resize="w"]::after {
    top: 50%;
    width: 3px;
    height: 40px;
    border-radius: 99px;
    transform: translateY(-50%);
  }
  [data-panel-resize="e"]::after { right: 2px; }
  [data-panel-resize="w"]::after { left: 2px; }
  [data-panel-resize="nw"], [data-panel-resize="ne"],
  [data-panel-resize="sw"], [data-panel-resize="se"] {
    width: 28px;
    height: 28px;
  }
  [data-panel-resize="nw"] { left: -12px; top: -12px; cursor: nwse-resize; }
  [data-panel-resize="ne"] { right: -12px; top: -12px; cursor: nesw-resize; }
  [data-panel-resize="sw"] { left: -12px; bottom: -12px; cursor: nesw-resize; }
  [data-panel-resize="se"] { right: -12px; bottom: -12px; cursor: nwse-resize; }
  [data-panel-resize="nw"]::after, [data-panel-resize="ne"]::after,
  [data-panel-resize="sw"]::after, [data-panel-resize="se"]::after {
    inset: 4px;
    border: 2px solid var(--color-brand);
    background: transparent;
  }
  [data-panel-resize="nw"]::after { border-right: 0; border-bottom: 0; border-top-left-radius: 8px; }
  [data-panel-resize="ne"]::after { border-left: 0; border-bottom: 0; border-top-right-radius: 8px; }
  [data-panel-resize="sw"]::after { border-right: 0; border-top: 0; border-bottom-left-radius: 8px; }
  [data-panel-resize="se"]::after { border-left: 0; border-top: 0; border-bottom-right-radius: 8px; }

  /* ---------- 标题栏 ---------- */
  .header {
    position: relative;
    z-index: 10;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 48px;
    padding: 6px 8px 6px 14px;
    border-bottom: 1px solid var(--color-border);
    user-select: none;
    touch-action: none;
    cursor: grab;
  }
  .title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .title-avatar {
    flex: 0 0 auto;
    width: 22px;
    height: 22px;
    border-radius: 7px;
    background: #fff var(--avatar-image) center / cover no-repeat;
    box-shadow: 0 0 0 1px var(--color-border);
  }
  .title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 650; font-size: 14px; }
  #versionBtn {
    flex: 0 0 auto; display: inline-flex; align-items: center; gap: 4px;
    padding: 1px 7px; min-height: 20px; border: 0;
    border-radius: 99px; background: var(--color-fill); color: var(--color-text-muted);
    font-size: 10.5px; line-height: 18px; white-space: nowrap; cursor: pointer;
    font-variant-numeric: tabular-nums;
  }
  #versionBtn:hover { background: var(--color-fill-hover); color: var(--color-text-secondary); }
  #versionBtn[aria-busy="true"] { opacity: .6; cursor: progress; }
  #versionBtn.update-available { color: var(--color-brand-text); background: var(--color-brand-soft); }
  #versionBtn.update-available::before { content: ""; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
  .header-actions { display: flex; align-items: center; gap: 2px; flex: 0 0 auto; }
  .icon-btn {
    flex: 0 0 auto;
    display: inline-grid;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-control);
    background: transparent;
    color: var(--color-text-secondary);
    cursor: pointer;
    transition: color var(--motion-fast), background var(--motion-fast);
  }
  .icon-btn svg { display: block; }
  .icon-btn:hover { background: var(--color-fill); color: var(--color-text); }
  .icon-btn[aria-expanded="true"] { background: var(--color-brand-soft); color: var(--color-brand-text); }

  .body {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    border-radius: 0 0 calc(var(--radius-panel) - 1px) calc(var(--radius-panel) - 1px);
    padding: 0;
  }
  #editStage {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* ---------- 预览 ---------- */
  .workspace {
    flex: 0 0 auto;
    display: grid;
    gap: 8px;
    padding: 10px 12px 0;
  }
  .preview-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: min(100%, var(--editor-preview-size, 360px));
    max-width: 520px;
    justify-self: center;
  }
  #editorPreviewWrap {
    position: relative;
    display: grid;
    place-items: center;
    width: min(100%, var(--editor-preview-size, 360px));
    max-width: 520px;
    justify-self: center;
    aspect-ratio: 1 / 1;
    height: auto;
    overflow: hidden;
    border-radius: var(--radius-card);
    background: var(--color-stage);
    box-shadow: 0 0 0 1px rgba(0, 0, 0, .10), 0 6px 18px rgba(0, 0, 0, .14);
    user-select: none;
    touch-action: none;
  }
  #editorMotionLayer {
    position: absolute;
    inset: 0;
    z-index: 0;
    contain: layout paint;
    transform-origin: 0 0;
    pointer-events: none;
  }
  #editorMotionLayer.output-previewing #clipVideo,
  #editorMotionLayer.output-previewing #scrubVideo {
    visibility: hidden;
  }
  #clipVideo, #scrubVideo {
    position: absolute;
    display: block;
    width: auto;
    height: auto;
    max-width: none;
    max-height: none;
    object-fit: contain;
    background: #000;
    pointer-events: none;
  }
  #previewCanvas {
    position: absolute;
    z-index: 2;
    display: block;
    visibility: hidden;
    pointer-events: none;
    image-rendering: auto;
    /* 导出后透明的像素（圆角）直接透出舞台的深色，与背景融为一体 */
    background: var(--color-stage);
  }
  #clipVideo { z-index: 0; }
  #scrubVideo {
    z-index: 1;
    visibility: hidden;
  }
  #scrubVideo.active { visibility: visible; }

  /* 分段按钮：导出参数、裁剪比例、直播模式、反馈类型共用 */
  .segmented {
    display: inline-flex;
    align-items: stretch;
    min-width: 0;
    padding: 2px;
    gap: 2px;
    border-radius: var(--radius-control);
    background: var(--color-fill);
  }
  .segmented.wide { display: flex; width: 100%; }
  .segmented-option {
    flex: 1 1 0;
    min-width: 0;
    height: 26px;
    padding: 0 8px;
    border: 0;
    border-radius: var(--radius-compact);
    background: transparent;
    color: var(--color-text-muted);
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    cursor: pointer;
    transition: background var(--motion-fast), color var(--motion-fast), box-shadow var(--motion-fast);
  }
  .segmented-option:hover { color: var(--color-text); background: var(--color-fill-hover); }
  .segmented-option[aria-checked="true"],
  .segmented-option[aria-pressed="true"],
  .segmented-option[aria-selected="true"] {
    background: var(--color-thumb);
    color: var(--color-text);
    box-shadow: var(--shadow-control);
  }
  .segmented-option:disabled { cursor: not-allowed; opacity: .5; }
  /* 选中滑块：has-thumb 的组里，选中项本身不再画底色，由滑块平移过去 */
  .segmented.has-thumb { position: relative; isolation: isolate; overflow: clip; }
  .segmented-thumb {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 0;
    width: 0;
    height: 0;
    border-radius: var(--radius-compact);
    background: var(--color-thumb);
    box-shadow: var(--shadow-control);
    pointer-events: none;
  }
  .segmented.has-thumb .segmented-option { position: relative; z-index: 1; }
  .segmented.has-thumb .segmented-option[aria-checked="true"],
  .segmented.has-thumb .segmented-option[aria-pressed="true"],
  .segmented.has-thumb .segmented-option[aria-selected="true"] {
    background: transparent;
    box-shadow: none;
  }
  .segmented.has-thumb .segmented-option:hover { background: transparent; }
  .segmented:has(.segmented-option:disabled) .segmented-thumb { opacity: .55; }
  .segmented-option:focus-visible { outline-offset: 0; }
  .aspect-switch .segmented-option { flex: 0 0 auto; min-width: 44px; }
  .toolbar-btn {
    display: inline-grid;
    place-items: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-control);
    background: var(--color-fill);
    color: var(--color-text-secondary);
    cursor: pointer;
    transition: background var(--motion-fast), color var(--motion-fast);
  }
  .toolbar-btn:hover { background: var(--color-fill-hover); color: var(--color-text); }
  .toolbar-btn svg { display: block; }
  .preview-toolbar button:disabled { opacity: .5; cursor: not-allowed; }

  /* ---------- 画面裁剪（位于深色舞台上，保持高对比） ---------- */
  #editorOverlay {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
  }
  #editorBoundary {
    position: absolute;
    border: 1px dashed rgba(255,255,255,.45);
    border-radius: 4px;
    pointer-events: none;
  }
  #editorCropBox {
    position: absolute;
    z-index: 2;
    border: 2px solid var(--color-brand);
    border-radius: var(--crop-frame-radius, 6px);
    box-shadow: 0 0 0 9999px rgba(0,0,0,.42), 0 0 0 1px rgba(0,0,0,.42) inset;
    pointer-events: auto;
    cursor: move;
    touch-action: none;
  }
  #editorCropBox::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    border-radius: inherit;
    background-image:
      linear-gradient(to right, transparent calc(33.333% - .5px), rgba(255,255,255,.38) 33.333%, transparent calc(33.333% + .5px), transparent calc(66.666% - .5px), rgba(255,255,255,.38) 66.666%, transparent calc(66.666% + .5px)),
      linear-gradient(to bottom, transparent calc(33.333% - .5px), rgba(255,255,255,.38) 33.333%, transparent calc(33.333% + .5px), transparent calc(66.666% - .5px), rgba(255,255,255,.38) 66.666%, transparent calc(66.666% + .5px));
    opacity: .2;
    pointer-events: none;
    transition: opacity var(--motion-fast);
  }
  #editorCropBox:hover::before { opacity: .5; }
  #cropSizeBadge {
    position: absolute;
    left: 7px;
    top: 7px;
    z-index: 8;
    padding: 1px 7px;
    border-radius: 99px;
    background: rgba(16,17,19,.62);
    color: #fff;
    font-size: 10px;
    font-weight: 600;
    line-height: 1.6;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    pointer-events: none;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }
  #editorPreviewWrap.viewport-transitioning .crop-handle,
  #editorPreviewWrap.viewport-transitioning #cropSizeBadge {
    visibility: hidden;
  }
  .crop-handle,
  .page-resize-handle {
    position: absolute;
    z-index: 7;
    display: block;
    border: 0;
    padding: 0;
    background: transparent;
    touch-action: none;
  }
  .crop-handle::after,
  .page-resize-handle::after {
    content: "";
    position: absolute;
    border: 2px solid #fff;
    background: var(--color-brand);
    box-shadow: 0 1px 5px rgba(0,0,0,.45);
  }
  [data-resize="n"], [data-resize="s"] { left: 14px; right: 14px; height: 14px; cursor: ns-resize; }
  [data-resize="n"] { top: -8px; }
  [data-resize="s"] { bottom: -8px; }
  [data-resize="n"]::after, [data-resize="s"]::after {
    left: 50%; top: 50%; width: 28px; height: 4px; border-radius: 99px; transform: translate(-50%, -50%);
  }
  [data-resize="e"], [data-resize="w"] { top: 14px; bottom: 14px; width: 14px; cursor: ew-resize; }
  [data-resize="e"] { right: -8px; }
  [data-resize="w"] { left: -8px; }
  [data-resize="e"]::after, [data-resize="w"]::after {
    left: 50%; top: 50%; width: 4px; height: 28px; border-radius: 99px; transform: translate(-50%, -50%);
  }
  [data-resize="nw"], [data-resize="ne"], [data-resize="sw"], [data-resize="se"] { width: 20px; height: 20px; }
  [data-resize="nw"] { left: -11px; top: -11px; cursor: nwse-resize; }
  [data-resize="ne"] { right: -11px; top: -11px; cursor: nesw-resize; }
  [data-resize="sw"] { left: -11px; bottom: -11px; cursor: nesw-resize; }
  [data-resize="se"] { right: -11px; bottom: -11px; cursor: nwse-resize; }
  [data-resize="nw"]::after, [data-resize="ne"]::after,
  [data-resize="sw"]::after, [data-resize="se"]::after {
    left: 50%; top: 50%; width: 10px; height: 10px; border-radius: 50%; transform: translate(-50%, -50%);
  }

  #captionLayer {
    position: absolute;
    z-index: 6;
    overflow: hidden;
    pointer-events: none;
  }
  #captionLayer.locked .caption-item { pointer-events: none; }
  .caption-item {
    position: absolute;
    max-width: 92%;
    transform: translate(-50%, -50%);
    color: #fff;
    font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif;
    font-weight: 850;
    line-height: 1.18;
    text-align: center;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    paint-order: stroke fill;
    pointer-events: auto;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }
  .caption-item.active {
    outline: 1px dashed rgba(255,255,255,.88);
    outline-offset: 5px;
    border-radius: 3px;
  }
  .caption-item.dragging { cursor: grabbing; }
  #editorMotionLayer.output-previewing .caption-item {
    color: transparent !important;
    -webkit-text-stroke-color: transparent !important;
  }

  /* ---------- 时间轴 ---------- */
  .trim-block {
    display: grid;
    grid-template-columns: 32px minmax(0, 1fr);
    align-items: start;
    column-gap: 10px;
    width: min(100%, var(--editor-preview-size, 360px));
    max-width: 520px;
    justify-self: center;
    padding-top: 2px;
  }
  /* 图标由 CSS 画：data-state 由 main.js 切换 paused / playing */
  .play-btn {
    position: relative;
    width: 32px;
    height: 32px;
    margin-top: 2px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--color-text);
    color: var(--color-surface-solid);
    cursor: pointer;
    transition: background var(--motion-fast), transform var(--motion-fast);
  }
  .play-btn::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 11px;
    height: 12px;
    background: currentColor;
    clip-path: polygon(0 0, 100% 50%, 0 100%);
    transform: translate(-38%, -50%);
  }
  .play-btn[data-state="playing"]::before {
    width: 10px;
    height: 11px;
    background: linear-gradient(to right, currentColor 0 35%, transparent 35% 65%, currentColor 65%);
    clip-path: none;
    transform: translate(-50%, -50%);
  }
  .play-btn:hover { background: var(--color-brand-strong); color: var(--color-on-brand); }
  .play-btn:active { transform: scale(.94); }
  .play-btn:disabled { opacity: .4; cursor: not-allowed; }
  .timeline-col { min-width: 0; padding: 0 5px; }
  #timelineTrack {
    position: relative;
    height: 36px;
    cursor: pointer;
    touch-action: none;
  }
  .timeline-clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: 6px;
    background: #2a2c31;
    pointer-events: none;
  }
  #timelineFilmstrip {
    position: absolute;
    inset: 0 auto 0 0;
    width: 100%;
    z-index: 0;
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
    overflow: hidden;
    pointer-events: none;
    transition: opacity 160ms ease;
  }
  #timelineTrack.timeline-refreshing #timelineFilmstrip { opacity: .72; }
  #timelineFilmstrip canvas {
    display: block;
    object-fit: cover;
    width: 100%;
    height: 100%;
    border-right: 1px solid rgba(0,0,0,.25);
    opacity: .22;
    transition: opacity 160ms ease;
  }
  #timelineFilmstrip canvas.ready { opacity: 1; }
  #timelineFilmstrip canvas:last-child { border-right: 0; }
  #timelineRail {
    position: absolute;
    inset: 0;
    z-index: 1;
    box-shadow: inset 0 0 0 1px rgba(0,0,0,.12);
    border-radius: inherit;
  }
  /* 选区外压暗：阴影向两侧铺开，由 .timeline-clip 裁剪在轨道内 */
  #timelineSelected {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 2;
    border-top: 2px solid var(--color-brand);
    border-bottom: 2px solid var(--color-brand);
    box-shadow: 0 0 0 9999px var(--timeline-mask);
    pointer-events: none;
  }
  #timelinePlayhead {
    position: absolute;
    top: -3px;
    bottom: -3px;
    z-index: 4;
    width: 2px;
    border-radius: 99px;
    background: #fff;
    box-shadow: 0 0 0 1px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.35);
    transform: translateX(-1px);
    pointer-events: none;
  }
  .timeline-handle {
    position: absolute;
    top: 0;
    z-index: 3;
    width: 10px;
    height: 36px;
    margin-left: -5px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: var(--color-brand);
    box-shadow: 0 1px 4px rgba(0,0,0,.25);
    cursor: ew-resize;
    touch-action: none;
  }
  .timeline-handle::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 2px;
    height: 12px;
    border-radius: 99px;
    background: rgba(255,255,255,.9);
    transform: translate(-50%, -50%);
  }
  .timeline-handle:hover { background: var(--color-brand-strong); }
  .timeline-labels {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 8px;
    margin-top: 3px;
    color: var(--color-text-muted);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
  }
  #trimStartValue { text-align: left; }
  #trimSummary {
    text-align: center;
    color: var(--color-text);
    font-weight: 650;
  }
  #trimEndValue { text-align: right; }
  .preview-playback-info {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    overflow: hidden;
    color: var(--color-text-muted);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  #previewDirection {
    display: inline-flex;
    align-items: center;
    height: 20px;
    padding: 0 8px;
    border-radius: 999px;
    background: var(--color-fill);
    color: var(--color-text-secondary);
    font-weight: 600;
  }
  .preview-playback-info[data-direction="forward"] #previewDirection,
  .preview-playback-info[data-direction="reverse"] #previewDirection {
    background: var(--color-brand-soft);
    color: var(--color-brand-text);
  }
  .preview-playback-info[data-direction="error"] #previewDirection {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }
  #previewCycleTime:empty { display: none; }

  /* ---------- 设置区 ---------- */
  #editorSettingsScroll {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--color-scrollbar) transparent;
    padding: 10px 12px 10px;
  }
  #editorSettingsScroll::-webkit-scrollbar { width: 8px; }
  #editorSettingsScroll::-webkit-scrollbar-track { background: transparent; }
  #editorSettingsScroll::-webkit-scrollbar-thumb {
    border: 2px solid transparent;
    border-radius: 999px;
    background: var(--color-scrollbar);
    background-clip: padding-box;
  }
  .settings-group {
    display: grid;
    gap: 6px;
    padding: 8px 10px;
    border-radius: var(--radius-card);
    background: var(--color-surface);
    box-shadow: 0 0 0 1px var(--color-border);
  }
  .settings-tabs { margin-bottom: 8px; }
  #editorSettingsScroll [role="tabpanel"]:not(.hidden) { animation: panelFade 200ms ease-out; }
  @keyframes panelFade {
    from { opacity: 0; transform: translateY(3px); }
    to { opacity: 1; transform: none; }
  }
  .settings-tabs .segmented-option { height: 28px; font-size: 12.5px; }
  /* 有文字图层时在「文字」页签上点一个小圆点，提醒导出会带上文字 */
  #editorSettingsScroll:has(#textLayerTabs .text-tab) #settingsTabText::after {
    content: "";
    display: inline-block;
    width: 5px;
    height: 5px;
    margin-left: 5px;
    border-radius: 50%;
    background: var(--color-brand);
    vertical-align: middle;
  }
  .setting-row {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    min-height: 30px;
  }
  .setting-row > label {
    color: var(--color-text-muted);
    font-size: 12px;
    white-space: nowrap;
  }
  .setting-row > .segmented { width: 100%; }
  .picker-trigger, textarea, input[type="text"] {
    width: 100%;
    border: 0;
    border-radius: var(--radius-control);
    background: var(--color-fill);
    color: var(--color-text);
    transition: background var(--motion-fast), box-shadow var(--motion-fast);
  }
  .picker-trigger:hover, textarea:hover, input[type="text"]:hover { background: var(--color-fill-hover); }
  .picker-trigger {
    position: relative;
    height: 30px;
    padding: 0 28px 0 10px;
    text-align: left;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }
  .picker-trigger::after {
    content: "";
    position: absolute;
    right: 11px;
    top: 50%;
    width: 6px;
    height: 6px;
    border-right: 1.5px solid var(--color-text-muted);
    border-bottom: 1.5px solid var(--color-text-muted);
    transform: translateY(-70%) rotate(45deg);
  }
  .picker-trigger[aria-expanded="true"]::after { transform: translateY(-30%) rotate(225deg); }
  .picker-popup {
    position: absolute;
    z-index: 32;
    padding: 4px;
    overflow: auto;
    overscroll-behavior: contain;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-card);
    background: var(--glass-bg-strong);
    -webkit-backdrop-filter: var(--glass-filter);
    backdrop-filter: var(--glass-filter);
    box-shadow: var(--shadow-float);
    scrollbar-width: thin;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .picker-popup[hidden] { display: none; }
  .picker-popup [role="option"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 30px;
    padding: 2px 9px;
    border-radius: var(--radius-compact);
    cursor: pointer;
  }
  .picker-popup .highlighted { background: var(--color-fill-hover); }
  .picker-popup [aria-selected="true"] { color: var(--color-brand-text); font-weight: 650; }
  .picker-popup [aria-selected="true"]::after { content: "✓"; }
  input[type="text"] { height: 32px; padding: 0 10px; }
  textarea { min-height: 52px; padding: 8px 10px; resize: vertical; line-height: 1.45; }
  .picker-trigger:focus-visible, textarea:focus-visible, input[type="text"]:focus-visible {
    outline: none;
    background: var(--color-surface-solid);
    box-shadow: 0 0 0 2px var(--color-focus);
  }
  textarea:focus, input[type="text"]:focus {
    background: var(--color-surface-solid);
    box-shadow: 0 0 0 2px var(--color-focus);
  }
  /* 文字图层 */
  .text-group #textEditor { display: grid; gap: 6px; }
  .range-control {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 34px;
    align-items: center;
    gap: 8px;
  }
  #fontScaleValue {
    color: var(--color-text-muted);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  input[type="range"] {
    width: 100%;
    height: 24px;
    margin: 0;
    appearance: none;
    background: transparent;
    cursor: pointer;
  }
  input[type="range"]::-webkit-slider-runnable-track {
    height: 6px; border-radius: 4px; background: var(--range-track, var(--color-fill-hover));
  }
  input[type="range"]::-moz-range-track {
    height: 6px; border-radius: 4px; background: var(--range-track, var(--color-fill-hover));
  }
  input[type="range"]::-webkit-slider-thumb {
    appearance: none; width: 16px; height: 16px; margin-top: -5px;
    border: 2px solid var(--color-surface-solid); border-radius: 50%;
    background: var(--color-brand); box-shadow: var(--shadow-control);
  }
  input[type="range"]::-moz-range-thumb {
    box-sizing: border-box; width: 16px; height: 16px;
    border: 2px solid var(--color-surface-solid); border-radius: 50%;
    background: var(--color-brand); box-shadow: var(--shadow-control);
  }
  .color-row, .stroke-control {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .stroke-control .segmented { flex: 1 1 auto; }
  .color-swatch {
    position: relative;
    flex: 0 0 auto;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
  }
  .color-swatch::before {
    content: '';
    position: absolute;
    inset: 4px;
    border-radius: 50%;
    background: var(--swatch-color);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .14);
    transition: transform var(--motion-fast), box-shadow var(--motion-fast);
  }
  .color-swatch:hover::before { transform: scale(1.08); }
  .color-swatch[aria-pressed="true"]::before {
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .14), 0 0 0 2px var(--color-surface-solid), 0 0 0 4px var(--color-brand);
  }
  .color-swatch:disabled { cursor: default; opacity: .5; }
  .color-trigger {
    position: relative;
    flex: 0 0 auto; width: 28px; height: 28px; padding: 0;
    border: 0; border-radius: 50%; background: var(--color-fill); cursor: pointer;
  }
  .color-trigger.custom-color {
    background: conic-gradient(from 90deg, #ff5f5f, #ffd25f, #6ee07a, #5fd8ff, #7a6bff, #ff6bd6, #ff5f5f);
  }
  .color-trigger::before {
    content: ""; position: absolute; inset: 4px; border-radius: 50%;
    background: var(--picked-color); box-shadow: inset 0 0 0 1px var(--color-border-strong);
  }
  .picker-trigger:disabled, .color-trigger:disabled { opacity: .5; cursor: not-allowed; }
  .color-picker { display: grid; gap: 6px; padding: 10px; }
  .color-code-row, .color-channel { display: grid; align-items: center; gap: 8px; }
  .color-code-row { grid-template-columns: 22px auto 1fr; }
  .color-preview {
    width: 22px; height: 22px; border-radius: var(--radius-compact);
    background: var(--picked-color); box-shadow: inset 0 0 0 1px var(--color-border-strong);
  }
  .color-channel { grid-template-columns: 14px 1fr 25px; }
  .color-channel output { text-align: right; color: var(--color-text-muted); }

  .text-tabs {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  .text-tab {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 150px;
    height: 28px;
    padding: 0 4px 0 10px;
    overflow: hidden;
    border: 0;
    border-radius: 99px;
    background: var(--color-fill);
    color: var(--color-text-secondary);
    font-size: 12px;
    white-space: nowrap;
    cursor: pointer;
  }
  .text-tab-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .text-tab-delete {
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 999px;
    color: var(--color-text-muted);
    font-size: 14px;
    font-weight: 700;
    line-height: 1;
  }
  .text-tab-delete:hover {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }
  .text-tab.active {
    background: var(--color-brand-soft);
    color: var(--color-brand-text);
    font-weight: 600;
  }
  .text-tab:disabled { cursor: not-allowed; opacity: .48; }
  .text-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 28px;
  }
  .text-toolbar .text-tabs { flex: 1 1 auto; min-width: 0; }
  .text-toolbar .small-btn { flex: 0 0 auto; margin-left: auto; }
  .text-empty { color: var(--color-text-muted); font-size: 12px; padding: 2px 0 4px; }

  /* ---------- 按钮 ---------- */
  .btn {
    min-height: 42px;
    padding: 0 14px;
    border: 0;
    border-radius: 11px;
    font-weight: 650;
    cursor: pointer;
    transition: background var(--motion-fast), color var(--motion-fast), filter var(--motion-fast), box-shadow var(--motion-fast);
  }
  .btn.primary {
    background: var(--color-brand-strong);
    color: var(--color-on-brand);
    box-shadow: 0 4px 14px rgba(var(--color-brand-rgb), .38);
  }
  .btn.primary:hover { background: var(--color-brand-strong-hover); }
  .btn.secondary { background: var(--color-fill); color: var(--color-text); }
  .btn.secondary:hover { background: var(--color-fill-hover); }
  .btn.danger { background: var(--color-danger); color: var(--color-on-brand); }
  .btn.danger:hover { background: var(--color-danger-hover); }
  .btn:active, .small-btn:active, .icon-btn:active, .segmented-option:active { filter: brightness(.95); }
  .btn:disabled, .small-btn:disabled, select:disabled, textarea:disabled, input:disabled {
    cursor: not-allowed;
    opacity: .48;
    box-shadow: none;
  }
  .small-btn {
    height: 26px;
    padding: 0 10px;
    border: 0;
    border-radius: 99px;
    background: var(--color-brand-soft);
    color: var(--color-brand-text);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background var(--motion-fast);
  }
  .small-btn:hover { background: rgba(var(--color-brand-rgb), .22); }
  #generateBtn {
    display: grid;
    place-content: center;
    gap: 1px;
    line-height: 1.1;
  }
  #actionEstimate {
    color: var(--color-on-brand);
    font-size: 10.5px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  /* ---------- 底栏：状态、进度、主操作，始终可见 ---------- */
  .dock {
    flex: 0 0 auto;
    z-index: 9;
    display: grid;
    gap: 8px;
    padding: 10px 12px 12px;
    border-top: 1px solid var(--color-border);
  }
  #status {
    padding: 7px 10px;
    border-radius: var(--radius-control);
    background: var(--color-fill);
    color: var(--color-text-secondary);
    font-size: 12px;
    line-height: 1.45;
  }
  #status.success { background: rgba(30, 138, 87, .10); color: var(--color-success); }
  #status.error { background: var(--color-danger-soft); color: var(--color-danger); }
  .progress-wrap {
    height: 6px;
    overflow: hidden;
    border-radius: 999px;
    background: var(--color-fill);
  }
  #progress {
    width: 0;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--color-brand), var(--color-brand-strong));
    transition: width .12s linear;
  }
  .action-dock {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 8px;
  }
  .action-dock.one { grid-template-columns: 1fr; }

  /* ---------- 覆盖页：设置 / 反馈 ---------- */
  .sheet-layer {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: flex;
    flex-direction: column;
    margin: 0;
    background: var(--glass-bg-strong);
    -webkit-backdrop-filter: var(--glass-filter);
    backdrop-filter: var(--glass-filter);
    animation: sheetIn var(--motion-standard);
  }
  @keyframes sheetIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }
  .sheet { display: flex; flex-direction: column; min-height: 0; height: 100%; }
  .sheet-head {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 12px 2px 6px;
  }
  .sheet-head h2 { margin: 0; font-size: 17px; font-weight: 700; }
  .sheet-body {
    display: grid;
    align-content: start;
    gap: 12px;
    min-height: 0;
    overflow-y: auto;
    padding: 6px 12px 16px;
  }
  .sheet-card {
    display: grid;
    gap: 8px;
    padding: 12px;
    border-radius: var(--radius-card);
    background: var(--color-surface-solid);
    box-shadow: 0 0 0 1px var(--color-border);
  }
  .sheet-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .sheet-row-text { min-width: 0; display: grid; gap: 2px; }
  .sheet-label { color: var(--color-text); font-size: 13px; font-weight: 600; }
  .sheet-hint { margin: 0; color: var(--color-text-muted); font-size: 11.5px; line-height: 1.5; }
  .shortcut-input {
    flex: 0 0 auto;
    width: 96px !important;
    height: 32px;
    padding: 0 8px !important;
    font-size: 12px;
    font-weight: 650;
    text-align: center;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }
  .shortcut-input.recording {
    background: var(--color-surface-solid);
    color: var(--color-brand-text);
    box-shadow: 0 0 0 2px var(--color-brand);
  }
  .feedback-field { display: grid; gap: 6px; }
  .feedback-field label {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    color: var(--color-text);
    font-size: 13px;
    font-weight: 600;
  }
  .feedback-field .counter { color: var(--color-text-muted); font-size: 11px; font-weight: 400; font-variant-numeric: tabular-nums; }
  .feedback-field textarea { min-height: 150px; background: var(--color-surface-solid); box-shadow: 0 0 0 1px var(--color-border); }
  .inline-error {
    margin: 0;
    padding: 7px 10px;
    border-radius: var(--radius-control);
    background: var(--color-danger-soft);
    color: var(--color-danger);
    font-size: 12px;
  }

  /* ---------- 页面框选与录制 ---------- */
  #pageSelectionMarker {
    position: fixed;
    z-index: 2147483640;
    border: 2px solid var(--color-brand);
    border-radius: 8px;
    background: rgba(var(--color-brand-rgb), .04);
    box-shadow: 0 0 0 1px rgba(0,0,0,.38) inset, 0 4px 18px rgba(0,0,0,.16);
    cursor: move;
    pointer-events: auto;
    touch-action: none;
    user-select: none;
  }
  #pageSelectionMarker.recording {
    border-color: var(--color-recording);
    background: rgba(255,81,74,.035);
    cursor: default;
    pointer-events: none;
    animation: markerPulse 1s ease-in-out infinite;
  }
  #pageSelectionMarker.recording .page-resize-handle { display: none; }
  @keyframes markerPulse { 50% { box-shadow: 0 0 0 4px rgba(255,81,74,.24); } }
  #selectionToolbar {
    position: fixed;
    z-index: 2147483644;
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 40px;
    padding: 4px;
    border: 1px solid var(--glass-border);
    border-radius: 99px;
    background: var(--glass-bg-strong);
    -webkit-backdrop-filter: var(--glass-filter);
    backdrop-filter: var(--glass-filter);
    color: var(--color-text);
    box-shadow: var(--shadow-float);
    white-space: nowrap;
  }
  #selectionRecordBtn {
    height: 32px;
    padding: 0 14px;
    border: 0;
    border-radius: 99px;
    background: var(--color-danger);
    color: var(--color-on-brand);
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  #selectionRecordBtn:hover { background: var(--color-danger-hover); }
  #selectionRecordBtn.recording { background: var(--color-danger-hover); }
  #selectionTimer {
    min-width: 58px;
    padding: 0 6px;
    color: var(--color-danger);
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  #selectionReselectBtn, #selectionClearBtn {
    height: 32px;
    min-width: 32px;
    padding: 0 12px;
    border: 0;
    border-radius: 99px;
    background: transparent;
    color: var(--color-text-secondary);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  #selectionClearBtn { padding: 0; }
  #selectionReselectBtn:hover, #selectionClearBtn:hover { background: var(--color-fill); color: var(--color-text); }
  #selectionToolbar button:disabled { opacity: .48; cursor: not-allowed; }

  #pageSelectOverlay {
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    cursor: crosshair;
    background: rgba(0,0,0,.26);
    user-select: none;
    touch-action: none;
  }
  #pageSelectBoundary {
    position: absolute;
    border: 2px dashed rgba(255,255,255,.9);
    border-radius: 8px;
    box-shadow: 0 0 0 9999px rgba(0,0,0,.12);
    pointer-events: none;
  }
  #pageSelectBox {
    position: absolute;
    display: none;
    border: 2px solid var(--color-brand);
    border-radius: 8px;
    background: var(--color-brand-soft);
    box-shadow: 0 0 0 9999px rgba(0,0,0,.36);
    pointer-events: none;
  }
  .page-select-hint {
    position: fixed;
    left: 50%;
    top: 18px;
    padding: 8px 16px;
    border-radius: 99px;
    background: var(--glass-bg-strong);
    -webkit-backdrop-filter: var(--glass-filter);
    backdrop-filter: var(--glass-filter);
    color: var(--color-text);
    font-size: 13px;
    font-weight: 600;
    box-shadow: var(--shadow-float);
    transform: translateX(-50%);
    pointer-events: none;
  }
  #pageSelectCancel {
    position: fixed;
    right: 18px;
    top: 16px;
    height: 38px;
    padding: 0 16px;
    border: 0;
    border-radius: 99px;
    background: var(--glass-bg-strong);
    -webkit-backdrop-filter: var(--glass-filter);
    backdrop-filter: var(--glass-filter);
    color: var(--color-text);
    font-weight: 600;
    box-shadow: var(--shadow-float);
    cursor: pointer;
  }

  #toast {
    position: fixed;
    left: 50%;
    bottom: 28px;
    z-index: 2147483646;
    max-width: min(520px, calc(100vw - 28px));
    transform: translateX(-50%);
    padding: 9px 16px;
    border: 1px solid var(--glass-border);
    border-radius: 99px;
    background: var(--glass-bg-strong);
    -webkit-backdrop-filter: var(--glass-filter);
    backdrop-filter: var(--glass-filter);
    color: var(--color-text);
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.45;
    box-shadow: var(--shadow-float);
    pointer-events: none;
  }
  #toast.error { color: var(--color-danger); }
  #toast.success { color: var(--color-success); }

  @media (prefers-reduced-motion: reduce) {
    #launcher,
    #progress,
    button,
    select,
    textarea,
    input { transition-duration: 0.01ms !important; }
    #launcher.recording,
    #pageSelectionMarker.recording,
    .sheet-layer,
    #editorSettingsScroll [role="tabpanel"] { animation: none !important; }
    #timelineFilmstrip { transition-duration: 0.01ms !important; }
  }

  @media (max-width: 540px) {
    #panel {
      right: max(10px, env(safe-area-inset-right));
      top: max(10px, env(safe-area-inset-top));
      width: calc(100vw - 20px);
      height: calc(100dvh - 20px);
      max-height: calc(100dvh - 20px);
    }
    .panel-resize-handle { display: none; }
    .header { min-height: 52px; cursor: default; }
    .icon-btn { width: 40px; height: 40px; }
    .segmented-option { height: 32px; }
    .dock { padding-bottom: max(12px, env(safe-area-inset-bottom)); }
    .action-dock .btn { min-height: 46px; }
    #pageSelectCancel { min-height: 44px; }
    #selectionRecordBtn, #selectionReselectBtn, #selectionClearBtn { min-height: 40px; }
  }
`;
    }
  });

  // src/ui/panel.html
  var require_panel2 = __commonJS({
    "src/ui/panel.html"(exports, module) {
      module.exports = '<button id="launcher" title="框选视频制作 GIF" aria-label="贝报GIF助手"></button>\n\n<section id="panel" class="hidden" aria-label="__SCRIPT_NAME__">\n  <div class="header">\n    <div class="title-row">\n      <span class="title-avatar" aria-hidden="true"></span>\n      <div class="title">贝报GIF助手</div>\n      <button id="versionBtn" type="button"></button>\n    </div>\n    <div class="header-actions">\n      <button id="feedbackBtn" class="icon-btn hidden" type="button" title="反馈" aria-label="反馈" aria-haspopup="dialog">\n        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.2 3.6c-.3.3-.8 0-.8-.4V16h0a1 1 0 0 1-1-1z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M8.5 8.8h7M8.5 11.8h4.5"/></svg>\n      </button>\n      <button id="settingsBtn" class="icon-btn" type="button" title="设置" aria-label="设置" aria-haspopup="dialog">\n        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M10.3 3.6a1.7 1.7 0 0 1 3.4 0l.1.6a1.7 1.7 0 0 0 2.5 1l.5-.3a1.7 1.7 0 0 1 2.4 2.4l-.3.5a1.7 1.7 0 0 0 1 2.5l.6.1a1.7 1.7 0 0 1 0 3.4l-.6.1a1.7 1.7 0 0 0-1 2.5l.3.5a1.7 1.7 0 0 1-2.4 2.4l-.5-.3a1.7 1.7 0 0 0-2.5 1l-.1.6a1.7 1.7 0 0 1-3.4 0l-.1-.6a1.7 1.7 0 0 0-2.5-1l-.5.3a1.7 1.7 0 0 1-2.4-2.4l.3-.5a1.7 1.7 0 0 0-1-2.5l-.6-.1a1.7 1.7 0 0 1 0-3.4l.6-.1a1.7 1.7 0 0 0 1-2.5l-.3-.5a1.7 1.7 0 0 1 2.4-2.4l.5.3a1.7 1.7 0 0 0 2.5-1z"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>\n      </button>\n      <button id="closeBtn" class="icon-btn" type="button" title="关闭" aria-label="关闭">\n        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>\n      </button>\n    </div>\n  </div>\n\n  <div class="body">\n    <div id="editStage" class="hidden">\n      <div class="workspace">\n        <div class="preview-toolbar">\n          <div class="aspect-switch segmented" role="group" aria-label="裁剪比例">\n            <button id="aspectFreeBtn" class="segmented-option edit-lockable" type="button" aria-pressed="true">自由</button>\n            <button id="aspectSquareBtn" class="segmented-option edit-lockable" type="button" aria-pressed="false">1:1</button>\n          </div>\n          <div id="previewPlaybackInfo" class="preview-playback-info hidden" aria-label="往返预览进度">\n            <span id="previewDirection">待预览</span>\n            <span id="previewCycleTime"></span>\n          </div>\n          <button id="editorScreenshotBtn" class="toolbar-btn edit-lockable" type="button" title="截取当前帧（裁剪区域，原始分辨率 PNG）" aria-label="截图">\n            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M8 5l1.5-2h5L16 5h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M12 8a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9z"/></svg>\n          </button>\n        </div>\n        <div id="editorPreviewWrap">\n          <div id="editorMotionLayer">\n            <video id="clipVideo" muted playsinline preload="auto"></video>\n            <video id="scrubVideo" muted playsinline preload="auto" aria-hidden="true"></video>\n            <canvas id="previewCanvas" aria-hidden="true"></canvas>\n            <div id="editorOverlay">\n              <div id="editorBoundary"></div>\n              <div id="editorCropBox">\n                <span id="cropSizeBadge" aria-hidden="true">-- × --</span>\n                <i class="crop-handle" data-resize="n"></i>\n                <i class="crop-handle" data-resize="s"></i>\n                <i class="crop-handle" data-resize="e"></i>\n                <i class="crop-handle" data-resize="w"></i>\n                <i class="crop-handle" data-resize="nw"></i>\n                <i class="crop-handle" data-resize="ne"></i>\n                <i class="crop-handle" data-resize="sw"></i>\n                <i class="crop-handle" data-resize="se"></i>\n              </div>\n            </div>\n            <div id="captionLayer"></div>\n          </div>\n        </div>\n\n        <div class="trim-block">\n          <button id="previewTrimBtn" class="play-btn edit-lockable" type="button" data-state="paused" aria-label="播放或暂停预览" title="播放 / 暂停预览"></button>\n          <div class="timeline-col">\n            <div id="timelineTrack" class="edit-lockable" aria-label="片段剪辑时间轴">\n              <div class="timeline-clip" aria-hidden="true">\n                <div id="timelineFilmstrip"></div>\n                <div id="timelineRail"></div>\n                <div id="timelineSelected"></div>\n              </div>\n              <div id="timelinePlayhead"></div>\n              <button id="timelineStartHandle" class="timeline-handle" type="button" data-timeline-handle="start" title="拖动设置起点" aria-label="起点"></button>\n              <button id="timelineEndHandle" class="timeline-handle" type="button" data-timeline-handle="end" title="拖动设置终点" aria-label="终点"></button>\n            </div>\n            <div class="timeline-labels">\n              <span id="trimStartValue">00:00.000</span>\n              <span id="trimSummary">1.00 秒</span>\n              <span id="trimEndValue">00:01.000</span>\n            </div>\n          </div>\n        </div>\n      </div>\n\n      <div id="editorSettingsScroll">\n        <div class="settings-tabs segmented wide" role="tablist" aria-label="编辑选项">\n          <button id="settingsTabExport" class="segmented-option" type="button" role="tab" aria-selected="true" aria-controls="settingsPanelExport">导出</button>\n          <button id="settingsTabEffects" class="segmented-option" type="button" role="tab" aria-selected="false" aria-controls="settingsPanelEffects">效果</button>\n          <button id="settingsTabText" class="segmented-option" type="button" role="tab" aria-selected="false" aria-controls="settingsPanelText">文字</button>\n        </div>\n        <section id="settingsPanelExport" class="settings-group" role="tabpanel" aria-labelledby="settingsTabExport">\n          <div class="setting-row">\n            <label id="resolutionLabel" for="resolutionButton">尺寸</label>\n            <select id="resolutionSelect" class="edit-lockable export-input" hidden></select>\n            <button id="resolutionButton" class="picker-trigger edit-lockable" type="button" role="combobox" aria-labelledby="resolutionLabel" aria-controls="resolutionMenu" aria-expanded="false">--</button>\n          </div>\n          <div class="setting-row">\n            <label for="fpsSelect">帧率</label>\n            <select id="fpsSelect" class="edit-lockable export-input" data-segmented>\n              <option value="8">8</option>\n              <option value="10">10</option>\n              <option value="12" selected>12</option>\n              <option value="15">15</option>\n              <option value="20">20</option>\n            </select>\n          </div>\n          <div class="setting-row">\n            <label for="qualitySelect">画质</label>\n            <select id="qualitySelect" class="edit-lockable export-input" data-segmented>\n              <option value="nai" title="误差扩散抖动 + 无损优化">高</option>\n              <option value="bei" title="轻度有损压缩" selected>中</option>\n              <option value="ran" title="更高压缩强度">低</option>\n            </select>\n          </div>\n        </section>\n        <section id="settingsPanelEffects" class="settings-group hidden" role="tabpanel" aria-labelledby="settingsTabEffects">\n          <div class="setting-row">\n            <label for="speedSelect">速度</label>\n            <select id="speedSelect" class="edit-lockable export-input" data-segmented>\n              <option value="0.75">0.75×</option>\n              <option value="1" selected>1×</option>\n              <option value="1.25">1.25×</option>\n              <option value="1.5">1.5×</option>\n            </select>\n          </div>\n          <div class="setting-row">\n            <label for="loopModeSelect">循环</label>\n            <select id="loopModeSelect" class="edit-lockable export-input" data-segmented>\n              <option value="none" selected>无</option>\n              <option value="pingpong">往返</option>\n              <option value="crossfade">淡入淡出</option>\n            </select>\n          </div>\n          <div class="setting-row">\n            <label for="cornerRadiusSelect">圆角</label>\n            <select id="cornerRadiusSelect" class="edit-lockable export-input" data-segmented>\n              <option value="0" selected>无</option>\n              <option value="0.04">4%</option>\n              <option value="0.08">8%</option>\n              <option value="0.12">12%</option>\n              <option value="0.16">16%</option>\n              <option value="0.24">24%</option>\n            </select>\n          </div>\n        </section>\n        <section id="settingsPanelText" class="settings-group text-group hidden" role="tabpanel" aria-labelledby="settingsTabText">\n          <div class="text-toolbar">\n            <div id="textLayerTabs" class="text-tabs"></div>\n            <button id="addTextBtn" class="small-btn edit-lockable" type="button">＋ 添加</button>\n          </div>\n          <div id="textEditorEmpty" class="text-empty">添加后可在画面上拖动文字。</div>\n          <div id="textEditor" class="hidden">\n            <textarea id="captionText" class="edit-lockable export-input" maxlength="120" rows="2" placeholder="输入文字"></textarea>\n            <div class="setting-row">\n              <label for="fontScale">大小</label>\n              <div class="range-control">\n                <input id="fontScale" class="edit-lockable export-input" type="range" min="0.035" max="0.30" step="0.005" value="0.09">\n                <span id="fontScaleValue">9%</span>\n              </div>\n            </div>\n            <div class="setting-row">\n              <label for="textColor">颜色</label>\n              <div class="color-row">\n                <button type="button" class="color-swatch edit-lockable" data-text-color="#ffffff" style="--swatch-color: #ffffff" aria-label="文字颜色 白色" aria-pressed="false" title="白色"></button>\n                <button type="button" class="color-swatch edit-lockable" data-text-color="#db7d74" style="--swatch-color: #db7d74" aria-label="文字颜色 #db7d74" aria-pressed="false" title="#db7d74"></button>\n                <button type="button" class="color-swatch edit-lockable" data-text-color="#576690" style="--swatch-color: #576690" aria-label="文字颜色 #576690" aria-pressed="false" title="#576690"></button>\n                <button type="button" class="color-swatch edit-lockable" data-text-color="#e799b0" style="--swatch-color: #e799b0" aria-label="文字颜色 #e799b0" aria-pressed="false" title="#e799b0"></button>\n                <button id="textColor" class="color-trigger edit-lockable export-input custom-color" type="button" value="#ffffff" title="自定义文字颜色" aria-label="自定义文字颜色" aria-haspopup="dialog" aria-controls="colorPicker" aria-expanded="false"></button>\n              </div>\n            </div>\n            <div class="setting-row">\n              <label for="strokeScale">描边</label>\n              <div class="stroke-control">\n                <select id="strokeScale" class="edit-lockable export-input" data-segmented>\n                  <option value="0.08">细</option>\n                  <option value="0.14" selected>标准</option>\n                  <option value="0.2">粗</option>\n                </select>\n                <button id="strokeColor" class="color-trigger edit-lockable export-input" type="button" value="#ffffff" title="描边颜色" aria-label="描边颜色" aria-haspopup="dialog" aria-controls="colorPicker" aria-expanded="false"></button>\n              </div>\n            </div>\n          </div>\n        </section>\n      </div>\n\n      <div class="dock">\n        <div id="status" class="hidden" role="status" aria-live="polite"></div>\n        <div id="progressWrap" class="progress-wrap hidden" role="progressbar" aria-label="GIF 导出进度" aria-valuemin="0" aria-valuemax="100"><div id="progress"></div></div>\n        <div id="mainActions" class="action-dock">\n          <button id="newRecordingBtn" class="btn secondary edit-lockable" type="button">重新录制</button>\n          <button id="generateBtn" class="btn primary edit-lockable" type="button"><span>导出 GIF</span><small id="actionEstimate">预计 --</small></button>\n        </div>\n        <div id="cancelExportWrap" class="action-dock one hidden">\n          <button id="cancelExportBtn" class="btn danger" type="button">取消导出</button>\n        </div>\n      </div>\n    </div>\n\n    <div id="settingsSheet" class="sheet-layer hidden" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">\n      <div class="sheet">\n        <div class="sheet-head">\n          <button id="settingsCloseBtn" class="icon-btn" type="button" title="返回编辑" aria-label="返回编辑">\n            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14.5 5.5L8 12l6.5 6.5"/></svg>\n          </button>\n          <h2 id="settingsTitle">设置</h2>\n        </div>\n        <div class="sheet-body">\n          <section class="sheet-card">\n            <label class="sheet-label" for="themeSelect">外观</label>\n            <select id="themeSelect" data-segmented>\n              <option value="system" selected>系统</option>\n              <option value="light">浅色</option>\n              <option value="dark">深色</option>\n            </select>\n          </section>\n          <section class="sheet-card">\n            <div class="sheet-row">\n              <div class="sheet-row-text">\n                <label class="sheet-label" for="shortcutInput">启动快捷键</label>\n              </div>\n              <input id="shortcutInput" class="shortcut-input" type="text" readonly title="点击后按下新快捷键" value="Ctrl+Z">\n            </div>\n            <div class="sheet-row">\n              <label class="sheet-label" for="screenshotShortcutInput">截图快捷键</label>\n              <input id="screenshotShortcutInput" class="shortcut-input" type="text" readonly value="P">\n            </div>\n          </section>\n          <section id="liveModeSwitch" class="sheet-card hidden" role="group" aria-labelledby="liveModeLabel">\n            <div class="sheet-label" id="liveModeLabel">直播剪辑方式</div>\n            <div class="segmented wide">\n              <button id="liveRewindModeBtn" type="button" class="segmented-option edit-lockable" aria-pressed="true">回溯</button>\n              <button id="liveForwardModeBtn" type="button" class="segmented-option edit-lockable" aria-pressed="false">录制</button>\n            </div>\n            <div class="sheet-hint">回溯可剪辑此前 60 秒。切到录制会清空缓存。</div>\n          </section>\n        </div>\n      </div>\n    </div>\n\n    <form id="feedbackSheet" class="sheet-layer hidden" role="dialog" aria-modal="true" aria-labelledby="feedbackTitle" novalidate>\n      <div class="sheet">\n        <div class="sheet-head">\n          <button id="feedbackCloseBtn" class="icon-btn" type="button" title="返回编辑" aria-label="返回编辑">\n            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14.5 5.5L8 12l6.5 6.5"/></svg>\n          </button>\n          <h2 id="feedbackTitle">反馈</h2>\n        </div>\n        <div class="sheet-body">\n          <div class="segmented wide" role="group" aria-label="反馈类型">\n            <button type="button" class="segmented-option" data-feedback-kind="issue" aria-pressed="true">问题反馈</button>\n            <button type="button" class="segmented-option" data-feedback-kind="suggestion" aria-pressed="false">功能建议</button>\n          </div>\n          <div class="feedback-field">\n            <label for="feedbackText"><span id="feedbackFieldLabel">遇到了什么问题</span><span id="feedbackCounter" class="counter">0/2000</span></label>\n            <textarea id="feedbackText" rows="7" maxlength="2000"></textarea>\n          </div>\n          <p id="feedbackError" class="inline-error hidden" role="alert"></p>\n          <button id="feedbackSubmitBtn" class="btn primary" type="submit" disabled>发送问题反馈</button>\n        </div>\n      </div>\n    </form>\n  </div>\n  <div id="resolutionMenu" class="picker-popup" role="listbox" aria-labelledby="resolutionLabel" hidden></div>\n  <div id="colorPicker" class="picker-popup color-picker" role="dialog" aria-label="颜色" hidden>\n    <div class="color-code-row">\n      <span class="color-preview" aria-hidden="true"></span>\n      <label for="colorHex">HEX</label>\n      <input id="colorHex" type="text" maxlength="7" spellcheck="false" autocomplete="off">\n    </div>\n    <label class="color-channel">R<input type="range" min="0" max="255" aria-label="红色"><output></output></label>\n    <label class="color-channel">G<input type="range" min="0" max="255" aria-label="绿色"><output></output></label>\n    <label class="color-channel">B<input type="range" min="0" max="255" aria-label="蓝色"><output></output></label>\n  </div>\n  <span class="panel-resize-handle" data-panel-resize="n" role="button" aria-label="调整窗口上边缘" tabindex="0"></span>\n  <span class="panel-resize-handle" data-panel-resize="s" role="button" aria-label="调整窗口下边缘" tabindex="0"></span>\n  <span class="panel-resize-handle" data-panel-resize="e" role="button" aria-label="调整窗口右边缘" tabindex="0"></span>\n  <span class="panel-resize-handle" data-panel-resize="w" role="button" aria-label="调整窗口左边缘" tabindex="0"></span>\n  <span class="panel-resize-handle" data-panel-resize="nw" role="button" aria-label="调整窗口左上角" tabindex="0"></span>\n  <span class="panel-resize-handle" data-panel-resize="ne" role="button" aria-label="调整窗口右上角" tabindex="0"></span>\n  <span class="panel-resize-handle" data-panel-resize="sw" role="button" aria-label="调整窗口左下角" tabindex="0"></span>\n  <span class="panel-resize-handle" data-panel-resize="se" role="button" aria-label="调整窗口右下角" tabindex="0"></span>\n</section>\n\n<div id="pageSelectionMarker" class="hidden">\n  <i class="page-resize-handle" data-resize="n"></i>\n  <i class="page-resize-handle" data-resize="s"></i>\n  <i class="page-resize-handle" data-resize="e"></i>\n  <i class="page-resize-handle" data-resize="w"></i>\n  <i class="page-resize-handle" data-resize="nw"></i>\n  <i class="page-resize-handle" data-resize="ne"></i>\n  <i class="page-resize-handle" data-resize="sw"></i>\n  <i class="page-resize-handle" data-resize="se"></i>\n</div>\n\n<div id="selectionToolbar" class="hidden">\n  <button id="selectionRecordBtn" type="button">● 录制</button>\n  <span id="selectionTimer" class="hidden">00:00.0</span>\n  <button id="selectionReselectBtn" type="button">重选</button>\n  <button id="selectionClearBtn" type="button" title="清除选区" aria-label="清除选区">✕</button>\n</div>\n\n<div id="pageSelectOverlay" class="hidden">\n  <div id="pageSelectBoundary"></div>\n  <div id="pageSelectBox"></div>\n  <div class="page-select-hint">拖动框选要录制的画面 · Esc 取消</div>\n  <button id="pageSelectCancel" type="button">取消</button>\n</div>\n\n<div id="toast" class="hidden" role="status" aria-live="polite"></div>\n';
    }
  });

  // src/ui/panel.js
  var require_panel3 = __commonJS({
    "src/ui/panel.js"(exports, module) {
      init_define_SCRIPT_METADATA();
      var panelCss = require_panel();
      var panelHtml = require_panel2();
      var SCRIPT_NAME_PLACEHOLDER = "__SCRIPT_NAME__";
      function buildPanelTemplate(scriptName) {
        const html = panelHtml.split(SCRIPT_NAME_PLACEHOLDER).join(String(scriptName || ""));
        return `<style>${panelCss}</style>${html}`;
      }
      module.exports = { buildPanelTemplate };
    }
  });

  // src/ui/elastic-nav-indicator.js
  var require_elastic_nav_indicator = __commonJS({
    "src/ui/elastic-nav-indicator.js"(exports, module) {
      init_define_SCRIPT_METADATA();
      /*!
       * Elastic Nav Indicator by Stealthis (2026), MIT License.
       * https://github.com/Foodhy/stealthis/tree/888a6b05bab131597e0b2a50b278f0141ad2402c/packages/content/resources/elastic-nav-indicator
       *
       * Permission is hereby granted, free of charge, to any person obtaining a copy
       * of this software and associated documentation files (the "Software"), to deal
       * in the Software without restriction, including without limitation the rights
       * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
       * copies of the Software, and to permit persons to whom the Software is
       * furnished to do so, subject to the following conditions:
       *
       * The above copyright notice and this permission notice shall be included in all
       * copies or substantial portions of the Software.
       *
       * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
       * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
       * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
       * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
       * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
       * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
       * SOFTWARE.
       */
      var Spring = class {
        value = 0;
        target = 0;
        velocity = 0;
        snap() {
          this.value = this.target;
          this.velocity = 0;
        }
        step(dt) {
          const force = -220 * (this.value - this.target) - 18 * this.velocity;
          this.velocity += force * dt;
          this.value += this.velocity * dt;
        }
        get settled() {
          return Math.abs(this.value - this.target) < 0.15 && Math.abs(this.velocity) < 3;
        }
      };
      function createElasticNavIndicator(thumb) {
        const view = thumb.ownerDocument.defaultView;
        const reduceMotion = view.matchMedia?.("(prefers-reduced-motion: reduce)");
        const left = new Spring();
        const width = new Spring();
        let lastTime = 0;
        let frame = null;
        function paint() {
          const scaleX = 1 + Math.min(0.55, Math.abs(left.velocity) * 35e-5);
          const scaleY = 1 / (1 + (scaleX - 1) * 0.65);
          thumb.style.width = `${width.value}px`;
          thumb.style.transform = `translateX(${left.value}px) scale(${scaleX}, ${scaleY})`;
        }
        function snap() {
          if (frame !== null) view.cancelAnimationFrame(frame);
          frame = null;
          left.snap();
          width.snap();
          paint();
        }
        function tick(time) {
          const dt = Math.min(0.05, (time - lastTime) / 1e3) || 0.016;
          lastTime = time;
          const step = dt / 4;
          for (let i = 0; i < 4; i++) {
            left.step(step);
            width.step(step);
          }
          if (reduceMotion?.matches || left.settled && width.settled) {
            snap();
            return;
          }
          paint();
          frame = view.requestAnimationFrame(tick);
        }
        return function moveTo(nextLeft, nextWidth, animate) {
          if (animate && nextLeft === left.target && nextWidth === width.target) return;
          left.target = nextLeft;
          width.target = nextWidth;
          if (!animate || reduceMotion?.matches || !view.requestAnimationFrame) {
            snap();
          } else if (frame === null) {
            lastTime = view.performance.now();
            frame = view.requestAnimationFrame(tick);
          }
        };
      }
      module.exports = { createElasticNavIndicator };
    }
  });

  // src/ui/controls.js
  var require_controls = __commonJS({
    "src/ui/controls.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var { createElasticNavIndicator } = require_elastic_nav_indicator();
      var SEGMENTED_SELECTOR = "select[data-segmented]";
      var syncers = /* @__PURE__ */ new WeakMap();
      function syncSegmentedSelect(select) {
        syncers.get(select)?.();
      }
      function enhanceSegmentedSelect(select) {
        if (!select || select.dataset.segmentedReady === "true") return null;
        const doc = select.ownerDocument;
        const group = doc.createElement("div");
        group.className = "segmented";
        group.setAttribute("role", "radiogroup");
        const labelledBy = select.id ? select.getRootNode().querySelector?.(`label[for="${select.id}"]`) : null;
        if (labelledBy) {
          if (!labelledBy.id) labelledBy.id = `${select.id}Label`;
          group.setAttribute("aria-labelledby", labelledBy.id);
        } else if (select.getAttribute("aria-label")) {
          group.setAttribute("aria-label", select.getAttribute("aria-label"));
        }
        select.dataset.segmentedReady = "true";
        select.hidden = true;
        select.tabIndex = -1;
        select.setAttribute("aria-hidden", "true");
        select.insertAdjacentElement("afterend", group);
        const buttons = () => Array.from(group.querySelectorAll(".segmented-option"));
        function sync() {
          const current = select.value;
          for (const button of buttons()) {
            const checked = button.dataset.value === current;
            button.setAttribute("aria-checked", String(checked));
            button.tabIndex = checked ? 0 : -1;
          }
        }
        function render() {
          for (const button of buttons()) button.remove();
          for (const option of Array.from(select.options)) {
            const button = doc.createElement("button");
            button.type = "button";
            button.className = "segmented-option";
            button.classList.toggle("edit-lockable", select.classList.contains("edit-lockable"));
            button.setAttribute("role", "radio");
            button.dataset.value = option.value;
            button.textContent = option.textContent;
            if (option.title) button.title = option.title;
            button.disabled = select.disabled;
            group.appendChild(button);
          }
          sync();
        }
        function choose(value, focus) {
          const target = buttons().find((button) => button.dataset.value === value);
          if (!target || target.disabled) return;
          if (focus) target.focus();
          if (select.value === value) return;
          select.value = value;
          const EventCtor = doc.defaultView?.Event || Event;
          select.dispatchEvent(new EventCtor("input", { bubbles: true }));
          select.dispatchEvent(new EventCtor("change", { bubbles: true }));
        }
        group.addEventListener("click", (event) => {
          const button = event.target.closest?.(".segmented-option");
          if (button && group.contains(button)) choose(button.dataset.value, false);
        });
        group.addEventListener("keydown", (event) => {
          const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
          const all = buttons();
          let index = all.findIndex((button) => button.dataset.value === select.value);
          if (event.key === "Home") index = 0;
          else if (event.key === "End") index = all.length - 1;
          else if (step) index = Math.min(all.length - 1, Math.max(0, index + step));
          else return;
          event.preventDefault();
          if (all[index]) choose(all[index].dataset.value, true);
        });
        syncers.set(select, sync);
        select.addEventListener("change", sync);
        select.addEventListener("input", sync);
        const View = doc.defaultView;
        if (View?.MutationObserver) {
          new View.MutationObserver(render).observe(select, { childList: true, subtree: true });
        }
        render();
        return group;
      }
      function enhanceSegmentedSelects(root) {
        return Array.from(root.querySelectorAll(SEGMENTED_SELECTOR)).map(enhanceSegmentedSelect).filter(Boolean);
      }
      function bindSheet(sheet, { openers = [], closers = [], onOpen, onClose } = {}) {
        let returnFocus = null;
        const isOpen = () => !sheet.classList.contains("hidden");
        function setOpen(open, opener = null) {
          if (open === isOpen()) return;
          sheet.classList.toggle("hidden", !open);
          for (const button of openers) button.setAttribute("aria-expanded", String(open));
          if (open) {
            returnFocus = opener;
            onOpen?.();
          } else {
            onClose?.();
            const target = returnFocus;
            returnFocus = null;
            target?.focus?.();
          }
        }
        for (const button of openers) {
          button.setAttribute("aria-expanded", "false");
          button.addEventListener("click", () => setOpen(!isOpen(), button));
        }
        for (const button of closers) button.addEventListener("click", () => setOpen(false));
        sheet.addEventListener("keydown", (event) => {
          if (event.key !== "Escape" || event.defaultPrevented) return;
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
        });
        return { open: (opener) => setOpen(true, opener), close: () => setOpen(false), isOpen };
      }
      function bindTabs(tablist, { onChange } = {}) {
        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        const root = tablist.getRootNode();
        const panelOf = (tab) => root.getElementById?.(tab.getAttribute("aria-controls"));
        function select(tab, focus = false) {
          if (!tab) return;
          for (const item of tabs) {
            const selected = item === tab;
            item.setAttribute("aria-selected", String(selected));
            item.tabIndex = selected ? 0 : -1;
            panelOf(item)?.classList.toggle("hidden", !selected);
          }
          if (focus) tab.focus();
          onChange?.(tab);
        }
        tablist.addEventListener("click", (event) => {
          const tab = event.target.closest?.('[role="tab"]');
          if (tab && tabs.includes(tab)) select(tab);
        });
        tablist.addEventListener("keydown", (event) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
          if (!step) return;
          event.preventDefault();
          const current = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
          select(tabs[(current + step + tabs.length) % tabs.length], true);
        });
        select(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);
        return { select: (id) => select(tabs.find((tab) => tab.id === id)) };
      }
      var SELECTED = '.segmented-option[aria-checked="true"], .segmented-option[aria-pressed="true"], .segmented-option[aria-selected="true"]';
      function animateSegmentedGroup(group) {
        if (group.querySelector(":scope > .segmented-thumb")) return;
        const doc = group.ownerDocument;
        const View = doc.defaultView;
        const thumb = doc.createElement("span");
        thumb.className = "segmented-thumb";
        thumb.setAttribute("aria-hidden", "true");
        group.prepend(thumb);
        group.classList.add("has-thumb");
        const moveTo = createElasticNavIndicator(thumb);
        thumb.hidden = true;
        let frame = 0;
        function place(animate) {
          const selected = group.querySelector(SELECTED);
          const width = selected?.offsetWidth || 0;
          if (!width) {
            if (!thumb.hidden) moveTo(0, 0, false);
            thumb.hidden = true;
            return;
          }
          thumb.style.top = `${selected.offsetTop}px`;
          thumb.style.height = `${selected.offsetHeight}px`;
          moveTo(selected.offsetLeft, width, animate && !thumb.hidden);
          thumb.hidden = false;
        }
        function schedule(animate) {
          if (frame) View?.cancelAnimationFrame?.(frame);
          const run = () => {
            frame = 0;
            place(animate);
          };
          frame = View?.requestAnimationFrame ? View.requestAnimationFrame(run) : (run(), 0);
        }
        if (View?.MutationObserver) {
          new View.MutationObserver((records) => schedule(records.every((record) => record.type === "attributes"))).observe(group, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ["aria-checked", "aria-pressed", "aria-selected"]
          });
        }
        if (View?.ResizeObserver) new View.ResizeObserver(() => schedule(false)).observe(group);
        place(false);
      }
      function animateSegmentedGroups(root) {
        root.querySelectorAll(".segmented").forEach(animateSegmentedGroup);
      }
      module.exports = {
        enhanceSegmentedSelects,
        enhanceSegmentedSelect,
        syncSegmentedSelect,
        animateSegmentedGroups,
        bindSheet,
        bindTabs
      };
    }
  });

  // src/ui/pickers.js
  var require_pickers = __commonJS({
    "src/ui/pickers.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      function bindPanelPickers(root) {
        const byId = (id) => root.getElementById(id);
        const panel = byId("panel");
        const source = byId("resolutionSelect");
        const sizeButton = byId("resolutionButton");
        const menu = byId("resolutionMenu");
        const colors = [byId("textColor"), byId("strokeColor")];
        const picker = byId("colorPicker");
        const hex = byId("colorHex");
        const channels = [...picker.querySelectorAll('input[type="range"]')];
        const doc = panel.ownerDocument;
        const view = doc.defaultView;
        let anchor = null;
        let surface = null;
        let listeners;
        let observer;
        let highlighted = -1;
        function close(restoreFocus = false) {
          if (!anchor) return;
          const previous = anchor;
          listeners.abort();
          observer?.disconnect();
          surface.hidden = true;
          previous.setAttribute("aria-expanded", "false");
          previous.removeAttribute("aria-activedescendant");
          anchor = null;
          surface = null;
          if (restoreFocus) previous.focus({ preventScroll: true });
        }
        function position() {
          const frame = panel.getBoundingClientRect();
          const rect = anchor.getBoundingClientRect();
          const scrollArea = anchor.closest("#editorSettingsScroll")?.getBoundingClientRect();
          if (anchor.disabled || scrollArea?.height && (rect.bottom <= scrollArea.top || rect.top >= scrollArea.bottom)) {
            close();
            return;
          }
          const gap = 4;
          const top = Math.max(0, frame.top) + gap;
          const bottom = Math.min(view.innerHeight, frame.bottom) - gap;
          const left = Math.max(0, frame.left) + gap;
          const right = Math.min(view.innerWidth, frame.right) - gap;
          surface.style.width = `${Math.min(right - left, surface === menu ? rect.width : 224)}px`;
          const below = bottom - rect.bottom - gap;
          const above = rect.top - top - gap;
          const upwards = below < surface.scrollHeight + 2 && above > below;
          surface.style.maxHeight = `${Math.max(0, upwards ? above : below)}px`;
          const x = Math.max(left, Math.min(rect.left, right - surface.offsetWidth));
          const y = upwards ? rect.top - gap - surface.offsetHeight : rect.bottom + gap;
          surface.style.left = `${x - frame.left - panel.clientLeft}px`;
          surface.style.top = `${y - frame.top - panel.clientTop}px`;
        }
        function open(button, popup) {
          close();
          anchor = button;
          surface = popup;
          popup.hidden = false;
          button.setAttribute("aria-expanded", "true");
          listeners = new view.AbortController();
          const capture = { capture: true, signal: listeners.signal };
          function outside(event) {
            const path = event.composedPath();
            if (!path.includes(button) && !path.includes(popup)) close();
          }
          doc.addEventListener("pointerdown", outside, capture);
          doc.addEventListener("focusin", outside, capture);
          root.addEventListener("scroll", (event) => {
            if (!popup.contains(event.target)) position();
          }, capture);
          view.addEventListener("resize", position, capture);
          root.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            close(true);
          }, capture);
          if (view.ResizeObserver) {
            observer = new view.ResizeObserver(() => {
              if (anchor !== button) return;
              if (!button.getClientRects().length || button.disabled) close();
              else position();
            });
            observer.observe(panel);
            observer.observe(button);
          }
          position();
        }
        function highlight(index) {
          highlighted = Math.max(0, Math.min(index, menu.children.length - 1));
          for (const [i, row2] of [...menu.children].entries()) row2.classList.toggle("highlighted", i === highlighted);
          const row = menu.children[highlighted];
          if (!row) return;
          sizeButton.setAttribute("aria-activedescendant", row.id);
          if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop;
          else if (row.offsetTop + row.offsetHeight > menu.scrollTop + menu.clientHeight) {
            menu.scrollTop = row.offsetTop + row.offsetHeight - menu.clientHeight;
          }
        }
        function renderSize() {
          sizeButton.textContent = source.selectedOptions[0]?.textContent || "--";
          if (surface !== menu) return;
          menu.replaceChildren(...[...source.options].map((option, index) => {
            const row = doc.createElement("div");
            row.id = `resolutionOption${index}`;
            row.setAttribute("role", "option");
            row.setAttribute("aria-selected", String(option.selected));
            row.textContent = option.textContent;
            return row;
          }));
          position();
          highlight(source.selectedIndex);
        }
        function openSize() {
          if (!source.options.length || source.disabled) return;
          open(sizeButton, menu);
          renderSize();
        }
        function chooseSize(index) {
          close(true);
          if (source.disabled || !source.options[index] || index === source.selectedIndex) return;
          source.selectedIndex = index;
          for (const type of ["input", "change"]) source.dispatchEvent(new view.Event(type, { bubbles: true }));
        }
        sizeButton.addEventListener("click", () => surface === menu ? close() : openSize());
        sizeButton.addEventListener("keydown", (event) => {
          const key = event.key;
          if (key === "Tab") {
            close();
            return;
          }
          if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(key)) return;
          event.preventDefault();
          event.stopPropagation();
          if (surface !== menu) {
            openSize();
            if (key !== "Home" && key !== "End") return;
          }
          if (key === "Enter" || key === " ") chooseSize(highlighted);
          else if (key === "Home") highlight(0);
          else if (key === "End") highlight(menu.children.length - 1);
          else highlight(highlighted + (key === "ArrowDown" ? 1 : -1));
        });
        menu.addEventListener("pointerover", (event) => {
          const row = event.target.closest('[role="option"]');
          if (row) highlight([...menu.children].indexOf(row));
        });
        menu.addEventListener("pointerdown", (event) => event.preventDefault());
        menu.addEventListener("click", (event) => {
          const row = event.target.closest('[role="option"]');
          if (row) chooseSize([...menu.children].indexOf(row));
        });
        new view.MutationObserver(renderSize).observe(source, { childList: true, subtree: true, characterData: true });
        source.addEventListener("input", renderSize);
        source.addEventListener("change", renderSize);
        renderSize();
        function syncColors() {
          for (const button of colors) button.style.setProperty("--picked-color", button.value);
          if (surface !== picker) return;
          const rawValue = String(anchor.value || "");
          const value = /^#[0-9a-f]{6}$/i.test(rawValue) ? rawValue : "#000000";
          picker.style.setProperty("--picked-color", value);
          hex.value = value.toUpperCase();
          const rgb = channels.map((_, i) => parseInt(value.slice(1 + 2 * i, 3 + 2 * i), 16));
          channels.forEach((channel, i) => {
            channel.value = rgb[i];
            channel.nextElementSibling.value = rgb[i];
            const endpoint = (max) => rgb.map((v, j) => i === j ? max : v).join(" ");
            channel.style.setProperty("--range-track", `linear-gradient(to right, rgb(${endpoint(0)}), rgb(${endpoint(255)}))`);
          });
        }
        function applyColor(value) {
          if (surface !== picker || anchor.disabled || anchor.value === value) return;
          anchor.value = value;
          anchor.dispatchEvent(new view.Event("input", { bubbles: true }));
          syncColors();
        }
        for (const button of colors) {
          button.addEventListener("click", () => {
            if (anchor === button) {
              close();
              return;
            }
            open(button, picker);
            picker.setAttribute("aria-label", button.getAttribute("aria-label"));
            syncColors();
            hex.focus({ preventScroll: true });
            hex.select();
          });
        }
        for (const channel of channels) {
          channel.addEventListener("input", () => {
            applyColor("#" + channels.map((input) => Number(input.value).toString(16).padStart(2, "0")).join(""));
          });
        }
        hex.addEventListener("input", () => {
          const match = /^#?([a-f0-9]{6})$/i.exec(hex.value);
          if (match) applyColor("#" + match[1].toLowerCase());
        });
        hex.addEventListener("blur", syncColors);
        picker.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === "Tab" && (event.shiftKey ? event.target === hex : event.target === channels.at(-1))) {
            if (event.key === "Enter") event.preventDefault();
            close(true);
          }
        });
        syncColors();
        return { close, syncColors };
      }
      module.exports = { bindPanelPickers };
    }
  });

  // src/ui/feedback.js
  var require_feedback = __commonJS({
    "src/ui/feedback.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var KINDS = Object.freeze({
        issue: Object.freeze({
          label: "问题反馈",
          field: "遇到了什么问题",
          placeholder: "在哪个页面、做了什么操作、出现了什么情况。需要回复的话，可以留下联系方式。"
        }),
        suggestion: Object.freeze({
          label: "功能建议",
          field: "想要什么功能或改进",
          placeholder: "想用它做什么、现在哪里不方便。需要回复的话，可以留下联系方式。"
        })
      });
      var FAILURES = Object.freeze({
        rate_limited: "提交太频繁了，请过一分钟再试。",
        failed: "没有发送成功，请检查网络后重试。"
      });
      function bindFeedbackForm({ form, send, onSent, limit = 2e3 }) {
        const $ = (selector) => form.querySelector(selector);
        const textarea = $("#feedbackText");
        const counter = $("#feedbackCounter");
        const fieldLabel = $("#feedbackFieldLabel");
        const error = $("#feedbackError");
        const submit = $("#feedbackSubmitBtn");
        const kindButtons = Array.from(form.querySelectorAll("[data-feedback-kind]"));
        let kind = "issue";
        let sending = false;
        function setError(message) {
          error.textContent = message || "";
          error.classList.toggle("hidden", !message);
        }
        function render() {
          const current = KINDS[kind];
          for (const button of kindButtons) {
            button.setAttribute("aria-pressed", String(button.dataset.feedbackKind === kind));
            button.disabled = sending;
          }
          fieldLabel.textContent = current.field;
          textarea.placeholder = current.placeholder;
          textarea.disabled = sending;
          counter.textContent = `${textarea.value.length}/${limit}`;
          submit.disabled = sending || !textarea.value.trim();
          submit.textContent = sending ? "正在发送…" : `发送${current.label}`;
        }
        for (const button of kindButtons) {
          button.addEventListener("click", () => {
            if (sending || !KINDS[button.dataset.feedbackKind]) return;
            kind = button.dataset.feedbackKind;
            setError("");
            render();
          });
        }
        textarea.addEventListener("input", () => {
          setError("");
          render();
        });
        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          const message = textarea.value.trim();
          if (!message || sending) return;
          sending = true;
          setError("");
          render();
          let result = "failed";
          try {
            result = await send(kind, message);
          } catch (_) {
            result = "failed";
          }
          sending = false;
          if (result !== "sent") {
            setError(FAILURES[result] || FAILURES.failed);
            render();
            return;
          }
          const label = KINDS[kind].label;
          textarea.value = "";
          render();
          onSent?.(label);
        });
        render();
        return {
          focus: () => textarea.focus({ preventScroll: true }),
          reset() {
            if (sending) return;
            setError("");
            render();
          }
        };
      }
      module.exports = { bindFeedbackForm, FEEDBACK_KINDS: KINDS };
    }
  });

  // src/log-redaction.js
  var require_log_redaction = __commonJS({
    "src/log-redaction.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var REDACTED = "[REDACTED]";
      var secretNames = /* @__PURE__ */ new Set([
        "cookie",
        "setcookie",
        "authorization",
        "proxyauthorization",
        "password",
        "passwd",
        "token",
        "accesstoken",
        "refreshtoken",
        "idtoken",
        "authtoken",
        "bearertoken",
        "apikey",
        "secret",
        "clientsecret",
        "apisecret",
        "secretkey",
        "privatekey",
        "accesskeyid",
        "secretaccesskey",
        "signature",
        "sign",
        "authkey",
        "auth",
        "sessdata",
        "bilijct",
        "wrid",
        "wssecret",
        "upsig",
        "hdnts",
        "hdnea"
      ]);
      function secretName(name) {
        const normalized = name.toLowerCase().replace(/[-_\s]/g, "");
        return secretNames.has(normalized) || /(?:token|cookie|password|secret|signature|apikey)$/.test(normalized) || /^(?:xamz|xgoog)(?:credential|signature|securitytoken)$/.test(normalized) || /^(?:xapi|xauth)(?:key|token)$/.test(normalized);
      }
      function redactUrl(raw) {
        try {
          const url = new URL(raw);
          if (url.username || url.password) {
            url.username = REDACTED;
            url.password = "";
          }
          for (const key of new Set(url.searchParams.keys())) {
            if (secretName(key)) url.searchParams.set(key, REDACTED);
          }
          if (url.hash.includes("=")) {
            const fragment = new URLSearchParams(url.hash.slice(1));
            for (const key of new Set(fragment.keys())) {
              if (secretName(key)) fragment.set(key, REDACTED);
            }
            url.hash = fragment.toString();
          }
          return url.href;
        } catch {
          return raw;
        }
      }
      function redactText(value) {
        return value.replace(/https?:\/\/[^\s<>"']+/gi, redactUrl).replace(
          /\b((?:set-cookie|cookie|proxy-authorization|authorization)\s*[:=])\s*[^\r\n]*/gi,
          (_, prefix) => `${prefix} ${REDACTED}`
        ).replace(/\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, REDACTED).replace(
          /(["']?)([A-Za-z][A-Za-z0-9_-]*)\1\s*([=:])\s*(\[REDACTED\]|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s,;&}\]]+)/g,
          (match, quote, key, separator) => secretName(key) ? `${quote}${key}${quote}${separator}${REDACTED}` : match
        );
      }
      function redactContext(value) {
        if (typeof value === "string") return redactText(value);
        if (Array.isArray(value)) return value.map(redactContext);
        if (value !== null && typeof value === "object") {
          return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [key, secretName(key) ? REDACTED : redactContext(item)])
          );
        }
        return value;
      }
      module.exports = { redactText, redactContext };
    }
  });

  // src/diagnostics.js
  var require_diagnostics = __commonJS({
    "src/diagnostics.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var { redactText } = require_log_redaction();
      var SOURCE = "bella-gif-helper";
      var FEEDBACK_LIMIT = 2e3;
      var HEARTBEAT_MS = 1e4;
      var STALL_MS = 3e4;
      var MAX_BODY_BYTES = 65536;
      var QUEUE_LIMIT = 32;
      var EVENT_LIMIT = 40;
      var idle = Object.freeze({
        stage() {
        },
        progress() {
        },
        event() {
        },
        update() {
        },
        startExport() {
        },
        cancelExport() {
        },
        abandon() {
        },
        finish() {
        },
        fail() {
        }
      });
      function text(value, limit) {
        if (typeof value !== "string") return void 0;
        return redactText(value.slice(0, 65536)).replace(/https?:\/\/[^\s<>"']+/gi, (raw) => {
          try {
            const url = new URL(raw);
            return `${url.origin}${url.pathname}`;
          } catch (_) {
            return raw.split(/[?#]/, 1)[0];
          }
        }).slice(0, limit);
      }
      var number = (value) => typeof value === "number" && Number.isFinite(value) ? value : void 0;
      var fact = (value) => typeof value === "string" ? text(value, 256) : typeof value === "boolean" ? value : number(value);
      function facts(data) {
        if (!data || typeof data !== "object") return {};
        const out = {};
        let count = 0;
        for (const [key, value] of Object.entries(data)) {
          if (count >= 8) break;
          const clean = fact(value);
          if (clean !== void 0) {
            out[key.slice(0, 32)] = clean;
            count += 1;
          }
        }
        return out;
      }
      function describe(error) {
        if (!error || typeof error !== "object") return { message: text(String(error), 512) };
        const result = { name: text(error.name, 128), message: text(error.message, 512) };
        if (typeof error.status === "number") result.status = error.status;
        if (error.code !== void 0) result.code = fact(error.code);
        return result;
      }
      function errorDetail(error) {
        if (!error || typeof error !== "object") return void 0;
        const detail = describe(error);
        const causes = [];
        const seen = /* @__PURE__ */ new Set([error]);
        for (let cause = error.cause; cause && causes.length < 3 && !seen.has(cause); cause = cause && cause.cause) {
          seen.add(cause);
          causes.push(describe(cause));
        }
        if (causes.length) detail.causes = causes;
        return detail;
      }
      var PAGE_HOSTS = ["www.bilibili.com", "bilibili.com", "live.bilibili.com", "m.bilibili.com"];
      function pageIdentity(value) {
        try {
          const url = new URL(value);
          if (!PAGE_HOSTS.includes(url.hostname)) return void 0;
          const part = url.searchParams.get("p");
          return `${url.origin}${url.pathname}${part && /^\d+$/.test(part) ? `?p=${part}` : ""}`.slice(0, 1024);
        } catch (_) {
          return void 0;
        }
      }
      function snapshot(details = {}) {
        const clip = details.clip || {};
        const selection = details.selection || {};
        const settings = details.settings || {};
        return {
          page: pageIdentity(details.pageUrl),
          mode: text(details.mode, 32),
          clip: details.clip ? {
            kind: text(clip.kind, 32),
            duration: number(clip.duration),
            width: number(clip.width),
            height: number(clip.height)
          } : void 0,
          selection: details.selection ? {
            start: number(selection.start),
            end: number(selection.end),
            sourceStart: number(selection.sourceStart),
            sourceEnd: number(selection.sourceEnd),
            liveStartAt: text(selection.liveStartAt, 32),
            liveEndAt: text(selection.liveEndAt, 32)
          } : void 0,
          settings: details.settings ? {
            fps: number(settings.fps),
            quality: text(settings.quality, 16),
            width: number(settings.width),
            height: number(settings.height),
            speed: number(settings.speed),
            loopMode: text(settings.loopMode, 16),
            cornerRadius: number(settings.cornerRadius),
            frames: number(settings.frames),
            textLayers: number(settings.textLayers)
          } : void 0,
          estimatedBytes: number(details.estimatedBytes)
        };
      }
      function post(request, endpoint, body) {
        return new Promise((resolve) => {
          try {
            request({
              method: "POST",
              url: endpoint,
              anonymous: true,
              timeout: 8e3,
              headers: { "Content-Type": "application/json" },
              data: body,
              onload: (result) => resolve(result.status),
              onerror: () => resolve(0),
              ontimeout: () => resolve(0),
              onabort: () => resolve(null)
            });
          } catch (_) {
            resolve(null);
          }
        });
      }
      async function transferNeedsRetry(request, endpoint, body) {
        const status = await post(request, endpoint, body);
        return status === 0 || status === 429 || status >= 500;
      }
      function createDiagnosticReporter({
        endpoint = "",
        request,
        version = "0.0.0",
        userAgent = "",
        online = () => globalThis.navigator?.onLine !== false,
        id = () => crypto.randomUUID(),
        wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
        now = () => performance.now(),
        clock = () => (/* @__PURE__ */ new Date()).toISOString(),
        every = (fn, ms) => setInterval(fn, ms),
        cancelTimer = (timer) => clearInterval(timer),
        visibility = () => globalThis.document?.visibilityState ?? "unknown"
      } = {}) {
        const enabled = Boolean(endpoint) && typeof request === "function";
        let pending = 0;
        let dropped = 0;
        const queue = [];
        async function send(item) {
          try {
            if (await transferNeedsRetry(request, endpoint, item.body)) {
              await wait(1e3);
              if (online()) await transferNeedsRetry(request, endpoint, item.body);
            }
          } catch (_) {
          } finally {
            pending -= 1;
            pump();
          }
        }
        function pump() {
          while (pending < 2 && queue.length) {
            pending += 1;
            void send(queue.shift());
          }
        }
        function enqueue(item) {
          if (!online()) {
            dropped += 1;
            return;
          }
          const obsolete = queue.findIndex((old) => old.operation === item.operation && old.periodic);
          if (obsolete >= 0) queue.splice(obsolete, 1);
          if (queue.length >= QUEUE_LIMIT) {
            const expendable = queue.findIndex((old) => old.periodic);
            if (item.periodic && expendable < 0) {
              dropped += 1;
              return;
            }
            queue.splice(Math.max(0, expendable), 1);
            dropped += 1;
          }
          queue.push(item);
          pump();
        }
        function begin(action, details = {}) {
          if (!enabled) return idle;
          const isSession = action === "session";
          const context = { ...snapshot(details), stage: "starting", timeline: [] };
          if (isSession) context.events = [];
          const operation = id();
          const started = now();
          const startedAt = clock();
          const stageTimes = {};
          const lifecycle = action === "export" || isSession;
          let finished = false;
          let sequence = 0;
          let timer;
          let stageStarted = started;
          let lastAdvance = started;
          let lastSent = -Infinity;
          let signature;
          let nextHeartbeat = started + HEARTBEAT_MS;
          let warned = false;
          let dirty = false;
          let exporting = action === "export";
          function ensureTimer() {
            if (timer !== void 0 || finished) return;
            nextHeartbeat = now() + HEARTBEAT_MS;
            timer = every(() => {
              if (finished) return;
              if (exporting) {
                const stalled = now() - lastAdvance >= STALL_MS;
                publish(stalled ? "stalled" : "progress", stalled ? "导出进度暂未推进" : "导出运行中", void 0, true);
              } else if (dirty) {
                publish("active", "会话运行中", void 0, true);
              }
              nextHeartbeat = now() + HEARTBEAT_MS;
            }, HEARTBEAT_MS);
            timer?.unref?.();
          }
          function point() {
            context.timeline.push({
              elapsedMs: Math.max(0, now() - started),
              stage: context.stage,
              fraction: number(context.progress?.fraction),
              frames: number(context.progress?.frames)
            });
            if (context.timeline.length > 60) context.timeline = context.timeline.filter((_, i) => i >= 30 || i % 2 === 0);
          }
          function stage(value) {
            const next = text(value, 64);
            if (finished || !next || next === context.stage) return;
            const time = now();
            stageTimes[context.stage] = (stageTimes[context.stage] ?? 0) + Math.max(0, time - stageStarted);
            context.stage = next;
            stageStarted = time;
            lastAdvance = time;
            point();
          }
          function publish(outcome, message, error, periodic = false) {
            if (!lifecycle && outcome !== "failed") return;
            try {
              const time = now();
              const elapsedMs = Math.max(0, time - started);
              dirty = false;
              lastSent = time;
              if (exporting || action === "export") point();
              const runtime = {
                visibility: visibility(),
                noAdvanceMs: Math.max(0, time - lastAdvance),
                timerDelayMs: periodic ? Math.max(0, time - nextHeartbeat) : 0,
                droppedLogs: dropped,
                hardwareConcurrency: number(globalThis.navigator?.hardwareConcurrency),
                deviceMemoryGiB: number(globalThis.navigator?.deviceMemory)
              };
              const heap = globalThis.performance?.memory;
              if (heap) runtime.jsHeapBytes = number(heap.usedJSHeapSize);
              const level = outcome === "failed" ? "error" : outcome === "stalled" || warned ? "warn" : "info";
              const payload = {
                id: `${operation}:${sequence}`,
                source: SOURCE,
                event: `${action}_${outcome}`,
                level,
                version,
                message: text(message, 4096) || "运行记录",
                context: {
                  ...context,
                  browser: text(userAgent, 512),
                  operation: {
                    id: operation,
                    action,
                    outcome,
                    sequence,
                    startedAt,
                    clientAt: clock(),
                    elapsedMs
                  },
                  stageTimes: {
                    ...stageTimes,
                    [context.stage]: (stageTimes[context.stage] ?? 0) + Math.max(0, time - stageStarted)
                  },
                  runtime,
                  ...error ? { errorName: text(error.name, 128), error: errorDetail(error), stack: text(error.stack, 8192) } : {}
                }
              };
              sequence += 1;
              let body = JSON.stringify(payload);
              if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
                payload.context.stack = void 0;
                payload.context.truncated = true;
                payload.message = payload.message.slice(0, 1024);
                body = JSON.stringify(payload);
              }
              if (new TextEncoder().encode(body).byteLength <= MAX_BODY_BYTES) enqueue({ body, operation, periodic });
            } catch (_) {
            }
          }
          function complete(outcome, message, error) {
            if (finished) return;
            finished = true;
            exporting = false;
            if (timer !== void 0) cancelTimer(timer);
            publish(outcome, message, error);
          }
          function update(nextDetails = {}) {
            if (finished) return;
            for (const [key, value] of Object.entries(snapshot(nextDetails))) {
              if (value !== void 0) context[key] = value;
            }
          }
          function recordEvent(name, data, { warn = false } = {}) {
            if (finished || !isSession) return;
            const cleanName = text(name, 32);
            if (!cleanName) return;
            context.events.push({ t: Math.round(Math.max(0, now() - started)), name: cleanName, ...facts(data) });
            if (context.events.length > EVENT_LIMIT) {
              context.events = context.events.filter((_, i) => i >= EVENT_LIMIT / 2 || i % 2 === 0);
            }
            if (warn) warned = true;
            ensureTimer();
            if (!exporting) {
              if (now() - lastSent >= HEARTBEAT_MS) publish("active", "会话运行中", void 0, true);
              else dirty = true;
            }
          }
          if (action === "export") {
            publish("started", "导出开始");
            ensureTimer();
          }
          return {
            stage,
            update,
            event: recordEvent,
            startExport(nextDetails = {}) {
              if (finished || !isSession) return;
              update(nextDetails);
              exporting = true;
              lastAdvance = now();
              stageStarted = lastAdvance;
              context.stage = "starting";
              recordEvent("export_start");
              if (now() - lastSent >= HEARTBEAT_MS) publish("progress", "导出开始", void 0, true);
              else dirty = true;
            },
            cancelExport(reason) {
              if (finished || !isSession) return;
              exporting = false;
              recordEvent("export_canceled", reason ? { reason } : void 0);
            },
            abandon(reason, nextDetails) {
              if (finished || !isSession) return;
              if (!context.events.length && sequence === 0) {
                finished = true;
                if (timer !== void 0) cancelTimer(timer);
                return;
              }
              if (nextDetails) update(nextDetails);
              if (reason) context.events.push({ t: Math.round(Math.max(0, now() - started)), name: "abandoned", ...facts({ reason }) });
              complete("abandoned", "会话结束");
            },
            progress(value = {}) {
              if (finished) return;
              const next = [value.fraction, value.frames].join(":");
              if (next !== signature) {
                signature = next;
                lastAdvance = now();
              }
              context.progress = { fraction: number(value.fraction), frames: number(value.frames) };
              stage(value.phase);
            },
            finish(result = {}) {
              if (finished) return;
              context.result = { bytes: number(result.bytes), frames: number(result.frames) };
              complete("completed", "导出完成");
            },
            fail(error, { canceled = false, action: failAction } = {}) {
              if (canceled || error?.name === "AbortError") complete("canceled", "导出已取消");
              else {
                if (isSession && failAction) {
                  context.events.push({ t: Math.round(Math.max(0, now() - started)), name: text(`${failAction}_failed`, 32) });
                }
                complete("failed", error?.message || String(error), error);
              }
            }
          };
        }
        async function feedback(kind, message, details = {}) {
          if (!enabled || !["issue", "suggestion"].includes(kind)) return "failed";
          const body = String(message || "").trim();
          if (!body) return "failed";
          const payload = JSON.stringify({
            id: id(),
            source: SOURCE,
            event: `feedback_${kind}`,
            level: "info",
            version,
            message: text(body.slice(0, FEEDBACK_LIMIT), 4096),
            context: {
              ...snapshot(details),
              browser: text(userAgent, 512),
              clientAt: clock()
            }
          });
          const status = await post(request, endpoint, payload);
          if (status >= 200 && status < 300) return "sent";
          return status === 429 ? "rate_limited" : "failed";
        }
        return {
          enabled,
          canFeedback: enabled,
          begin,
          session: (details) => begin("session", details),
          feedback
        };
      }
      module.exports = { createDiagnosticReporter, pageIdentity, FEEDBACK_LIMIT };
    }
  });

  // src/prefs.js
  var require_prefs = __commonJS({
    "src/prefs.js"(exports, module) {
      "use strict";
      init_define_SCRIPT_METADATA();
      var PREFS_KEY = "biliGifMakerPrefsV1";
      var LEGACY_PREF_KEYS = Object.freeze({
        launcherPosition: "biliGifMakerLauncherPositionV1",
        exportPreferences: "biliGifMakerExportPreferencesV1",
        liveCaptureMode: "biliGifMakerLiveCaptureModeV1",
        aspectSquare: "biliGifMakerAspectSquareV1",
        shortcut: "biliGifMakerShortcutV1",
        panelGeometry: "biliGifMakerPanelGeometry"
      });
      var LEGACY_LOCAL_PREF_FIELDS = Object.freeze([
        "launcherPosition",
        "exportPreferences",
        "liveCaptureMode",
        "aspectSquare"
      ]);
      var LEGACY_GM_PREF_FIELDS = Object.freeze(["shortcut", "panelGeometry"]);
      function parseLegacyPref(field, raw, debugLog = null) {
        if (raw === null || raw === void 0 || raw === "") return void 0;
        if (field === "aspectSquare") {
          if (raw === "0") return false;
          if (raw === "1") return true;
          return void 0;
        }
        if (field === "liveCaptureMode") return raw === "forward" ? "forward" : "rewind";
        try {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
        } catch (error) {
          debugLog?.("parseLegacyPref", error);
        }
        return void 0;
      }
      function createPrefsStore({
        getGmValue,
        setGmValue,
        getLocalItem,
        isTopWindow = true,
        debugLog = null
      }) {
        let prefsCache = null;
        function readStoredPrefs() {
          try {
            const stored = getGmValue(PREFS_KEY, null);
            if (stored && typeof stored === "object" && !Array.isArray(stored)) return stored;
          } catch (error) {
            debugLog?.("readPrefs", error);
          }
          return null;
        }
        function writePrefs(patch) {
          const prefs = { ...readStoredPrefs() || prefsCache, ...patch };
          prefsCache = prefs;
          try {
            setGmValue(PREFS_KEY, prefs);
          } catch (error) {
            debugLog?.("writePrefs", error);
          }
          return prefs;
        }
        function migrateLegacyPrefs() {
          const prefs = prefsCache;
          if (!prefs) return;
          const topWindow = typeof isTopWindow === "function" ? isTopWindow() : isTopWindow;
          if (!topWindow) return;
          const patch = {};
          for (const field of LEGACY_LOCAL_PREF_FIELDS) {
            if (field in prefs) continue;
            let raw = null;
            try {
              raw = getLocalItem(LEGACY_PREF_KEYS[field]);
            } catch (_) {
              continue;
            }
            const value = parseLegacyPref(field, raw, debugLog);
            if (value !== void 0) patch[field] = value;
          }
          for (const field of LEGACY_GM_PREF_FIELDS) {
            if (field in prefs) continue;
            let raw = null;
            try {
              raw = getGmValue(LEGACY_PREF_KEYS[field], null);
            } catch (_) {
              continue;
            }
            const value = parseLegacyPref(field, raw, debugLog);
            if (value !== void 0) patch[field] = value;
          }
          if (Object.keys(patch).length) writePrefs(patch);
        }
        function readPrefs() {
          if (prefsCache) return prefsCache;
          prefsCache = readStoredPrefs() || {};
          migrateLegacyPrefs();
          return prefsCache;
        }
        return { readPrefs, writePrefs };
      }
      module.exports = {
        PREFS_KEY,
        LEGACY_PREF_KEYS,
        LEGACY_LOCAL_PREF_FIELDS,
        LEGACY_GM_PREF_FIELDS,
        parseLegacyPref,
        createPrefsStore
      };
    }
  });

  // src/page-bridge.js
  var page_bridge_exports = {};
  __export(page_bridge_exports, {
    BRIDGE_CHANNEL: () => BRIDGE_CHANNEL,
    BRIDGE_PROTOCOL: () => BRIDGE_PROTOCOL,
    isAllowedRequest: () => isAllowedRequest,
    startPageBridge: () => startPageBridge
  });
  function isAllowedRequest({ method, url, headers }) {
    if (!ALLOWED_METHODS.has(method)) return false;
    let target;
    try {
      target = new URL(url);
    } catch {
      return false;
    }
    if (target.protocol !== "https:" || !target.hostname.endsWith(".bilivideo.com")) return false;
    return Object.keys(headers ?? {}).every((name) => ALLOWED_HEADERS.has(name.toLowerCase()));
  }
  function startPageBridge({ name, version, request, target }) {
    const active = /* @__PURE__ */ new Map();
    const post = (message) => target.postMessage({ channel: BRIDGE_CHANNEL, ...message }, target.location.origin);
    const announce = (nonce) => post({ type: "ready", bridge: name, version, protocol: BRIDGE_PROTOCOL, nonce });
    const handlers = {
      hello: (message) => announce(message.nonce),
      abort: (message) => active.get(message.id)?.abort(),
      request(message) {
        const { id, method, url, headers, body } = message;
        if (!isAllowedRequest(message)) {
          post({ type: "error", id, message: "请求被拒绝" });
          return;
        }
        const finish = (reply) => {
          active.delete(id);
          post({ id, ...reply });
        };
        active.get(id)?.abort?.();
        active.set(
          id,
          request({
            method,
            url,
            headers,
            data: body,
            anonymous: true,
            timeout: REQUEST_TIMEOUT_MS,
            onload: (response) => finish({ type: "response", status: response.status, text: response.responseText }),
            onerror: () => finish({ type: "error", message: "网络错误" }),
            ontimeout: () => finish({ type: "error", message: "请求超时" }),
            onabort: () => finish({ type: "error", message: "已取消" })
          })
        );
      }
    };
    target.addEventListener("message", (event) => {
      const message = event.data;
      if (event.source !== target || event.origin !== target.location.origin) return;
      if (message?.channel !== BRIDGE_CHANNEL) return;
      if (message.to !== void 0 && message.to !== name) return;
      if (Object.hasOwn(handlers, message.type)) handlers[message.type](message);
    });
    announce();
  }
  var BRIDGE_CHANNEL, BRIDGE_PROTOCOL, ALLOWED_METHODS, ALLOWED_HEADERS, REQUEST_TIMEOUT_MS;
  var init_page_bridge = __esm({
    "src/page-bridge.js"() {
      init_define_SCRIPT_METADATA();
      BRIDGE_CHANNEL = "bella-bridge";
      BRIDGE_PROTOCOL = 1;
      ALLOWED_METHODS = /* @__PURE__ */ new Set(["GET", "PUT", "POST"]);
      ALLOWED_HEADERS = /* @__PURE__ */ new Set(["x-upos-auth", "content-type"]);
      REQUEST_TIMEOUT_MS = 24e4;
    }
  });

  // src/main.js
  var require_main = __commonJS({
    "src/main.js"() {
      init_define_SCRIPT_METADATA();
      var { bindVersionButton } = require_update_check();
      var { captureImageSourcePng, captureVideoPng, formatScreenshotFileName, installLiveScreenshot } = require_live_screenshot();
      var { SCREENSHOT_PREF_KEY, createScreenshotShortcut, bindScreenshotShortcut } = require_screenshot_shortcut();
      var { createLoopPreviewClock, prepareLoopPreviewFrames } = require_loop_preview();
      var { buildPanelTemplate } = require_panel3();
      var { enhanceSegmentedSelects, syncSegmentedSelect, animateSegmentedGroups, bindSheet, bindTabs } = require_controls();
      var { bindPanelPickers } = require_pickers();
      var { bindFeedbackForm } = require_feedback();
      var { createDiagnosticReporter, FEEDBACK_LIMIT } = require_diagnostics();
      var { createPrefsStore } = require_prefs();
      var { startPageBridge: startPageBridge2 } = (init_page_bridge(), __toCommonJS(page_bridge_exports));
      var LIVE_REWIND_BUFFER_SECONDS = 75;
      var LIVE_REWIND_TARGET_SECONDS = 60;
      var LIVE_FRAME_CHANNEL = "bella-gif-helper-live-frame-v1";
      var GIF_TRANSPARENT_INDEX = 255;
      var TIMELINE_THUMBNAIL_COUNT = 8;
      var TIMELINE_THUMBNAIL_WIDTH = 160;
      var TIMELINE_THUMBNAIL_HEIGHT = 90;
      var PALETTE_SAMPLE_WINDOW_FRAMES = 6;
      var PALETTE_SAMPLE_WINDOW_COUNT = 3;
      var PALETTE_SAMPLE_MAX_EDGE = 192;
      var PANEL_MIN_WIDTH = 160;
      var PANEL_MAX_WIDTH = 720;
      var PANEL_MIN_HEIGHT = 360;
      var PANEL_PREVIEW_RESERVE = 410;
      var PANEL_PREVIEW_MIN = 240;
      var EXPORT_PHASE_RANGES = Object.freeze({
        palette: Object.freeze([0, 12]),
        extracting: Object.freeze([12, 68]),
        encoding: Object.freeze([68, 88]),
        compressing: Object.freeze([88, 99])
      });
      var GIF_QUALITY_PRESETS = Object.freeze({
        nai: Object.freeze({ maxColors: 255, dither: "floyd-steinberg", lossy: 0 }),
        bei: Object.freeze({ maxColors: 255, dither: null, lossy: 25 }),
        ran: Object.freeze({ maxColors: 255, dither: null, lossy: 50 })
      });
      var DEFAULT_SHORTCUT = Object.freeze({
        code: "KeyZ",
        ctrlKey: true,
        altKey: false,
        shiftKey: false,
        metaKey: false
      });
      function normalizeShortcut(value) {
        const code = String(value?.code || "").trim();
        const ctrlKey = Boolean(value?.ctrlKey);
        const altKey = Boolean(value?.altKey);
        const shiftKey = Boolean(value?.shiftKey);
        const metaKey = Boolean(value?.metaKey);
        if (!code || /^(Control|Alt|Shift|Meta|OS)(Left|Right)?$/i.test(code) || /^Fn$/i.test(code)) return null;
        if (["Escape", "Unidentified"].includes(code)) return null;
        return Object.freeze({ code, ctrlKey, altKey, shiftKey, metaKey });
      }
      function formatShortcut(shortcut) {
        const normalized = normalizeShortcut(shortcut) || DEFAULT_SHORTCUT;
        const parts = [];
        if (normalized.ctrlKey) parts.push("Ctrl");
        if (normalized.altKey) parts.push("Alt");
        if (normalized.shiftKey) parts.push("Shift");
        if (normalized.metaKey) parts.push("Meta");
        const key = normalized.code.replace(/^Key/, "").replace(/^Digit/, "").replace(/^Numpad/, "Num ").replace(/^Arrow/, "Arrow ");
        parts.push(key || normalized.code);
        return parts.join("+");
      }
      function shortcutFromKeyboardEvent(event) {
        if (!event || event.isComposing) return null;
        return normalizeShortcut({
          code: event.code,
          ctrlKey: event.ctrlKey,
          altKey: event.altKey,
          shiftKey: event.shiftKey,
          metaKey: event.metaKey
        });
      }
      function matchesShortcut(event, shortcut) {
        const normalized = normalizeShortcut(shortcut);
        if (!normalized || !event || event.repeat || event.isComposing) return false;
        return event.code === normalized.code && Boolean(event.ctrlKey) === normalized.ctrlKey && Boolean(event.altKey) === normalized.altKey && Boolean(event.shiftKey) === normalized.shiftKey && Boolean(event.metaKey) === normalized.metaKey;
      }
      function isEditableShortcutTarget(target) {
        if (!target) return false;
        const tagName = String(target.tagName || "").toLowerCase();
        return tagName === "input" || tagName === "textarea" || tagName === "select" || target.getAttribute?.("role") === "combobox" || Boolean(target.isContentEditable) || String(target.contentEditable || "").toLowerCase() === "true";
      }
      function isEditableShortcutEvent(event) {
        const path = typeof event?.composedPath === "function" ? event.composedPath() : [];
        return [event?.target, ...path].some(isEditableShortcutTarget);
      }
      function buildGifsicleCommand(preset) {
        const lossy = preset.lossy > 0 ? ` --lossy=${preset.lossy}` : "";
        return `-O1 -Okeep-empty${lossy} input.gif -o /out/output.gif`;
      }
      function calculateEncoderWorkerCount(hardwareConcurrency, outputLongestEdge = 720) {
        const cores = Math.max(1, Math.floor(Number(hardwareConcurrency) || 4));
        const available = Math.max(1, cores - 2);
        const edge = Math.max(1, Number(outputLongestEdge) || 720);
        const sizeLimit = edge <= 480 ? 10 : edge <= 720 ? 8 : 6;
        return Math.min(sizeLimit, available);
      }
      function selectEncoderWorker(inFlightCounts, maxInFlight = 2) {
        if (!Array.isArray(inFlightCounts) || !inFlightCounts.length) return -1;
        let selected = 0;
        for (let index = 1; index < inFlightCounts.length; index += 1) {
          if (inFlightCounts[index] < inFlightCounts[selected]) selected = index;
        }
        return inFlightCounts[selected] < maxInFlight ? selected : -1;
      }
      function calculateExportFrameCount(duration, fps) {
        return Math.max(1, Math.ceil(Math.max(0, Number(duration) || 0) * Math.max(1, Number(fps) || 1)));
      }
      function createExportTiming(start, end, fps, speed = 1) {
        const duration = Math.max(0, Number(end) - Number(start));
        const playbackSpeed = Math.max(0.1, Number(speed) || 1);
        const totalCentiseconds = Math.max(2, Math.round(duration / playbackSpeed * 100));
        const requestedFrames = calculateExportFrameCount(duration, fps);
        const frameCount = Math.max(1, Math.min(requestedFrames, Math.floor(totalCentiseconds / 2)));
        const sourceFrameStep = frameCount < requestedFrames ? duration / frameCount : 1 / Math.max(1, Number(fps) || 1);
        const boundaries = Array.from(
          { length: frameCount + 1 },
          (_, index) => Math.round(index * totalCentiseconds / frameCount)
        );
        const frameTimes = Object.freeze(Array.from(
          { length: frameCount },
          (_, index) => Math.min(Number(end) - 1e-3, Number(start) + index * sourceFrameStep)
        ));
        const frameDelays = Object.freeze(boundaries.slice(1).map((boundary, index) => (boundary - boundaries[index]) * 10));
        return Object.freeze({ frameTimes, frameDelays, durationMs: totalCentiseconds * 10 });
      }
      function calculateTimelinePlaybackTarget(type, target, trimStart) {
        return type === "playhead" ? Number(target) : Number(trimStart);
      }
      function calculateTimelineViewport(start, end, duration) {
        const clipDuration = Math.max(1e-3, Number(duration) || 1e-3);
        const viewStart = clamp(Number(start) || 0, 0, clipDuration);
        const viewEnd = clamp(Number(end) || clipDuration, viewStart, clipDuration);
        if (viewEnd - viewStart < 1e-3) return Object.freeze({ start: 0, end: clipDuration });
        return Object.freeze({ start: viewStart, end: viewEnd });
      }
      function calculateTimelineSelectionViewport(start, end, duration, contextRatio = 0.06) {
        const clipDuration = Math.max(1e-3, Number(duration) || 1e-3);
        const selection = calculateTimelineViewport(start, end, clipDuration);
        const context = (selection.end - selection.start) * Math.max(0, Number(contextRatio) || 0);
        const targetSpan = Math.min(clipDuration, selection.end - selection.start + context * 2);
        let viewStart = selection.start - context;
        let viewEnd = selection.end + context;
        if (viewStart < 0) {
          viewEnd -= viewStart;
          viewStart = 0;
        }
        if (viewEnd > clipDuration) {
          viewStart -= viewEnd - clipDuration;
          viewEnd = clipDuration;
        }
        viewStart = Math.max(0, viewStart);
        viewEnd = Math.min(clipDuration, Math.max(viewEnd, viewStart + targetSpan));
        return calculateTimelineViewport(viewStart, viewEnd, clipDuration);
      }
      function interpolateTimelineViewport(from, to, progress) {
        if (progress <= 0) return from;
        if (progress >= 1) return to;
        const ease = progress * progress * (3 - 2 * progress);
        const span = from.end - from.start;
        const relativeChange = (to.end - to.start - span) / span;
        const travel = relativeChange === 0 ? ease : Math.expm1(Math.log1p(relativeChange) * ease) / relativeChange;
        return {
          start: from.start + (to.start - from.start) * travel,
          end: from.end + (to.end - from.end) * travel
        };
      }
      function calculateTimelinePosition(time, viewStart, viewEnd) {
        const duration = Math.max(1e-3, Number(viewEnd) - Number(viewStart));
        return (Number(time) - Number(viewStart)) / duration;
      }
      function calculateTimelineTime(position, width, viewStart, viewEnd) {
        const ratio = clamp(Number(position) / Math.max(1, Number(width) || 1), 0, 1);
        return Number(viewStart) + ratio * Math.max(1e-3, Number(viewEnd) - Number(viewStart));
      }
      function calculateTimelineDragTime(anchorTime, deltaPx, width, viewStart, viewEnd, duration) {
        const clipDuration = Math.max(1e-3, Number(duration) || 1e-3);
        const viewSpan = Math.max(1e-3, Number(viewEnd) - Number(viewStart));
        const deltaTime = Number(deltaPx) / Math.max(1, Number(width) || 1) * viewSpan;
        return clamp(Number(anchorTime) + deltaTime, 0, clipDuration);
      }
      function calculateTimelineDraggedViewport(type, target, viewStart, viewEnd, duration) {
        const current = calculateTimelineViewport(viewStart, viewEnd, duration);
        if (type === "start" && target < current.start) {
          return calculateTimelineViewport(target, current.end, duration);
        }
        if (type === "end" && target > current.end) {
          return calculateTimelineViewport(current.start, target, duration);
        }
        return current;
      }
      function createTimelineSeekGate() {
        let revision = 0;
        let controller = null;
        return Object.freeze({
          start() {
            controller?.abort();
            controller = new AbortController();
            const requestRevision = ++revision;
            const { signal } = controller;
            return Object.freeze({
              signal,
              isCurrent: () => !signal.aborted && requestRevision === revision
            });
          },
          cancel() {
            revision += 1;
            controller?.abort();
            controller = null;
          }
        });
      }
      var LOOP_MODES = Object.freeze(["none", "pingpong", "crossfade"]);
      var LOOP_CROSSFADE_MAX_MS = 800;
      var LOOP_CROSSFADE_MAX_RATIO = 0.25;
      function normalizeLoopMode(value) {
        return LOOP_MODES.includes(value) ? value : "none";
      }
      function calculateCrossfadeFrameCount(frameDelays) {
        const delays = Array.from(frameDelays || [], (delay) => Number(delay) || 0);
        const limit = Math.floor(delays.length * LOOP_CROSSFADE_MAX_RATIO);
        let count = 0;
        let elapsed = 0;
        while (count < limit && elapsed + delays[count] <= LOOP_CROSSFADE_MAX_MS) {
          elapsed += delays[count];
          count += 1;
        }
        return count;
      }
      function createLoopFramePlan(frameDelays, loopMode) {
        const delays = Array.from(frameDelays || []);
        const count = delays.length;
        const frame = (sourceIndex, blend = null) => Object.freeze({
          sourceIndex,
          delay: delays[sourceIndex],
          blend
        });
        const mode = normalizeLoopMode(loopMode);
        if (mode === "pingpong" && count >= 3) {
          return Object.freeze([
            ...delays.map((_, index) => frame(index)),
            ...Array.from({ length: count - 2 }, (_, offset) => frame(count - 2 - offset))
          ]);
        }
        const fadeCount = mode === "crossfade" ? calculateCrossfadeFrameCount(delays) : 0;
        if (fadeCount > 0) {
          const fadeStart = count - fadeCount;
          return Object.freeze(Array.from({ length: count - fadeCount }, (_, offset) => {
            const index = fadeCount + offset;
            if (index < fadeStart) return frame(index);
            const step = index - fadeStart;
            return frame(index, Object.freeze({ sourceIndex: step, alpha: (step + 1) / (fadeCount + 1) }));
          }));
        }
        return Object.freeze(delays.map((_, index) => frame(index)));
      }
      function createExportPlan(settings) {
        const timing = createExportTiming(settings.start, settings.end, settings.fps, settings.speed);
        const loopMode = normalizeLoopMode(settings.loopMode);
        const loopFrames = createLoopFramePlan(timing.frameDelays, loopMode);
        return Object.freeze({
          ...settings,
          crop: Object.freeze({ ...settings.crop }),
          textLayers: Object.freeze((settings.textLayers || []).map((layer) => Object.freeze({ ...layer }))),
          qualityPreset: Object.freeze({ ...settings.qualityPreset }),
          ...timing,
          loopMode,
          loopFrames,
          baseFrames: timing.frameTimes.length,
          finalFrames: loopFrames.length
        });
      }
      function createPaletteSampleWindows(frameTimes, windowSize = PALETTE_SAMPLE_WINDOW_FRAMES) {
        const times = Array.from(frameTimes || []);
        if (!times.length) return Object.freeze([]);
        if (times.length <= windowSize * PALETTE_SAMPLE_WINDOW_COUNT) {
          return Object.freeze(Array.from(
            { length: Math.ceil(times.length / windowSize) },
            (_, index) => Object.freeze(times.slice(index * windowSize, (index + 1) * windowSize))
          ));
        }
        const size = Math.min(windowSize, times.length);
        const middle = Math.min(
          times.length - size,
          Math.max(0, Math.round((times.length - size) / 2))
        );
        const windows = [0, middle, times.length - size].map((start) => Object.freeze(times.slice(start, start + size)));
        return Object.freeze(windows);
      }
      function calculateExportProgress(phase, completed = 0, total = 1) {
        const range = EXPORT_PHASE_RANGES[phase] || [0, 100];
        const ratio = Math.min(1, Math.max(0, Number(completed) / Math.max(1, Number(total) || 1)));
        return range[0] + (range[1] - range[0]) * ratio;
      }
      function orderFrameChunks(chunks) {
        return [...chunks].sort((a, b) => a.index - b.index).map((item) => item.bytes);
      }
      function calculateCropViewport(viewportWidth, viewportHeight, videoWidth, videoHeight, crop, padding) {
        const availableWidth = viewportWidth - padding * 2;
        const availableHeight = viewportHeight - padding * 2;
        const scale = Math.min(
          availableWidth / (videoWidth * crop.w),
          availableHeight / (videoHeight * crop.h)
        );
        const width = videoWidth * scale;
        const height = videoHeight * scale;
        return {
          width,
          height,
          left: viewportWidth / 2 - (crop.x + crop.w / 2) * width,
          top: viewportHeight / 2 - (crop.y + crop.h / 2) * height,
          scale
        };
      }
      function calculateViewportTransitionTransform(first, last) {
        const scaleX = last.width / first.width;
        const scaleY = last.height / first.height;
        return {
          translateX: last.left - first.left * scaleX,
          translateY: last.top - first.top * scaleY,
          scaleX,
          scaleY
        };
      }
      function constrainPanelGeometry(geometry, viewportWidth, viewportHeight, margin = 14) {
        const boundary = {
          left: margin,
          top: margin,
          right: Math.max(margin, viewportWidth - margin),
          bottom: Math.max(margin, viewportHeight - margin)
        };
        const availableWidth = Math.max(1, boundary.right - boundary.left);
        const availableHeight = Math.max(1, boundary.bottom - boundary.top);
        const minWidth = Math.min(PANEL_MIN_WIDTH, availableWidth);
        const maxWidth = Math.min(PANEL_MAX_WIDTH, availableWidth);
        const minHeight = Math.min(PANEL_MIN_HEIGHT, availableHeight);
        const width = Math.min(maxWidth, Math.max(minWidth, Number(geometry?.width) || minWidth));
        const height = Math.min(availableHeight, Math.max(minHeight, Number(geometry?.height) || minHeight));
        const left = Math.min(
          boundary.right - width,
          Math.max(boundary.left, Number(geometry?.left) || boundary.left)
        );
        const top = Math.min(
          boundary.bottom - height,
          Math.max(boundary.top, Number(geometry?.top) || boundary.top)
        );
        return { left, top, width, height };
      }
      function calculatePanelResize(startRect, handle, dx, dy, viewportWidth, viewportHeight, margin = 14) {
        const boundary = {
          left: margin,
          top: margin,
          right: Math.max(margin, viewportWidth - margin),
          bottom: Math.max(margin, viewportHeight - margin)
        };
        const maxWidth = Math.min(PANEL_MAX_WIDTH, boundary.right - boundary.left);
        const maxHeight = boundary.bottom - boundary.top;
        const minWidth = Math.min(PANEL_MIN_WIDTH, maxWidth);
        const minHeight = Math.min(PANEL_MIN_HEIGHT, maxHeight);
        let left = startRect.left;
        let right = startRect.left + startRect.width;
        let top = startRect.top;
        let bottom = startRect.top + startRect.height;
        if (handle.includes("w")) {
          left = Math.min(right - minWidth, Math.max(right - maxWidth, startRect.left + dx, boundary.left));
        } else if (handle.includes("e")) {
          right = Math.max(left + minWidth, Math.min(left + maxWidth, startRect.left + startRect.width + dx, boundary.right));
        }
        if (handle.includes("n")) {
          top = Math.min(bottom - minHeight, Math.max(bottom - maxHeight, startRect.top + dy, boundary.top));
        } else if (handle.includes("s")) {
          bottom = Math.max(top + minHeight, Math.min(top + maxHeight, startRect.top + startRect.height + dy, boundary.bottom));
        }
        return { left, top, width: right - left, height: bottom - top };
      }
      function sanitizeFileNamePart(value, fallback = "") {
        const cleaned = String(value || "").replace(/[\u0000-\u001f<>:"/\\|?*]+/g, "_").replace(/\s+/g, "_").replace(/_+/g, "_").replace(/^[_\.]+|[_\.]+$/g, "");
        return cleaned || fallback;
      }
      function calculateLiveFirstFrameTime(liveWallClockStartMs, trimStart) {
        const start = Number(liveWallClockStartMs);
        if (!Number.isFinite(start)) return null;
        return start + Math.max(0, Number(trimStart) || 0) * 1e3;
      }
      function extractLiveRoomId(pathname) {
        return String(pathname || "").match(/^\/(?:blanc\/)?(\d+)(?:\/|$)/)?.[1] || "";
      }
      function extractVideoId(pathname) {
        return String(pathname || "").match(/\/(BV\w+|av\d+)/i)?.[1] || "";
      }
      function isLiveFrameMessage(event, expectedOrigin, expectedSource = null) {
        return Boolean(
          event && event.origin === expectedOrigin && (!expectedSource || event.source === expectedSource) && event.data?.channel === LIVE_FRAME_CHANNEL && event.data?.version === 1
        );
      }
      function mapLiveFrameVideoRect(frameRect, descriptor) {
        if (!frameRect || !descriptor?.rect) return null;
        const scaleX = frameRect.width / Math.max(1, Number(descriptor.viewportWidth) || frameRect.width);
        const scaleY = frameRect.height / Math.max(1, Number(descriptor.viewportHeight) || frameRect.height);
        const left = frameRect.left + descriptor.rect.left * scaleX;
        const top = frameRect.top + descriptor.rect.top * scaleY;
        const width = descriptor.rect.width * scaleX;
        const height = descriptor.rect.height * scaleY;
        return { left, top, right: left + width, bottom: top + height, width, height };
      }
      function formatGifFileName(dateValue, sourceLabel, { sourcePosition = "after-timestamp" } = {}) {
        const timestamp = dateValue instanceof Date ? dateValue.getTime() : Number(dateValue);
        if (!Number.isFinite(timestamp) || dateValue === null) throw new Error("无法确定 GIF 首帧时间。");
        const date = new Date(timestamp);
        const pad = (value) => String(value).padStart(2, "0");
        const dateTime = `${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
        const source = sanitizeFileNamePart(sourceLabel, "视频");
        const nameParts = sourcePosition === "before-timestamp" ? [source, dateTime] : [dateTime, source];
        return `贝报gif_${nameParts.join("_")}.gif`;
      }
      function formatLiveGifFileName(dateValue, liveIdentity) {
        return formatGifFileName(dateValue, liveIdentity.streamerName);
      }
      function asBytes(value, copy = false) {
        let view;
        if (Object.prototype.toString.call(value) === "[object ArrayBuffer]") view = new Uint8Array(value);
        else if (ArrayBuffer.isView(value)) view = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
        else return null;
        return copy ? new Uint8Array(view) : view;
      }
      function readUint64(view, offset) {
        return BigInt(view.getUint32(offset)) << 32n | BigInt(view.getUint32(offset + 4));
      }
      function writeUint64(view, offset, value) {
        const safe = value < 0n ? 0n : value;
        view.setUint32(offset, Number(safe >> 32n & 0xffffffffn));
        view.setUint32(offset + 4, Number(safe & 0xffffffffn));
      }
      function readIsoBoxes(bytes, start = 0, end = bytes?.byteLength || 0) {
        if (!bytes || start < 0 || end > bytes.byteLength || start > end) return [];
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const boxes = [];
        let offset = start;
        while (offset + 8 <= end) {
          let size = view.getUint32(offset);
          const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
          let headerSize = 8;
          if (size === 1) {
            if (offset + 16 > end) break;
            const largeSize = readUint64(view, offset + 8);
            if (largeSize > BigInt(Number.MAX_SAFE_INTEGER)) break;
            size = Number(largeSize);
            headerSize = 16;
          } else if (size === 0) {
            size = end - offset;
          }
          if (size < headerSize || offset + size > end) break;
          boxes.push({ type, start: offset, end: offset + size, size, headerSize, dataStart: offset + headerSize });
          offset += size;
        }
        return boxes;
      }
      function childBox(bytes, parent, type) {
        return readIsoBoxes(bytes, parent.dataStart, parent.end).find((box) => box.type === type) || null;
      }
      function childBoxes(bytes, parent, type) {
        return readIsoBoxes(bytes, parent.dataStart, parent.end).filter((box) => !type || box.type === type);
      }
      function hashBytes(bytes) {
        let hash = 2166136261;
        for (let index = 0; index < bytes.byteLength; index += 1) {
          hash ^= bytes[index];
          hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(16).padStart(8, "0");
      }
      function toVideoOnlyMimeType(mimeType) {
        const value = String(mimeType || "");
        const codecsMatch = value.match(/codecs\s*=\s*(?:"([^"]*)"|'([^']*)'|([^;]*))/i);
        if (!codecsMatch) return value;
        const codecs = (codecsMatch[1] || codecsMatch[2] || codecsMatch[3] || "").split(",").map((codec) => codec.trim()).filter(Boolean);
        const videoCodecs = codecs.filter((codec) => /^(?:avc1|avc3|hev1|hvc1|av01|vp0[89]|vp9|dvhe|dvh1)(?:\.|$)/i.test(codec));
        if (!videoCodecs.length || videoCodecs.length === codecs.length) return value;
        return value.replace(codecsMatch[0], `codecs="${videoCodecs.join(",")}"`);
      }
      function parseLiveInit(bytes) {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const moov = readIsoBoxes(bytes).find((box) => box.type === "moov");
        if (!moov) return null;
        const tracks = childBoxes(bytes, moov, "trak");
        let selected = null;
        for (const trak of tracks) {
          const mdia = childBox(bytes, trak, "mdia");
          const hdlr = mdia && childBox(bytes, mdia, "hdlr");
          if (!mdia || !hdlr || hdlr.dataStart + 12 > hdlr.end) continue;
          const handler = String.fromCharCode(
            bytes[hdlr.dataStart + 8],
            bytes[hdlr.dataStart + 9],
            bytes[hdlr.dataStart + 10],
            bytes[hdlr.dataStart + 11]
          );
          if (handler !== "vide") continue;
          const tkhd = childBox(bytes, trak, "tkhd");
          const mdhd = childBox(bytes, mdia, "mdhd");
          if (!tkhd || !mdhd) continue;
          const tkhdVersion = bytes[tkhd.dataStart];
          const mdhdVersion = bytes[mdhd.dataStart];
          const trackIdOffset = tkhd.dataStart + (tkhdVersion === 1 ? 20 : 12);
          const timescaleOffset = mdhd.dataStart + (mdhdVersion === 1 ? 20 : 12);
          if (trackIdOffset + 4 > tkhd.end || timescaleOffset + 4 > mdhd.end) continue;
          selected = {
            trackId: view.getUint32(trackIdOffset),
            timescale: view.getUint32(timescaleOffset),
            defaultSampleDuration: 0,
            defaultSampleSize: 0,
            defaultSampleFlags: null
          };
          break;
        }
        if (!selected?.trackId || !selected.timescale) return null;
        const mvex = childBox(bytes, moov, "mvex");
        const trex = mvex && childBoxes(bytes, mvex, "trex").find((box) => box.dataStart + 24 <= box.end && view.getUint32(box.dataStart + 4) === selected.trackId);
        if (trex) {
          selected.defaultSampleDuration = view.getUint32(trex.dataStart + 12);
          selected.defaultSampleSize = view.getUint32(trex.dataStart + 16);
          selected.defaultSampleFlags = view.getUint32(trex.dataStart + 20);
        }
        return selected;
      }
      function makeIsoBox(type, parts) {
        const payloadSize = parts.reduce((sum, part) => sum + part.byteLength, 0);
        const output = new Uint8Array(payloadSize + 8);
        const view = new DataView(output.buffer);
        view.setUint32(0, output.byteLength);
        for (let index = 0; index < 4; index += 1) output[4 + index] = type.charCodeAt(index);
        let offset = 8;
        for (const part of parts) {
          output.set(part, offset);
          offset += part.byteLength;
        }
        return output;
      }
      function copyIsoBox(bytes, box) {
        return new Uint8Array(bytes.subarray(box.start, box.end));
      }
      function trackIdFromTrak(bytes, trak) {
        const tkhd = childBox(bytes, trak, "tkhd");
        if (!tkhd) return null;
        const offset = tkhd.dataStart + (bytes[tkhd.dataStart] === 1 ? 20 : 12);
        if (offset + 4 > tkhd.end) return null;
        return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset);
      }
      function filterLiveInitToTrack(bytes, trackId) {
        const topLevel = readIsoBoxes(bytes);
        const moov = topLevel.find((box) => box.type === "moov");
        if (!moov) return new Uint8Array(bytes);
        const moovChildren = childBoxes(bytes, moov);
        const trackBoxes = moovChildren.filter((box) => box.type === "trak");
        if (trackBoxes.length <= 1) return new Uint8Array(bytes);
        const filteredChildren = [];
        for (const child of moovChildren) {
          if (child.type === "trak") {
            if (trackIdFromTrak(bytes, child) === trackId) filteredChildren.push(copyIsoBox(bytes, child));
            continue;
          }
          if (child.type === "mvex") {
            const mvexChildren = childBoxes(bytes, child).filter((box) => {
              if (box.type !== "trex") return true;
              if (box.dataStart + 8 > box.end) return false;
              return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(box.dataStart + 4) === trackId;
            });
            filteredChildren.push(makeIsoBox("mvex", mvexChildren.map((box) => copyIsoBox(bytes, box))));
            continue;
          }
          filteredChildren.push(copyIsoBox(bytes, child));
        }
        const filteredMoov = makeIsoBox("moov", filteredChildren);
        return concatByteParts(topLevel.map((box) => box === moov ? filteredMoov : copyIsoBox(bytes, box)));
      }
      function concatByteParts(parts) {
        const total = parts.reduce((sum, part) => sum + part.byteLength, 0);
        const output = new Uint8Array(total);
        let offset = 0;
        for (const part of parts) {
          output.set(part, offset);
          offset += part.byteLength;
        }
        return output;
      }
      function parseTrunDataLayout(bytes, moof, traf, tfhd) {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const runs = [];
        let continuationOffset = null;
        for (const trun of childBoxes(bytes, traf, "trun")) {
          if (trun.dataStart + 8 > trun.end) return null;
          const flags = bytes[trun.dataStart + 1] << 16 | bytes[trun.dataStart + 2] << 8 | bytes[trun.dataStart + 3];
          const sampleCount = view.getUint32(trun.dataStart + 4);
          let offset = trun.dataStart + 8;
          let dataOffsetPosition = null;
          let dataStart = continuationOffset;
          if (flags & 1) {
            if (offset + 4 > trun.end) return null;
            dataOffsetPosition = offset;
            dataStart = moof.start + view.getInt32(offset);
            offset += 4;
          }
          if (flags & 4) offset += 4;
          if (!Number.isFinite(dataStart)) return null;
          let dataSize = 0;
          for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex += 1) {
            if (flags & 256) offset += 4;
            let sampleSize = tfhd.defaultSampleSize;
            if (flags & 512) {
              if (offset + 4 > trun.end) return null;
              sampleSize = view.getUint32(offset);
              offset += 4;
            }
            if (flags & 1024) offset += 4;
            if (flags & 2048) offset += 4;
            if (offset > trun.end || !sampleSize) return null;
            dataSize += sampleSize;
          }
          runs.push({
            dataStart,
            dataEnd: dataStart + dataSize,
            dataOffsetPosition: dataOffsetPosition === null ? null : dataOffsetPosition - traf.start
          });
          continuationOffset = dataStart + dataSize;
        }
        return runs;
      }
      function filterLiveMediaToTrack(bytes, trackId) {
        const topLevel = readIsoBoxes(bytes);
        const output = [];
        for (let index = 0; index < topLevel.length; index += 1) {
          const box = topLevel[index];
          if (box.type !== "moof") {
            output.push(copyIsoBox(bytes, box));
            continue;
          }
          const children = childBoxes(bytes, box);
          const trafs = children.filter((child) => child.type === "traf");
          if (trafs.length <= 1) {
            output.push(copyIsoBox(bytes, box));
            continue;
          }
          const selectedTraf = trafs.find((traf) => {
            const tfhdBox2 = childBox(bytes, traf, "tfhd");
            return tfhdBox2 && tfhdBox2.dataStart + 8 <= tfhdBox2.end && new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(tfhdBox2.dataStart + 4) === trackId;
          });
          const followingMdat = topLevel[index + 1]?.type === "mdat" ? topLevel[index + 1] : null;
          const tfhdBox = selectedTraf && childBox(bytes, selectedTraf, "tfhd");
          if (!selectedTraf || !followingMdat || !tfhdBox) return new Uint8Array(bytes);
          const tfhd = parseTfhd(bytes, tfhdBox, {
            defaultSampleDuration: 0,
            defaultSampleSize: 0,
            defaultSampleFlags: null
          });
          const runs = tfhd && parseTrunDataLayout(bytes, box, selectedTraf, tfhd);
          if (!runs?.length || runs.some((run) => run.dataStart < followingMdat.dataStart || run.dataEnd > followingMdat.end)) {
            return new Uint8Array(bytes);
          }
          const trafCopy = copyIsoBox(bytes, selectedTraf);
          const otherChildren = children.filter((child) => child.type !== "traf").map((child) => copyIsoBox(bytes, child));
          const newMoofSize = 8 + otherChildren.reduce((sum, child) => sum + child.byteLength, 0) + trafCopy.byteLength;
          const trafView = new DataView(trafCopy.buffer, trafCopy.byteOffset, trafCopy.byteLength);
          let payloadOffset = 0;
          const videoPayload = [];
          for (const run of runs) {
            if (run.dataOffsetPosition !== null) {
              trafView.setInt32(run.dataOffsetPosition, newMoofSize + 8 + payloadOffset);
            }
            const sampleBytes = new Uint8Array(bytes.subarray(run.dataStart, run.dataEnd));
            videoPayload.push(sampleBytes);
            payloadOffset += sampleBytes.byteLength;
          }
          output.push(makeIsoBox("moof", [...otherChildren, trafCopy]));
          output.push(makeIsoBox("mdat", videoPayload));
          index += 1;
        }
        return concatByteParts(output);
      }
      function parseTfhd(bytes, box, defaults) {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const flags = bytes[box.dataStart + 1] << 16 | bytes[box.dataStart + 2] << 8 | bytes[box.dataStart + 3];
        let offset = box.dataStart + 8;
        if (offset > box.end) return null;
        const result = {
          trackId: view.getUint32(box.dataStart + 4),
          defaultSampleDuration: defaults.defaultSampleDuration || 0,
          defaultSampleSize: defaults.defaultSampleSize || 0,
          defaultSampleFlags: defaults.defaultSampleFlags
        };
        if (flags & 1) offset += 8;
        if (flags & 2) offset += 4;
        if (flags & 8) {
          if (offset + 4 > box.end) return null;
          result.defaultSampleDuration = view.getUint32(offset);
          offset += 4;
        }
        if (flags & 16) {
          if (offset + 4 > box.end) return null;
          result.defaultSampleSize = view.getUint32(offset);
          offset += 4;
        }
        if (flags & 32) {
          if (offset + 4 > box.end) return null;
          result.defaultSampleFlags = view.getUint32(offset);
        }
        return result;
      }
      function isSyncSample(sampleFlags) {
        if (!Number.isFinite(sampleFlags)) return false;
        if (sampleFlags & 65536) return false;
        const dependsOn = sampleFlags >>> 24 & 3;
        return dependsOn !== 1;
      }
      function parseLiveMedia(bytes, init, timestampOffset = 0) {
        if (!init?.timescale) return null;
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const moofs = readIsoBoxes(bytes).filter((box) => box.type === "moof");
        let startTicks = null;
        let endTicks = null;
        const keyframePresentationTicks = [];
        for (const moof of moofs) {
          for (const traf of childBoxes(bytes, moof, "traf")) {
            const tfhdBox = childBox(bytes, traf, "tfhd");
            const tfdtBox = childBox(bytes, traf, "tfdt");
            if (!tfhdBox || !tfdtBox || tfdtBox.dataStart + 8 > tfdtBox.end) continue;
            const tfhd = parseTfhd(bytes, tfhdBox, init);
            if (!tfhd || tfhd.trackId !== init.trackId) continue;
            const version = bytes[tfdtBox.dataStart];
            let decodeTime = version === 1 ? readUint64(view, tfdtBox.dataStart + 4) : BigInt(view.getUint32(tfdtBox.dataStart + 4));
            if (startTicks === null || decodeTime < startTicks) startTicks = decodeTime;
            for (const trun of childBoxes(bytes, traf, "trun")) {
              if (trun.dataStart + 8 > trun.end) continue;
              const trunVersion = bytes[trun.dataStart];
              const flags = bytes[trun.dataStart + 1] << 16 | bytes[trun.dataStart + 2] << 8 | bytes[trun.dataStart + 3];
              const sampleCount = view.getUint32(trun.dataStart + 4);
              let offset = trun.dataStart + 8;
              if (flags & 1) offset += 4;
              let firstSampleFlags = null;
              if (flags & 4) {
                if (offset + 4 > trun.end) break;
                firstSampleFlags = view.getUint32(offset);
                offset += 4;
              }
              for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex += 1) {
                let duration = tfhd.defaultSampleDuration;
                let sampleFlags = sampleIndex === 0 && firstSampleFlags !== null ? firstSampleFlags : tfhd.defaultSampleFlags;
                if (flags & 256) {
                  if (offset + 4 > trun.end) break;
                  duration = view.getUint32(offset);
                  offset += 4;
                }
                if (flags & 512) offset += 4;
                if (flags & 1024) {
                  if (offset + 4 > trun.end) break;
                  sampleFlags = view.getUint32(offset);
                  offset += 4;
                }
                let compositionOffset = 0;
                if (flags & 2048) {
                  if (offset + 4 > trun.end) break;
                  compositionOffset = trunVersion === 1 ? view.getInt32(offset) : view.getUint32(offset);
                  offset += 4;
                }
                if (offset > trun.end || !duration) break;
                if (isSyncSample(sampleFlags)) {
                  keyframePresentationTicks.push(decodeTime + BigInt(compositionOffset));
                }
                decodeTime += BigInt(duration);
              }
            }
            if (endTicks === null || decodeTime > endTicks) endTicks = decodeTime;
          }
        }
        if (startTicks === null || endTicks === null || endTicks <= startTicks) return null;
        const timescale = init.timescale;
        return {
          start: Number(startTicks) / timescale + timestampOffset,
          end: Number(endTicks) / timescale + timestampOffset,
          startTicks,
          endTicks,
          keyframes: keyframePresentationTicks.map((ticks) => Number(ticks) / timescale + timestampOffset)
        };
      }
      function rebaseLiveFragment(bytes, baseTicks) {
        const copy = new Uint8Array(bytes);
        const view = new DataView(copy.buffer, copy.byteOffset, copy.byteLength);
        for (const moof of readIsoBoxes(copy).filter((box) => box.type === "moof")) {
          for (const traf of childBoxes(copy, moof, "traf")) {
            const tfdt = childBox(copy, traf, "tfdt");
            if (!tfdt || tfdt.dataStart + 8 > tfdt.end) continue;
            const version = copy[tfdt.dataStart];
            if (version === 1) {
              writeUint64(view, tfdt.dataStart + 4, readUint64(view, tfdt.dataStart + 4) - baseTicks);
            } else {
              const current = BigInt(view.getUint32(tfdt.dataStart + 4));
              view.setUint32(tfdt.dataStart + 4, Number(current > baseTicks ? current - baseTicks : 0n));
            }
          }
        }
        return copy;
      }
      var LiveRewindTrack = class {
        constructor({
          maxBufferSeconds = LIVE_REWIND_BUFFER_SECONDS,
          targetSeconds = LIVE_REWIND_TARGET_SECONDS,
          now = () => Date.now()
        } = {}) {
          this.maxBufferSeconds = maxBufferSeconds;
          this.targetSeconds = targetSeconds;
          this.now = now;
          this.enabled = true;
          this.mimeType = "";
          this.playbackMimeType = "";
          this.initBytes = null;
          this.init = null;
          this.initSignature = "";
          this.segments = [];
          this.totalBytes = 0;
          this.pendingBytes = new Uint8Array(0);
          this.timestampOffset = null;
          this.generation = 0;
        }
        setEnabled(enabled) {
          this.enabled = Boolean(enabled);
          if (!this.enabled) this.clearMedia();
        }
        clearMedia() {
          this.segments = [];
          this.totalBytes = 0;
          this.pendingBytes = new Uint8Array(0);
          this.timestampOffset = null;
          this.generation += 1;
        }
        clearAll() {
          this.clearMedia();
          this.initBytes = null;
          this.init = null;
          this.initSignature = "";
          this.playbackMimeType = "";
        }
        setMimeType(mimeType) {
          const next = String(mimeType || "");
          if (this.mimeType && next && this.mimeType !== next) this.clearAll();
          this.mimeType = next || this.mimeType;
        }
        setInit(bytes) {
          const parsed = parseLiveInit(bytes);
          if (!parsed) return false;
          const signature = `${this.mimeType}:${hashBytes(bytes)}`;
          if (this.initSignature && signature !== this.initSignature) this.clearMedia();
          this.initBytes = filterLiveInitToTrack(bytes, parsed.trackId);
          this.init = parsed;
          this.initSignature = signature;
          this.playbackMimeType = toVideoOnlyMimeType(this.mimeType);
          return true;
        }
        ingest(value, { mimeType = this.mimeType, timestampOffset = 0 } = {}) {
          const incoming = asBytes(value, false);
          if (!incoming?.byteLength) return false;
          this.setMimeType(mimeType);
          let pending = this.pendingBytes.byteLength ? concatByteParts([this.pendingBytes, incoming]) : new Uint8Array(incoming);
          let accepted = false;
          const offset = Number(timestampOffset) || 0;
          while (pending.byteLength) {
            const boxes = readIsoBoxes(pending);
            if (!boxes.length) break;
            const moov = boxes.find((box) => box.type === "moov");
            const moof = boxes.find((box) => box.type === "moof");
            if (moov && (!moof || moov.start < moof.start)) {
              const initBytes = pending.subarray(0, moov.end);
              accepted = this.setInit(initBytes) || accepted;
              pending = new Uint8Array(pending.subarray(moov.end));
              continue;
            }
            if (moof) {
              const mdat = boxes.find((box) => box.type === "mdat" && box.start > moof.start);
              if (!mdat) break;
              const unit = pending.subarray(0, mdat.end);
              if (this.enabled && this.init) {
                const mediaBytes = filterLiveMediaToTrack(unit, this.init.trackId);
                const parsed = parseLiveMedia(mediaBytes, this.init, offset);
                if (parsed) {
                  this.appendSegment({ ...parsed, data: mediaBytes, timestampOffset: offset });
                  accepted = true;
                }
              }
              pending = new Uint8Array(pending.subarray(mdat.end));
              continue;
            }
            const orphanMdat = boxes.find((box) => box.type === "mdat");
            if (orphanMdat) {
              pending = new Uint8Array(pending.subarray(orphanMdat.end));
              continue;
            }
            break;
          }
          this.pendingBytes = pending;
          return accepted;
        }
        appendSegment(segment) {
          if (!this.enabled || !segment || !(segment.end > segment.start)) return;
          const offset = Number(segment.timestampOffset) || 0;
          if (this.timestampOffset !== null && Math.abs(offset - this.timestampOffset) > 1e-4) this.clearMedia();
          this.timestampOffset = offset;
          const previous = this.segments[this.segments.length - 1];
          if (previous) {
            const duration = Math.max(0.1, segment.end - segment.start);
            const tolerance = Math.max(3, duration * 4);
            if (segment.start < previous.end - 0.25 || segment.start > previous.end + tolerance) this.clearMedia();
          }
          const stored = {
            ...segment,
            receivedAtMs: Number.isFinite(segment.receivedAtMs) ? segment.receivedAtMs : this.now(),
            data: segment.data ? new Uint8Array(segment.data) : new Uint8Array([0]),
            keyframes: [...segment.keyframes || []].filter(Number.isFinite).sort((a, b) => a - b)
          };
          this.segments.push(stored);
          this.totalBytes += stored.data.byteLength;
          const latestEnd = this.segments[this.segments.length - 1].end;
          const cutoff = latestEnd - this.maxBufferSeconds;
          while (this.segments.length > 1 && this.segments[0].end <= cutoff) {
            this.totalBytes -= this.segments.shift().data.byteLength;
          }
        }
        snapshot() {
          if (!this.enabled || !this.initBytes || !this.init || !this.segments.length) return null;
          const latestEnd = this.segments[this.segments.length - 1].end;
          const earliestStart = this.segments[0].start;
          let desiredStart = Math.max(earliestStart, latestEnd - this.targetSeconds);
          let selectedIndex = -1;
          let firstUsableKeyframe = null;
          for (let index = 0; index < this.segments.length; index += 1) {
            for (const keyframe of this.segments[index].keyframes) {
              if (firstUsableKeyframe === null) firstUsableKeyframe = { index, time: keyframe };
              if (keyframe <= desiredStart + 1e-4) selectedIndex = index;
            }
          }
          if (selectedIndex < 0 && firstUsableKeyframe) {
            selectedIndex = firstUsableKeyframe.index;
            desiredStart = Math.max(desiredStart, firstUsableKeyframe.time);
          }
          if (selectedIndex < 0) return null;
          const selected = this.segments.slice(selectedIndex);
          const mediaStart = selected[0].start;
          const baseTicks = selected[0].startTicks ?? BigInt(Math.max(0, Math.round(
            (mediaStart - (selected[0].timestampOffset || 0)) * this.init.timescale
          )));
          return {
            mimeType: this.playbackMimeType || toVideoOnlyMimeType(this.mimeType) || "video/mp4",
            parts: [new Uint8Array(this.initBytes), ...selected.map((segment) => rebaseLiveFragment(segment.data, baseTicks))],
            duration: Math.max(0, latestEnd - mediaStart),
            trimStart: Math.max(0, desiredStart - mediaStart),
            trimEnd: Math.max(0, latestEnd - mediaStart),
            sourceStart: desiredStart,
            sourceEnd: latestEnd,
            bufferedStart: earliestStart,
            liveWallClockStartMs: this.segments[this.segments.length - 1].receivedAtMs - Math.max(0, latestEnd - mediaStart) * 1e3,
            generation: this.generation
          };
        }
        getStatus() {
          if (!this.enabled) return { state: "disabled", duration: 0, bytes: 0 };
          const first = this.segments[0];
          const last = this.segments[this.segments.length - 1];
          return {
            state: this.init && first ? "buffering" : "warming",
            duration: first && last ? Math.max(0, last.end - first.start) : 0,
            bytes: this.totalBytes
          };
        }
      };
      function installLiveMediaCollector(pageWindow2, enabled) {
        const MediaSourceClass = pageWindow2?.MediaSource;
        const URLClass = pageWindow2?.URL;
        if (!MediaSourceClass?.prototype?.addSourceBuffer || !URLClass?.createObjectURL) return null;
        const sourceTracks = /* @__PURE__ */ new WeakMap();
        const bufferTracks = /* @__PURE__ */ new WeakMap();
        const bufferSources = /* @__PURE__ */ new WeakMap();
        const urlSources = /* @__PURE__ */ new Map();
        const originalAddSourceBuffer = MediaSourceClass.prototype.addSourceBuffer;
        const SourceBufferClass = pageWindow2.SourceBuffer;
        const originalAppendBuffer = SourceBufferClass?.prototype?.appendBuffer;
        const originalChangeType = SourceBufferClass?.prototype?.changeType;
        const originalCreateObjectURL = URLClass.createObjectURL;
        const originalRevokeObjectURL = URLClass.revokeObjectURL;
        let captureEnabled = Boolean(enabled);
        let activeSource = null;
        let statusListener = null;
        let lastStatusNotice = 0;
        const notifyStatus = (track) => {
          const now = performance.now();
          if (!statusListener || now - lastStatusNotice < 500) return;
          lastStatusNotice = now;
          statusListener(track?.getStatus() || null);
        };
        MediaSourceClass.prototype.addSourceBuffer = function addSourceBuffer(mimeType) {
          const sourceBuffer = originalAddSourceBuffer.call(this, mimeType);
          if (/^video\//i.test(String(mimeType || ""))) {
            const track = new LiveRewindTrack();
            track.setMimeType(mimeType);
            track.setEnabled(captureEnabled && (!activeSource || activeSource === this));
            sourceTracks.set(this, track);
            bufferTracks.set(sourceBuffer, track);
            bufferSources.set(sourceBuffer, this);
          }
          return sourceBuffer;
        };
        if (originalAppendBuffer) {
          SourceBufferClass.prototype.appendBuffer = function appendBuffer(data) {
            const track = bufferTracks.get(this);
            const isActive = !activeSource || bufferSources.get(this) === activeSource;
            if (track && (isActive || !track.init)) {
              try {
                const accepted = track.ingest(data, {
                  mimeType: track.mimeType,
                  timestampOffset: Number(this.timestampOffset) || 0
                });
                if (accepted && isActive) notifyStatus(track);
              } catch (error) {
                debugLog("appendBuffer", error);
              }
            }
            return originalAppendBuffer.call(this, data);
          };
        }
        if (originalChangeType) {
          SourceBufferClass.prototype.changeType = function changeType(mimeType) {
            const track = bufferTracks.get(this);
            if (track) track.setMimeType(mimeType);
            return originalChangeType.call(this, mimeType);
          };
        }
        URLClass.createObjectURL = function createObjectURL(value) {
          const url = originalCreateObjectURL.call(this, value);
          if (value instanceof MediaSourceClass) urlSources.set(String(url), value);
          return url;
        };
        URLClass.revokeObjectURL = function revokeObjectURL(url) {
          const source = urlSources.get(String(url));
          sourceTracks.get(source)?.clearAll();
          urlSources.delete(String(url));
          return originalRevokeObjectURL.call(this, url);
        };
        return {
          setEnabled(nextEnabled) {
            captureEnabled = Boolean(nextEnabled);
            for (const source of urlSources.values()) {
              sourceTracks.get(source)?.setEnabled(captureEnabled && (!activeSource || source === activeSource));
            }
          },
          setActiveVideo(video) {
            const source = urlSources.get(String(video?.currentSrc || video?.src || "")) || null;
            if (!source || source === activeSource) return;
            activeSource = source;
            for (const candidate of urlSources.values()) {
              sourceTracks.get(candidate)?.setEnabled(captureEnabled && candidate === activeSource);
            }
          },
          getSnapshot(video) {
            const source = urlSources.get(String(video?.currentSrc || video?.src || ""));
            return source ? sourceTracks.get(source)?.snapshot() || null : null;
          },
          getStatus(video) {
            const source = urlSources.get(String(video?.currentSrc || video?.src || ""));
            return source ? sourceTracks.get(source)?.getStatus() || null : null;
          },
          setStatusListener(listener) {
            statusListener = typeof listener === "function" ? listener : null;
          },
          dispose() {
            statusListener = null;
            for (const source of urlSources.values()) sourceTracks.get(source)?.clearAll();
            urlSources.clear();
          }
        };
      }
      function pickBestVideo(videos, { getRect, getStyle }) {
        if (!videos.length) return null;
        const candidates = videos.map((video) => {
          const rect = getRect(video);
          if (!rect) return { video, area: 0 };
          const style = getStyle(video);
          const visible = rect.width > 120 && rect.height > 80 && style?.display !== "none" && style?.visibility !== "hidden" && Number(style?.opacity || 1) > 0;
          return { video, area: visible ? rect.width * rect.height : 0 };
        }).filter((item) => item.area > 0 && item.video.videoWidth > 0 && item.video.videoHeight > 0).sort((a, b) => b.area - a.area);
        return candidates[0]?.video || videos.find((video) => video.readyState >= 1 && video.videoWidth > 0) || null;
      }
      function scanDocumentVideo(rootDocument) {
        const videos = [...rootDocument?.querySelectorAll?.("video") || []];
        return pickBestVideo(videos, {
          getRect: (video) => video.getBoundingClientRect(),
          getStyle: (video) => video.ownerDocument?.defaultView?.getComputedStyle(video)
        });
      }
      function getVideoScreenshotIdentity() {
        return { videoId: extractVideoId(location.pathname) || "视频" };
      }
      function getLiveIdentity(rootDocument = document) {
        const pathname = rootDocument.defaultView?.location?.pathname || "";
        const roomId = extractLiveRoomId(pathname) || "直播间";
        const ownerElement = rootDocument.querySelector(".room-owner-username");
        const titleParts = String(rootDocument.title || "").split(" - ").map((part) => part.trim()).filter(Boolean);
        const titleOwner = titleParts.length >= 3 ? titleParts[titleParts.length - 2] : "";
        return {
          streamerName: String(ownerElement?.textContent || titleOwner || "主播").trim(),
          roomId
        };
      }
      function describeLiveFrameVideo(video) {
        if (!video?.videoWidth || !video.videoHeight) return null;
        const rect = video.getBoundingClientRect();
        const style = video.ownerDocument.defaultView.getComputedStyle(video);
        return {
          videoWidth: video.videoWidth,
          videoHeight: video.videoHeight,
          rect: {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height
          },
          viewportWidth: video.ownerDocument.defaultView.innerWidth,
          viewportHeight: video.ownerDocument.defaultView.innerHeight,
          objectFit: style.objectFit || "fill",
          objectPosition: style.objectPosition || "50% 50%"
        };
      }
      function startVideoFramePump(video, fps, onFrame, onError) {
        const frameInterval = 1e3 / Math.max(1, Number(fps) || 1);
        const useVideoFrames = typeof video?.requestVideoFrameCallback === "function";
        let callbackId = 0;
        let lastFrameAt = -Infinity;
        let stopped = false;
        const stop = () => {
          if (stopped) return;
          stopped = true;
          if (!callbackId) return;
          try {
            if (useVideoFrames) video.cancelVideoFrameCallback?.(callbackId);
            else cancelAnimationFrame(callbackId);
          } catch (error) {
            debugLog("startVideoFramePump.stop", error);
          }
          callbackId = 0;
        };
        const schedule = () => {
          if (stopped) return;
          callbackId = useVideoFrames ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick);
        };
        const tick = (now) => {
          if (stopped) return;
          if (now - lastFrameAt >= frameInterval - 1) {
            try {
              onFrame();
              lastFrameAt = now;
            } catch (error) {
              stop();
              onError?.(error);
              return;
            }
          }
          schedule();
        };
        schedule();
        return stop;
      }
      function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
      }
      function normalizedSelectionToSource(selection, video) {
        const number = (value) => Number(value) || 0;
        return {
          sx: clamp(number(selection?.x), 0, 1) * video.videoWidth,
          sy: clamp(number(selection?.y), 0, 1) * video.videoHeight,
          sw: clamp(number(selection?.w), 0, 1) * video.videoWidth,
          sh: clamp(number(selection?.h), 0, 1) * video.videoHeight
        };
      }
      function drawSelectedVideoFrame(video, selection, ctx, width, height) {
        const source = normalizedSelectionToSource(selection, video);
        if (source.sw < 2 || source.sh < 2) throw new Error("选区太小，请重新框选。");
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, width, height);
        try {
          ctx.drawImage(video, source.sx, source.sy, source.sw, source.sh, 0, 0, width, height);
        } catch (error) {
          if (error?.name === "SecurityError") {
            throw new Error(`SecurityError: 浏览器拒绝读取当前视频画面。${error.message || ""}`);
          }
          throw error;
        }
      }
      function calculateCaptureDimensions(video, selection, maxWidth = 720) {
        const source = normalizedSelectionToSource(selection, video);
        if (source.sw < 2 || source.sh < 2) throw new Error("选区太小，请重新框选。");
        const width = Math.max(2, Math.round(Math.min(maxWidth, source.sw) / 2) * 2);
        const height = Math.max(2, Math.round(width / (source.sw / source.sh) / 2) * 2);
        return { width, height };
      }
      function createCanvasCapture(video, selection, maxWidth = 720) {
        const { width, height } = calculateCaptureDimensions(video, selection, maxWidth);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: false });
        if (!ctx) throw new Error("无法创建录制画布。");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        return {
          canvas,
          ctx,
          width,
          height,
          draw: () => drawSelectedVideoFrame(video, selection, ctx, width, height)
        };
      }
      function chooseRecorderMimeType() {
        if (typeof MediaRecorder === "undefined") return "";
        return ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((type) => MediaRecorder.isTypeSupported?.(type)) || "";
      }
      function createCanvasRecorder(capture, fps) {
        if (typeof MediaRecorder === "undefined") throw new Error("当前浏览器不支持录制。");
        const captureStream = HTMLCanvasElement.prototype.captureStream || HTMLCanvasElement.prototype.mozCaptureStream;
        if (typeof captureStream !== "function") throw new Error("当前浏览器不支持画布录制。");
        const stream = captureStream.call(capture.canvas, fps);
        const mimeType = chooseRecorderMimeType();
        const options = { videoBitsPerSecond: capture.width >= 640 ? 6e6 : 4e6 };
        if (mimeType) options.mimeType = mimeType;
        let recorder;
        try {
          recorder = new MediaRecorder(stream, options);
        } catch (error) {
          for (const track of stream.getTracks()) track.stop();
          throw error;
        }
        return { stream, recorder, mimeType: recorder.mimeType || mimeType || "video/webm" };
      }
      function cleanupRecordingResources(recording) {
        if (!recording) return;
        recording.stopFramePump?.();
        if (recording.timerId) clearInterval(recording.timerId);
        if (recording.maxTimerId) clearTimeout(recording.maxTimerId);
        try {
          recording.stream?.getTracks().forEach((track) => track.stop());
        } catch (error) {
          debugLog("cleanupRecordingResources", error);
        }
      }
      function createCanvasRecording(video, selection, {
        maxWidth = 720,
        fps = 24,
        maxSeconds = 60,
        onComplete,
        onStopping
      } = {}) {
        const capture = createCanvasCapture(video, selection, maxWidth);
        const { recorder, stream, mimeType } = createCanvasRecorder(capture, fps);
        const recording = {
          video,
          recorder,
          stream,
          chunks: [],
          mimeType,
          selection,
          captureWidth: capture.width,
          captureHeight: capture.height,
          snapshot: {
            playbackRate: video.playbackRate,
            sourceStart: Number(video.currentTime) || 0
          },
          startedAt: performance.now(),
          stopFramePump: null,
          maxTimerId: 0,
          stopping: false,
          completed: false,
          stopReason: "",
          error: null
        };
        const finish = () => {
          if (recording.completed) return;
          recording.completed = true;
          recording.measuredDuration = Math.max(0, (performance.now() - recording.startedAt) / 1e3);
          recording.sourceEnd = Number(video.currentTime) || recording.snapshot.sourceStart + recording.measuredDuration;
          cleanupRecordingResources(recording);
          try {
            video.playbackRate = recording.snapshot.playbackRate;
          } catch (error) {
            debugLog("createCanvasRecording.finish", error);
          }
          try {
            video.pause();
          } catch (error) {
            debugLog("createCanvasRecording.finish", error);
          }
          void onComplete?.(recording);
        };
        recording.stop = (reason = "manual") => {
          if (recording.stopping || recording.completed) return;
          recording.stopping = true;
          recording.stopReason = reason;
          recording.stopFramePump?.();
          if (recording.maxTimerId) clearTimeout(recording.maxTimerId);
          recording.stopFramePump = null;
          recording.maxTimerId = 0;
          try {
            video.pause();
          } catch (error) {
            debugLog("createCanvasRecording", error);
          }
          onStopping?.(recording);
          try {
            if (recorder.state === "inactive") finish();
            else {
              try {
                recorder.requestData();
              } catch (error) {
                debugLog("createCanvasRecording", error);
              }
              recorder.stop();
            }
          } catch (error) {
            recording.error = error;
            finish();
          }
        };
        recording.start = async () => {
          try {
            video.pause();
            video.playbackRate = 1;
            capture.draw();
            recorder.start(250);
            recording.stopFramePump = startVideoFramePump(video, fps, capture.draw, (error) => {
              recording.error = error;
              recording.stop("error");
            });
            recording.maxTimerId = setTimeout(
              () => recording.stop("limit"),
              Math.max(1, Number(maxSeconds) || 60) * 1e3
            );
            await video.play();
          } catch (error) {
            recording.error = error instanceof Error ? error : new Error(String(error));
            recording.stop("error");
            throw recording.error;
          }
          return recording;
        };
        recording.destroy = () => {
          if (recording.completed) return;
          recording.completed = true;
          cleanupRecordingResources(recording);
          try {
            video.playbackRate = recording.snapshot.playbackRate;
          } catch (error) {
            debugLog("createCanvasRecording", error);
          }
          try {
            recorder.stop();
          } catch (error) {
            debugLog("createCanvasRecording", error);
          }
        };
        recorder.addEventListener("dataavailable", (event) => {
          if (event.data?.size > 0) recording.chunks.push(event.data);
        });
        recorder.addEventListener("error", (event) => {
          recording.error = event.error || new Error("录制失败。");
          recording.stop("error");
        });
        recorder.addEventListener("stop", finish, { once: true });
        return recording;
      }
      function createFrameCompositor() {
        const bound = (value, min, max) => Math.min(max, Math.max(min, value));
        const wrapText = (ctx, text, maxWidth, maxLines = 5) => {
          const lines = [];
          for (const paragraph of String(text || "").replace(/\r/g, "").split("\n")) {
            if (lines.length >= maxLines) break;
            if (!paragraph) {
              lines.push("");
              continue;
            }
            let line = "";
            for (const char of paragraph) {
              const candidate = line + char;
              if (line && ctx.measureText(candidate).width > maxWidth) {
                lines.push(line);
                line = char;
                if (lines.length >= maxLines) break;
              } else {
                line = candidate;
              }
            }
            if (lines.length < maxLines && line) lines.push(line);
          }
          if (lines.length === maxLines) {
            let last = lines[maxLines - 1];
            while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
            lines[maxLines - 1] = `${last}…`;
          }
          return lines;
        };
        const drawText = (ctx, width, height, layers) => {
          for (const layer of layers || []) {
            const value = String(layer.text || "").trim();
            if (!value) continue;
            const fontSize = Math.max(16, Math.round(width * layer.fontScale));
            const lineHeight = Math.round(fontSize * 1.18);
            ctx.save();
            ctx.font = `850 ${fontSize}px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineJoin = "round";
            ctx.miterLimit = 2;
            ctx.fillStyle = layer.textColor;
            ctx.strokeStyle = layer.strokeColor;
            ctx.lineWidth = Math.max(1, fontSize * layer.strokeScale * 2);
            const lines = wrapText(ctx, value, width * 0.9, 6);
            const span = Math.max(0, lines.length - 1) * lineHeight;
            const centerX = bound(layer.x, 0, 1) * width;
            const centerY = bound(layer.y, 0, 1) * height;
            lines.forEach((line, index) => {
              const y = centerY - span / 2 + index * lineHeight;
              if (layer.strokeScale > 0) ctx.strokeText(line, centerX, y);
              ctx.fillText(line, centerX, y);
            });
            ctx.restore();
          }
        };
        const normalizeCorner = (ctx, x, y, size) => {
          const image = ctx.getImageData(x, y, size, size);
          for (let offset = 0; offset < image.data.length; offset += 4) {
            if (image.data[offset + 3] < 255) {
              image.data[offset] = 0;
              image.data[offset + 1] = 0;
              image.data[offset + 2] = 0;
              image.data[offset + 3] = 0;
            }
          }
          ctx.putImageData(image, x, y);
        };
        const draw = (ctx, settings, source, fallbackWidth = 0, fallbackHeight = 0, binaryAlpha = false) => {
          const width = settings.outputWidth;
          const height = settings.outputHeight;
          const radius = Number(settings.outputRadius) || Math.min(width, height) * bound(Number(settings.cornerRadiusRatio) || 0, 0, 0.5);
          const transparent = settings.transparentCorners === true || radius > 0;
          const sourceWidth = Number(source.videoWidth || source.displayWidth || source.width || fallbackWidth);
          const sourceHeight = Number(source.videoHeight || source.displayHeight || source.height || fallbackHeight);
          const { crop } = settings;
          ctx.clearRect(0, 0, width, height);
          if (!transparent || radius <= 0) {
            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, width, height);
          }
          ctx.drawImage(
            source,
            crop.x * sourceWidth,
            crop.y * sourceHeight,
            crop.w * sourceWidth,
            crop.h * sourceHeight,
            0,
            0,
            width,
            height
          );
          drawText(ctx, width, height, settings.textLayers);
          if (!transparent || radius <= 0) return;
          ctx.save();
          ctx.globalCompositeOperation = "destination-in";
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.roundRect(0, 0, width, height, radius);
          ctx.fill();
          ctx.restore();
          if (!binaryAlpha) return;
          const size = Math.min(Math.max(1, Math.ceil(radius) + 1), width, height);
          normalizeCorner(ctx, 0, 0, size);
          normalizeCorner(ctx, width - size, 0, size);
          normalizeCorner(ctx, 0, height - size, size);
          normalizeCorner(ctx, width - size, height - size, size);
        };
        return { draw };
      }
      function installLiveFrameAgent(collector) {
        if (!collector || window.top === window) return null;
        const expectedOrigin = location.origin;
        let activeVideo = null;
        let enabled = initialLiveCaptureMode === "rewind";
        let observer = null;
        let recording = null;
        const frameId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        const post = (message, transfer = []) => {
          window.parent.postMessage({
            channel: LIVE_FRAME_CHANNEL,
            version: 1,
            ...message
          }, expectedOrigin, transfer);
        };
        const refreshVideo = () => {
          const video = scanDocumentVideo(document);
          if (video) {
            activeVideo = video;
            collector.setActiveVideo(video);
          }
          return activeVideo;
        };
        const postReady = () => {
          const video = refreshVideo();
          post({
            kind: "ready",
            frameId,
            roomId: extractLiveRoomId(location.pathname),
            hasVideo: Boolean(video),
            video: describeLiveFrameVideo(video)
          });
        };
        const completeRecording = async (session) => {
          if (recording !== session) return;
          recording = null;
          if (session.error || session.measuredDuration < 0.2 || !session.chunks.length) {
            post({
              kind: "recording-complete",
              recordingId: session.id,
              error: String(session.error?.message || session.error || "片段太短，至少需要 0.2 秒。")
            });
            return;
          }
          const blob = new Blob(session.chunks, { type: session.mimeType });
          const bytes = await blob.arrayBuffer();
          post({
            kind: "recording-complete",
            recordingId: session.id,
            result: {
              bytes,
              mimeType: session.mimeType,
              measuredDuration: session.measuredDuration,
              sourceStart: session.snapshot.sourceStart,
              sourceEnd: session.sourceEnd,
              captureWidth: session.captureWidth,
              captureHeight: session.captureHeight,
              liveWallClockStartMs: session.liveWallClockStartMs,
              liveIdentity: getLiveIdentity(document),
              stopReason: session.stopReason
            }
          }, [bytes]);
        };
        const stopFrameRecording = (reason = "manual") => {
          recording?.stop(reason);
        };
        const startFrameRecording = async (data) => {
          if (recording) throw new Error("已有录制任务正在进行。");
          const video = refreshVideo();
          if (!video?.videoWidth || !video.videoHeight) throw new Error("未找到可录制的视频。");
          const selection = data.selection || {};
          const maxWidth = Math.max(2, Number(data.maxWidth) || 720);
          const fps = Math.max(1, Number(data.fps) || 24);
          const session = createCanvasRecording(video, selection, {
            maxWidth,
            fps,
            maxSeconds: data.maxSeconds,
            onComplete: completeRecording
          });
          session.id = String(data.recordingId || "");
          session.liveWallClockStartMs = Date.now();
          recording = session;
          try {
            await session.start();
          } catch (error) {
            if (recording === session) recording = null;
            session.destroy?.();
            throw session.error || error;
          }
          return {
            recordingId: session.id,
            captureWidth: session.captureWidth,
            captureHeight: session.captureHeight,
            sourceStart: session.snapshot.sourceStart,
            liveWallClockStartMs: session.liveWallClockStartMs,
            liveIdentity: getLiveIdentity(document)
          };
        };
        const handleMessage = (event) => {
          if (!isLiveFrameMessage(event, expectedOrigin, window.parent) || event.data.kind !== "request") return;
          const { action, requestId } = event.data;
          if (action === "ping") {
            postReady();
            return;
          }
          if (action === "set-enabled") {
            enabled = Boolean(event.data.enabled);
            collector.setEnabled(enabled);
            post({ kind: "status", status: collector.getStatus(refreshVideo()) });
            return;
          }
          if (action === "get-status") {
            post({ kind: "response", requestId, status: collector.getStatus(refreshVideo()) });
            return;
          }
          if (action === "start-recording") {
            startFrameRecording(event.data).then(
              (result) => post({ kind: "response", requestId, result }),
              (error) => post({ kind: "response", requestId, error: String(error?.message || error) })
            );
            return;
          }
          if (action === "stop-recording") {
            stopFrameRecording(event.data.reason || "manual");
            post({ kind: "response", requestId, result: { accepted: true } });
            return;
          }
          if (action !== "get-snapshot") return;
          const video = refreshVideo();
          const snapshot = collector.getSnapshot(video);
          if (!snapshot) {
            post({
              kind: "response",
              requestId,
              snapshot: null,
              status: collector.getStatus(video)
            });
            return;
          }
          const parts = snapshot.parts;
          post({
            kind: "response",
            requestId,
            snapshot: {
              ...snapshot,
              parts,
              captureWidth: video?.videoWidth || 0,
              captureHeight: video?.videoHeight || 0,
              liveIdentity: getLiveIdentity(document)
            }
          }, parts.map((part) => part.buffer));
        };
        window.addEventListener("message", handleMessage);
        collector.setStatusListener((status) => post({ kind: "status", status }));
        collector.setEnabled(enabled);
        const startObserving = () => {
          refreshVideo();
          observer = new MutationObserver((records) => {
            const changed = records.some((record) => {
              if (record.type === "attributes") {
                return record.target instanceof HTMLVideoElement || record.target instanceof HTMLSourceElement;
              }
              return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof HTMLVideoElement || node instanceof HTMLSourceElement || node.querySelector?.("video, source"));
            });
            if (!changed) return;
            refreshVideo();
            postReady();
          });
          observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
          document.addEventListener("loadedmetadata", postReady, true);
          document.addEventListener("emptied", postReady, true);
          postReady();
        };
        if (document.documentElement) startObserving();
        else document.addEventListener("DOMContentLoaded", startObserving, { once: true });
        const dispose = () => {
          if (recording) {
            recording.destroy();
            recording = null;
          }
          observer?.disconnect();
          window.removeEventListener("message", handleMessage);
          document.removeEventListener("loadedmetadata", postReady, true);
          document.removeEventListener("emptied", postReady, true);
          collector.dispose();
        };
        window.addEventListener("beforeunload", dispose, { once: true });
        return { dispose };
      }
      function createLiveFrameClient({ onReady, onStatus, onRecordingComplete } = {}) {
        const expectedOrigin = location.origin;
        const peers = /* @__PURE__ */ new Map();
        const pending = /* @__PURE__ */ new Map();
        let nextRequestId = 1;
        let enabled = initialLiveCaptureMode === "rewind";
        const post = (target, message) => target?.postMessage?.({
          channel: LIVE_FRAME_CHANNEL,
          version: 1,
          kind: "request",
          ...message
        }, expectedOrigin);
        const findFrameElement = (target, rootDocument = document) => {
          for (const frame of rootDocument.querySelectorAll("iframe")) {
            try {
              if (frame.contentWindow === target) return frame;
              if (frame.contentDocument) {
                const nested = findFrameElement(target, frame.contentDocument);
                if (nested) return nested;
              }
            } catch (error) {
              debugLog("findFrameElement", error);
            }
          }
          return null;
        };
        const createVideoProxy = (source, frameId) => ({
          __liveFrameVideo: true,
          __liveFrameSource: source,
          get isConnected() {
            const peer = peers.get(source);
            return Boolean(peer?.frameId === frameId && peer.frame?.isConnected);
          },
          get videoWidth() {
            return Number(peers.get(source)?.video?.videoWidth) || 0;
          },
          get videoHeight() {
            return Number(peers.get(source)?.video?.videoHeight) || 0;
          }
        });
        const register = (source, data) => {
          const current = peers.get(source) || {};
          const frame = current.frame || findFrameElement(source);
          if (!frame) return;
          peers.set(source, {
            ...current,
            frame,
            frameId: data.frameId || current.frameId || "",
            roomId: data.roomId || current.roomId || "",
            video: data.video || current.video || null,
            proxy: current.proxy && current.frameId === (data.frameId || current.frameId || "") ? current.proxy : createVideoProxy(source, data.frameId || current.frameId || "")
          });
          post(source, { action: "set-enabled", enabled });
          onReady?.(source);
        };
        const handleMessage = (event) => {
          if (!isLiveFrameMessage(event, expectedOrigin)) return;
          const { data, source } = event;
          if (data.kind === "ready") {
            if (!findFrameElement(source)) return;
            register(source, data);
            return;
          }
          if (!peers.has(source)) return;
          if (data.kind === "recording-complete") {
            onRecordingComplete?.(data, peers.get(source)?.proxy || null);
            return;
          }
          if (data.kind === "status") {
            peers.set(source, { ...peers.get(source), status: data.status || null });
            onStatus?.(data.status || null, source);
            return;
          }
          if (data.kind !== "response" || !pending.has(data.requestId)) return;
          const request2 = pending.get(data.requestId);
          if (request2.source !== source) return;
          pending.delete(data.requestId);
          clearTimeout(request2.timer);
          if (data.status) {
            peers.set(source, { ...peers.get(source), status: data.status });
            onStatus?.(data.status, source);
          }
          if (data.error) request2.reject(new Error(data.error));
          else request2.resolve(data);
        };
        const request = (source, action, payload = {}) => new Promise((resolve, reject) => {
          if (!source || source === window) {
            reject(new Error("未找到活动直播播放器。"));
            return;
          }
          const requestId = nextRequestId++;
          const timer = window.setTimeout(() => {
            pending.delete(requestId);
            reject(new Error("活动直播播放器响应超时。"));
          }, 5e3);
          pending.set(requestId, { source, resolve, reject, timer });
          post(source, { ...payload, action, requestId });
        });
        const pingDocumentFrames = (rootDocument = document) => {
          for (const frame of rootDocument.querySelectorAll("iframe")) {
            try {
              post(frame.contentWindow, { action: "ping" });
              if (frame.contentDocument) pingDocumentFrames(frame.contentDocument);
            } catch (error) {
              debugLog("pingDocumentFrames", error);
            }
          }
        };
        const prunePeers = () => {
          for (const [source, peer] of peers) {
            if (!peer.frame?.isConnected) peers.delete(source);
          }
        };
        window.addEventListener("message", handleMessage);
        pingDocumentFrames();
        return {
          getVideos() {
            prunePeers();
            return [...peers.values()].filter((peer) => peer.frame?.isConnected && peer.video?.videoWidth > 0 && peer.video?.videoHeight > 0).map((peer) => peer.proxy);
          },
          getVideoDescriptor(video) {
            return peers.get(video?.__liveFrameSource)?.video || null;
          },
          getFrameElement(video) {
            return peers.get(video?.__liveFrameSource)?.frame || null;
          },
          getStatus(video) {
            const source = video?.__liveFrameSource || video?.ownerDocument?.defaultView;
            return peers.get(source)?.status || null;
          },
          async getSnapshot(video) {
            const source = video?.__liveFrameSource || video?.ownerDocument?.defaultView;
            const response = await request(source, "get-snapshot");
            return response.snapshot || null;
          },
          async startRecording(video, options) {
            const source = video?.__liveFrameSource;
            const response = await request(source, "start-recording", options);
            return response.result;
          },
          async stopRecording(video, options) {
            const source = video?.__liveFrameSource;
            const response = await request(source, "stop-recording", options);
            return response.result;
          },
          setEnabled(nextEnabled) {
            enabled = Boolean(nextEnabled);
            prunePeers();
            for (const source of peers.keys()) post(source, { action: "set-enabled", enabled });
            pingDocumentFrames();
          },
          ping: pingDocumentFrames,
          dispose() {
            window.removeEventListener("message", handleMessage);
            for (const requestState of pending.values()) {
              clearTimeout(requestState.timer);
              requestState.reject(new Error("活动直播播放器已关闭。"));
            }
            pending.clear();
            peers.clear();
          }
        };
      }
      var CancelledError = class extends Error {
        constructor(message = "用户取消了导出。") {
          super(message);
          this.name = "CancelledError";
        }
      };
      function createExportClipBlob(clip) {
        if (clip?.kind === "blob" && clip.blob instanceof Blob) return clip.blob;
        if (clip?.kind === "media-source" && Array.isArray(clip.parts) && clip.parts.length) {
          return new Blob(clip.parts, { type: clip.mimeType || "video/mp4" });
        }
        throw new Error("导出片段的媒体数据无效。");
      }
      function normalizeFrameTargetTimes(targetTimes) {
        const times = Array.from(targetTimes || [], (time) => Number(time));
        for (let index = 0; index < times.length; index += 1) {
          if (!Number.isFinite(times[index]) || times[index] < 0) {
            throw new Error("导出帧时间无效。");
          }
          if (index > 0 && times[index] < times[index - 1]) {
            throw new Error("导出帧时间必须按顺序排列。");
          }
        }
        return times;
      }
      async function createExportFrameSourceFromMediaApi(clip, mediaApi) {
        const { BlobSource, Input, MP4, VideoSampleSink, WEBM } = mediaApi || {};
        if (![BlobSource, Input, MP4, VideoSampleSink, WEBM].every(Boolean)) {
          throw new Error("媒体解码组件接口不完整。");
        }
        const blob = createExportClipBlob(clip);
        const input = new Input({
          source: new BlobSource(blob),
          formats: [MP4, WEBM]
        });
        let disposed = false;
        let reading = false;
        try {
          const videoTrack = await input.getPrimaryVideoTrack();
          if (!videoTrack) throw new Error("导出片段中没有可用的视频轨道。");
          if (!await videoTrack.canDecode()) {
            throw new Error("当前视频编码无法通过 WebCodecs 解码。");
          }
          const sink = new VideoSampleSink(videoTrack);
          return Object.freeze({
            async *framesAt(targetTimes, { signal = null } = {}) {
              if (disposed) throw new Error("导出帧源已释放。");
              if (reading) throw new Error("导出帧源不允许并发读取。");
              const times = normalizeFrameTargetTimes(targetTimes);
              if (!times.length) return;
              if (signal?.aborted) throw new CancelledError();
              reading = true;
              const abort = () => {
                disposed = true;
                try {
                  input.dispose();
                } catch (error) {
                  debugLog("abort", error);
                }
              };
              signal?.addEventListener("abort", abort, { once: true });
              let index = 0;
              let heldSample = null;
              try {
                for await (const sample of sink.samples(void 0, void 0, { skipLiveWait: true })) {
                  let sampleHeld = false;
                  try {
                    if (signal?.aborted) throw new CancelledError();
                    if (!Number.isFinite(sample.timestamp)) {
                      throw new Error("媒体解码组件返回了无效的画面时间。");
                    }
                    if (heldSample && sample.timestamp + 1e-10 < heldSample.timestamp) {
                      throw new Error("媒体解码组件没有按展示时间输出画面。");
                    }
                    while (index < times.length && sample.timestamp - times[index] > 1e-10) {
                      if (!heldSample) {
                        throw new Error(`无法解码 ${times[index].toFixed(3)} 秒的画面。`);
                      }
                      if (signal?.aborted) throw new CancelledError();
                      const frame = heldSample.toVideoFrame();
                      yield Object.freeze({ index, targetTime: times[index], frame });
                      index += 1;
                    }
                    if (index >= times.length) break;
                    try {
                      heldSample?.close();
                    } catch (error) {
                      debugLog("createExportFrameSourceFromMediaApi", error);
                    }
                    heldSample = sample;
                    sampleHeld = true;
                  } finally {
                    if (!sampleHeld) {
                      try {
                        sample.close();
                      } catch (error) {
                        debugLog("createExportFrameSourceFromMediaApi", error);
                      }
                    }
                  }
                }
                while (index < times.length) {
                  if (signal?.aborted) throw new CancelledError();
                  const sampleEnd = heldSample ? heldSample.timestamp + Number(heldSample.duration) : Number.NaN;
                  if (!heldSample || times[index] + 1e-10 < heldSample.timestamp || !Number.isFinite(sampleEnd) || times[index] >= sampleEnd - 1e-10) {
                    throw new Error(`无法解码 ${times[index].toFixed(3)} 秒的画面。`);
                  }
                  const frame = heldSample.toVideoFrame();
                  yield Object.freeze({ index, targetTime: times[index], frame });
                  index += 1;
                }
              } catch (error) {
                if (signal?.aborted) throw new CancelledError();
                throw error;
              } finally {
                try {
                  heldSample?.close();
                } catch (error) {
                  debugLog("createExportFrameSourceFromMediaApi", error);
                }
                reading = false;
                signal?.removeEventListener("abort", abort);
              }
            },
            dispose() {
              if (disposed) return;
              disposed = true;
              try {
                input.dispose();
              } catch (error) {
                debugLog("createExportFrameSourceFromMediaApi", error);
              }
            }
          });
        } catch (error) {
          try {
            input.dispose();
          } catch (error2) {
            debugLog("createExportFrameSourceFromMediaApi", error2);
          }
          throw error;
        }
      }
      var DEBUG = (() => {
        try {
          return GM_getValue("biliGifMakerDebugV1", false) === true;
        } catch (_) {
          return false;
        }
      })();
      function debugLog(scope, error) {
        if (!DEBUG) return;
        try {
          console.warn(`[bella-gif][${scope}]`, error);
        } catch (_) {
        }
      }
      var { readPrefs, writePrefs } = createPrefsStore({
        getGmValue: (key, fallback) => GM_getValue(key, fallback),
        setGmValue: (key, value) => GM_setValue(key, value),
        getLocalItem: (key) => localStorage.getItem(key),
        isTopWindow: () => typeof window !== "undefined" && window.top === window,
        debugLog
      });
      function downloadBlob(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = fileName || "贝报gif.gif";
        anchor.style.display = "none";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 6e4);
      }
      var IS_LIVE_PAGE = location.hostname === "live.bilibili.com";
      var IS_TOP_WINDOW = window.top === window;
      var pageWindow = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
      if (location.hostname === "studio.bk0717.com") {
        startPageBridge2({
          name: "bella-gif-helper",
          version: define_SCRIPT_METADATA_default.version,
          request: GM_xmlhttpRequest,
          target: pageWindow
        });
        return;
      }
      var initialLiveCaptureMode = "rewind";
      var screenshotShortcut;
      var startScreenshotShortcut = () => {
        screenshotShortcut = createScreenshotShortcut({
          document,
          clientId: "gif",
          read: () => GM_getValue(SCREENSHOT_PREF_KEY, null),
          write: (value) => GM_setValue(SCREENSHOT_PREF_KEY, value)
        });
      };
      if (document.documentElement) startScreenshotShortcut();
      else document.addEventListener("DOMContentLoaded", startScreenshotShortcut, { once: true });
      if (IS_LIVE_PAGE) {
        try {
          initialLiveCaptureMode = readPrefs().liveCaptureMode === "forward" ? "forward" : "rewind";
        } catch (error) {
          debugLog("liveCaptureModeBootstrap", error);
        }
      }
      var localLiveMediaCollector = IS_LIVE_PAGE ? installLiveMediaCollector(pageWindow, initialLiveCaptureMode === "rewind") : null;
      if (IS_LIVE_PAGE || location.pathname.startsWith("/video/")) {
        const startScreenshot = () => installLiveScreenshot({
          rootDocument: document,
          selectVideo: scanDocumentVideo,
          getIdentity: () => IS_LIVE_PAGE ? getLiveIdentity(document) : getVideoScreenshotIdentity(),
          download: downloadBlob
        });
        if (document.documentElement) startScreenshot();
        else document.addEventListener("DOMContentLoaded", startScreenshot, { once: true });
      }
      if (!IS_TOP_WINDOW) {
        if (IS_LIVE_PAGE) installLiveFrameAgent(localLiveMediaCollector);
        return;
      }
      var frameReadyListener = null;
      var frameStatusListener = null;
      var frameRecordingCompleteListener = null;
      var liveFrameClient = IS_LIVE_PAGE ? createLiveFrameClient({
        onReady: () => frameReadyListener?.(),
        onStatus: (status) => frameStatusListener?.(status),
        onRecordingComplete: (data, video) => frameRecordingCompleteListener?.(data, video)
      }) : null;
      var liveMediaCollector = IS_LIVE_PAGE ? {
        getFrameVideos() {
          return liveFrameClient?.getVideos?.() || [];
        },
        getVideoDescriptor(video) {
          return liveFrameClient?.getVideoDescriptor?.(video) || null;
        },
        getFrameElement(video) {
          return liveFrameClient?.getFrameElement?.(video) || null;
        },
        setEnabled(enabled) {
          localLiveMediaCollector?.setEnabled(enabled);
          liveFrameClient?.setEnabled(enabled);
        },
        setActiveVideo(video) {
          if (video?.ownerDocument === document) localLiveMediaCollector?.setActiveVideo(video);
        },
        getSnapshot(video) {
          if (video?.__liveFrameVideo) return liveFrameClient?.getSnapshot(video) || null;
          return localLiveMediaCollector?.getSnapshot(video) || null;
        },
        startRecording(video, options) {
          return liveFrameClient?.startRecording?.(video, options);
        },
        stopRecording(video, options) {
          return liveFrameClient?.stopRecording?.(video, options);
        },
        getStatus(video) {
          if (video?.__liveFrameVideo) return liveFrameClient?.getStatus(video) || null;
          return localLiveMediaCollector?.getStatus(video) || null;
        },
        setStatusListener(listener) {
          frameStatusListener = typeof listener === "function" ? listener : null;
          localLiveMediaCollector?.setStatusListener(listener);
        },
        setFrameReadyListener(listener) {
          frameReadyListener = typeof listener === "function" ? listener : null;
        },
        setRecordingCompleteListener(listener) {
          frameRecordingCompleteListener = typeof listener === "function" ? listener : null;
        },
        ping() {
          liveFrameClient?.ping();
        },
        dispose() {
          frameReadyListener = null;
          frameStatusListener = null;
          frameRecordingCompleteListener = null;
          localLiveMediaCollector?.dispose();
          liveFrameClient?.dispose();
        }
      } : null;
      function startApp() {
        const SCRIPT_NAME = "贝报 GIF 助手";
        const RECORD_FPS = 24;
        const RECORD_MAX_WIDTH = 720;
        const MAX_RECORD_SECONDS = 60;
        const MAX_EXPORT_FRAMES = 900;
        const ENCODE_TIMEOUT_MS = 6e5;
        const ENCODER_MAX_IN_FLIGHT_PER_WORKER = 2;
        const EXPORT_UI_UPDATE_INTERVAL_MS = 120;
        const LOOP_FRAME_CACHE_BUDGET_BYTES = 192 * 1024 * 1024;
        const MIN_SELECT_PX = 24;
        const EDITOR_CROP_PADDING = 18;
        const EDITOR_VIEWPORT_MOTION_MS = 260;
        const EDITOR_VIEWPORT_EASING = "cubic-bezier(0.33, 1, 0.68, 1)";
        const EDITOR_BACKGROUND_RESUME_DELAY_MS = 320;
        const TIMELINE_VIEWPORT_MOTION_MS = 420;
        const TIMELINE_THUMBNAIL_REFRESH_DELAY_MS = 1e3;
        const UI_SAFE_MARGIN = 14;
        const frameCompositor = createFrameCompositor();
        const state = {
          mode: "capture",
          busy: false,
          pageKey: "",
          pageSelection: null,
          pageSelectionSession: null,
          pageAdjustSession: null,
          editorCropSession: null,
          editorViewportAnimation: null,
          editorBackgroundIntent: null,
          editorBackgroundResumeTimer: 0,
          editorBackgroundResumeIdle: 0,
          editorPreviewRaf: 0,
          timelineDrag: null,
          timelinePreviewRaf: 0,
          timelinePreviewTarget: null,
          timelineSeekGate: createTimelineSeekGate(),
          timelineThumbnailToken: 0,
          timelineThumbnailJob: null,
          timelineThumbnailRefreshTimer: 0,
          timelineThumbnailRange: null,
          timelineAnalysis: null,
          timelineViewStart: 0,
          timelineViewEnd: 0,
          timelineViewportRaf: 0,
          timelineSettleToken: 0,
          timelineResumePlayback: false,
          recording: null,
          clip: null,
          editorCrop: { x: 0, y: 0, w: 1, h: 1 },
          aspectSquare: readAspectSquarePreference(),
          trimStart: 0,
          trimEnd: 0,
          trimPreviewToken: 0,
          trimPreviewCleanup: null,
          loopPreview: null,
          loopPreviewRegionTimer: 0,
          previewSettingsKey: null,
          routeGeneration: 0,
          exportEncodingSession: null,
          exportAbortController: null,
          exportFrameSource: null,
          cancelExportPreparation: null,
          launcherDrag: null,
          panelDrag: null,
          panelResize: null,
          panelLayoutRaf: 0,
          preferredPanelGeometry: null,
          shortcut: DEFAULT_SHORTCUT,
          shortcutRecording: false,
          textLayers: [],
          activeTextId: null,
          textLayerDrag: null,
          nextTextLayerId: 1,
          toastTimer: 0,
          encodingResourceTexts: null,
          mediaModulePromise: null,
          previewSnapshot: null,
          liveCaptureMode: initialLiveCaptureMode,
          mainVideo: null,
          videoScanQueued: false,
          viewportSyncRaf: 0,
          viewportNeedsResize: false
        };
        const host = document.createElement("div");
        host.id = "bili-gif-maker-host";
        document.documentElement.appendChild(host);
        const shadow = host.attachShadow({ mode: "open" });
        shadow.innerHTML = buildPanelTemplate(SCRIPT_NAME);
        const pickers = bindPanelPickers(shadow);
        enhanceSegmentedSelects(shadow);
        animateSegmentedGroups(shadow);
        for (const type of ["keydown", "keyup", "keypress"]) {
          shadow.addEventListener(type, (event) => {
            if (event.target?.matches?.("textarea, #colorPicker input")) event.stopPropagation();
          });
        }
        const $ = (selector) => shadow.querySelector(selector);
        const $$ = (selector) => [...shadow.querySelectorAll(selector)];
        const el = {
          launcher: $("#launcher"),
          panel: $("#panel"),
          panelResizeHandles: $$(".panel-resize-handle"),
          header: $(".header"),
          shortcutInput: $("#shortcutInput"),
          closeBtn: $("#closeBtn"),
          settingsBtn: $("#settingsBtn"),
          themeSelect: $("#themeSelect"),
          feedbackBtn: $("#feedbackBtn"),
          settingsSheet: $("#settingsSheet"),
          settingsCloseBtn: $("#settingsCloseBtn"),
          feedbackSheet: $("#feedbackSheet"),
          feedbackCloseBtn: $("#feedbackCloseBtn"),
          settingsTabs: $(".settings-tabs"),
          editStage: $("#editStage"),
          editorSettingsScroll: $("#editorSettingsScroll"),
          pageSelectionMarker: $("#pageSelectionMarker"),
          selectionToolbar: $("#selectionToolbar"),
          selectionRecordBtn: $("#selectionRecordBtn"),
          selectionTimer: $("#selectionTimer"),
          selectionReselectBtn: $("#selectionReselectBtn"),
          selectionClearBtn: $("#selectionClearBtn"),
          pageSelectOverlay: $("#pageSelectOverlay"),
          pageSelectBoundary: $("#pageSelectBoundary"),
          pageSelectBox: $("#pageSelectBox"),
          pageSelectCancel: $("#pageSelectCancel"),
          editorPreviewWrap: $("#editorPreviewWrap"),
          editorMotionLayer: $("#editorMotionLayer"),
          clipVideo: $("#clipVideo"),
          scrubVideo: $("#scrubVideo"),
          previewCanvas: $("#previewCanvas"),
          aspectSquareBtn: $("#aspectSquareBtn"),
          aspectFreeBtn: $("#aspectFreeBtn"),
          editorScreenshotBtn: $("#editorScreenshotBtn"),
          editorBoundary: $("#editorBoundary"),
          editorCropBox: $("#editorCropBox"),
          cropSizeBadge: $("#cropSizeBadge"),
          captionLayer: $("#captionLayer"),
          timelineTrack: $("#timelineTrack"),
          timelineFilmstrip: $("#timelineFilmstrip"),
          timelineSelected: $("#timelineSelected"),
          timelinePlayhead: $("#timelinePlayhead"),
          timelineStartHandle: $("#timelineStartHandle"),
          timelineEndHandle: $("#timelineEndHandle"),
          trimStartValue: $("#trimStartValue"),
          trimEndValue: $("#trimEndValue"),
          trimSummary: $("#trimSummary"),
          previewTrimBtn: $("#previewTrimBtn"),
          previewPlaybackInfo: $("#previewPlaybackInfo"),
          previewDirection: $("#previewDirection"),
          previewCycleTime: $("#previewCycleTime"),
          liveModeSwitch: $("#liveModeSwitch"),
          liveRewindModeBtn: $("#liveRewindModeBtn"),
          liveForwardModeBtn: $("#liveForwardModeBtn"),
          textLayerTabs: $("#textLayerTabs"),
          textEditor: $("#textEditor"),
          textEditorEmpty: $("#textEditorEmpty"),
          addTextBtn: $("#addTextBtn"),
          resolutionSelect: $("#resolutionSelect"),
          fpsSelect: $("#fpsSelect"),
          actionEstimate: $("#actionEstimate"),
          speedSelect: $("#speedSelect"),
          loopModeSelect: $("#loopModeSelect"),
          qualitySelect: $("#qualitySelect"),
          cornerRadiusSelect: $("#cornerRadiusSelect"),
          captionText: $("#captionText"),
          fontScale: $("#fontScale"),
          fontScaleValue: $("#fontScaleValue"),
          textColor: $("#textColor"),
          textColorSwatches: $$(".color-swatch"),
          strokeColor: $("#strokeColor"),
          strokeScale: $("#strokeScale"),
          newRecordingBtn: $("#newRecordingBtn"),
          generateBtn: $("#generateBtn"),
          mainActions: $("#mainActions"),
          cancelExportWrap: $("#cancelExportWrap"),
          cancelExportBtn: $("#cancelExportBtn"),
          progressWrap: $("#progressWrap"),
          progress: $("#progress"),
          status: $("#status"),
          toast: $("#toast")
        };
        const diagnostics = createDiagnosticReporter({
          endpoint: true ? "" : "",
          request: typeof GM_xmlhttpRequest === "function" ? (options) => GM_xmlhttpRequest(options) : void 0,
          version: define_SCRIPT_METADATA_default.version,
          userAgent: navigator.userAgent
        });
        let closePanelSheets = () => {
        };
        let activeSession = null;
        const round3 = (value) => Number.isFinite(value) ? Math.round(value * 1e3) / 1e3 : void 0;
        function diagnosticDetails(extra = {}) {
          const clip = state.clip;
          let mode = "video_record";
          if (IS_LIVE_PAGE) mode = state.liveCaptureMode === "rewind" ? "live_rewind" : "live_record";
          let selection;
          if (clip) {
            selection = { start: round3(state.trimStart), end: round3(state.trimEnd) };
            if (!IS_LIVE_PAGE && Number.isFinite(clip.sourceStart)) {
              selection.sourceStart = round3(clip.sourceStart + state.trimStart);
              selection.sourceEnd = round3(clip.sourceStart + state.trimEnd);
            } else if (IS_LIVE_PAGE && Number.isFinite(clip.liveWallClockStartMs)) {
              selection.liveStartAt = new Date(clip.liveWallClockStartMs + state.trimStart * 1e3).toISOString();
              selection.liveEndAt = new Date(clip.liveWallClockStartMs + state.trimEnd * 1e3).toISOString();
            }
          }
          return {
            pageUrl: location.href,
            mode,
            clip: clip ? { kind: clip.kind, duration: clip.duration, width: clip.width, height: clip.height } : void 0,
            selection,
            ...extra
          };
        }
        function ensureSession() {
          if (!activeSession) activeSession = diagnostics.session(diagnosticDetails());
          else activeSession.update(diagnosticDetails());
          return activeSession;
        }
        function endSession(reason) {
          if (!activeSession) return;
          const session = activeSession;
          activeSession = null;
          session.abandon(reason, diagnosticDetails());
        }
        function describeVideoSource(video) {
          const isIframe = Boolean(video?.__liveFrameVideo);
          const rawSrc = isIframe ? "" : String(video?.currentSrc || video?.src || "");
          const srcKind = !video ? "none" : isIframe ? "iframe" : video.srcObject ? "stream" : /^blob:/i.test(rawSrc) ? "blob" : rawSrc ? "url" : "empty";
          return { hasVideo: Boolean(video), isIframe, srcKind };
        }
        function reportFailure(action, error) {
          if (error instanceof CancelledError) return;
          const session = activeSession;
          activeSession = null;
          if (session) {
            session.update(diagnosticDetails());
            session.fail(error, { action });
          } else {
            diagnostics.begin(action, diagnosticDetails()).fail(error);
          }
        }
        function formatTime(seconds) {
          if (!Number.isFinite(seconds)) return "--:--.---";
          const safe = Math.max(0, seconds);
          const hours = Math.floor(safe / 3600);
          const minutes = Math.floor(safe % 3600 / 60);
          const secs = safe % 60;
          const secText = secs.toFixed(3).padStart(6, "0");
          return hours > 0 ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${secText}` : `${String(minutes).padStart(2, "0")}:${secText}`;
        }
        function formatRecordTime(seconds) {
          const safe = Math.max(0, Number(seconds) || 0);
          const minutes = Math.floor(safe / 60);
          const secs = safe % 60;
          return `${String(minutes).padStart(2, "0")}:${secs.toFixed(1).padStart(4, "0")}`;
        }
        function showToast(message, type = "") {
          if (!message) return;
          clearTimeout(state.toastTimer);
          el.toast.textContent = message;
          el.toast.className = type || "";
          el.toast.classList.remove("hidden");
          state.toastTimer = window.setTimeout(() => el.toast.classList.add("hidden"), type === "error" ? 4200 : 2600);
        }
        function setStatus(message, type = "") {
          el.status.textContent = message || "";
          el.status.className = type || "";
          el.status.classList.toggle("hidden", !message);
          if (type === "error" && (el.panel.classList.contains("hidden") || state.mode === "capture" || state.mode === "recording")) {
            showToast(message, "error");
          }
        }
        function setProgress(percent) {
          const value = clamp(Number(percent) || 0, 0, 100);
          el.progress.style.width = `${value}%`;
          el.progressWrap.setAttribute("aria-valuenow", String(Math.round(value)));
        }
        function hasSelectValue(select, value) {
          return Array.from(select?.options || []).some((option) => option.value === value);
        }
        function readAspectSquarePreference() {
          return readPrefs().aspectSquare !== false;
        }
        function saveAspectSquarePreference(value) {
          writePrefs({ aspectSquare: Boolean(value) });
        }
        function restoreExportPreferences() {
          const saved = readPrefs().exportPreferences;
          if (!saved || typeof saved !== "object") return;
          if (hasSelectValue(el.fpsSelect, String(saved.fps))) el.fpsSelect.value = String(saved.fps);
          if (hasSelectValue(el.qualitySelect, String(saved.quality))) el.qualitySelect.value = String(saved.quality);
          if (hasSelectValue(el.cornerRadiusSelect, String(saved.cornerRadius))) {
            el.cornerRadiusSelect.value = String(saved.cornerRadius);
          }
          [el.fpsSelect, el.qualitySelect, el.cornerRadiusSelect].forEach(syncSegmentedSelect);
        }
        function restoreShortcutPreference() {
          state.shortcut = normalizeShortcut(readPrefs().shortcut) || DEFAULT_SHORTCUT;
          screenshotShortcut.registerAction("gif-launcher", state.shortcut);
        }
        function saveShortcutPreference() {
          writePrefs({ shortcut: state.shortcut });
          screenshotShortcut.registerAction("gif-launcher", state.shortcut);
        }
        function renderShortcutSetting() {
          const label = formatShortcut(state.shortcut);
          el.shortcutInput.value = state.shortcutRecording ? "按下快捷键" : label;
          el.shortcutInput.classList.toggle("recording", state.shortcutRecording);
        }
        function beginShortcutRecording() {
          state.shortcutRecording = true;
          renderShortcutSetting();
        }
        function endShortcutRecording() {
          state.shortcutRecording = false;
          renderShortcutSetting();
        }
        function handleShortcutInputKeyDown(event) {
          if (!state.shortcutRecording) return;
          event.preventDefault();
          event.stopPropagation();
          if (event.key === "Escape") {
            endShortcutRecording();
            el.shortcutInput.blur();
            return;
          }
          if (event.repeat || event.isComposing || event.keyCode === 229) return;
          const shortcut = shortcutFromKeyboardEvent(event);
          if (!shortcut) return;
          if (screenshotShortcut.conflicts(shortcut, "gif-launcher")) {
            showToast("快捷键已被占用", "error");
            return;
          }
          state.shortcut = shortcut;
          saveShortcutPreference();
          endShortcutRecording();
          el.shortcutInput.blur();
        }
        function handleGlobalShortcutKeyDown(event) {
          if (state.shortcutRecording || state.pageSelectionSession || event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229) return;
          if (isEditableShortcutEvent(event)) return;
          if (!matchesShortcut(event, state.shortcut)) return;
          event.preventDefault();
          event.stopImmediatePropagation?.();
          handleLauncherAction();
        }
        function saveExportPreference(input) {
          if (!input || !["fpsSelect", "qualitySelect", "cornerRadiusSelect"].includes(input.id)) return;
          const current = readPrefs().exportPreferences;
          const saved = current && typeof current === "object" ? { ...current } : {};
          if (input === el.fpsSelect) saved.fps = input.value;
          if (input === el.qualitySelect) saved.quality = input.value;
          if (input === el.cornerRadiusSelect) saved.cornerRadius = input.value;
          writePrefs({ exportPreferences: saved });
        }
        function pointInRect(x, y, rect) {
          return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        }
        function normalizeScreenRect(x1, y1, x2, y2) {
          const left = Math.min(x1, x2);
          const top = Math.min(y1, y2);
          const right = Math.max(x1, x2);
          const bottom = Math.max(y1, y2);
          return { left, top, right, bottom, width: right - left, height: bottom - top };
        }
        function intersectRects(a, b) {
          const left = Math.max(a.left, b.left);
          const top = Math.max(a.top, b.top);
          const right = Math.min(a.right, b.right);
          const bottom = Math.min(a.bottom, b.bottom);
          if (right <= left || bottom <= top) return null;
          return { left, top, right, bottom, width: right - left, height: bottom - top };
        }
        function parseObjectPositionToken(token, axis) {
          const value = String(token || "").toLowerCase();
          if (value.endsWith("%")) {
            const percent = Number.parseFloat(value);
            return Number.isFinite(percent) ? clamp(percent / 100, 0, 1) : 0.5;
          }
          if (value === "left" || value === "top") return 0;
          if (value === "right" || value === "bottom") return 1;
          if (value === "center") return 0.5;
          if (value.endsWith("px")) return axis === "x" ? 0 : 0;
          return 0.5;
        }
        function getVideoViewportRect(video) {
          if (!video) return null;
          if (video.__liveFrameVideo) {
            const descriptor = liveMediaCollector?.getVideoDescriptor(video);
            const frame = liveMediaCollector?.getFrameElement(video);
            if (!descriptor?.rect || !frame?.isConnected) return null;
            const frameRect = frame.getBoundingClientRect();
            return mapLiveFrameVideoRect(frameRect, descriptor);
          }
          const localRect = video.getBoundingClientRect();
          if (video.ownerDocument === document) return localRect;
          let ownerDocument = video.ownerDocument;
          let left = localRect.left;
          let top = localRect.top;
          while (ownerDocument && ownerDocument !== document) {
            let frame = null;
            try {
              frame = ownerDocument.defaultView?.frameElement || null;
            } catch (error) {
              debugLog("getVideoViewportRect", error);
            }
            if (!frame) return null;
            const frameRect = frame.getBoundingClientRect();
            left += frameRect.left;
            top += frameRect.top;
            ownerDocument = frame.ownerDocument;
          }
          return {
            left,
            top,
            right: left + localRect.width,
            bottom: top + localRect.height,
            width: localRect.width,
            height: localRect.height
          };
        }
        function getVideoComputedStyle(video) {
          if (video?.__liveFrameVideo) {
            const descriptor = liveMediaCollector?.getVideoDescriptor(video);
            return {
              display: "block",
              visibility: "visible",
              opacity: "1",
              objectFit: descriptor?.objectFit || "fill",
              objectPosition: descriptor?.objectPosition || "50% 50%"
            };
          }
          return video?.ownerDocument?.defaultView?.getComputedStyle(video) || getComputedStyle(video);
        }
        function getMediaMapping(video) {
          if (!video || !video.isConnected || !video.videoWidth || !video.videoHeight) return null;
          const rect = getVideoViewportRect(video);
          if (!rect || rect.width <= 1 || rect.height <= 1) return null;
          const style = getVideoComputedStyle(video);
          const fit = style.objectFit || "fill";
          const posTokens = String(style.objectPosition || "50% 50%").trim().split(/\s+/);
          const posX = parseObjectPositionToken(posTokens[0], "x");
          const posY = parseObjectPositionToken(posTokens[1] || posTokens[0], "y");
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          let renderedWidth = rect.width;
          let renderedHeight = rect.height;
          let scaleX = rect.width / vw;
          let scaleY = rect.height / vh;
          if (fit === "contain" || fit === "cover" || fit === "scale-down" || fit === "none") {
            let scale;
            if (fit === "cover") {
              scale = Math.max(rect.width / vw, rect.height / vh);
            } else if (fit === "none") {
              scale = 1;
            } else if (fit === "scale-down") {
              scale = Math.min(1, Math.min(rect.width / vw, rect.height / vh));
            } else {
              scale = Math.min(rect.width / vw, rect.height / vh);
            }
            renderedWidth = vw * scale;
            renderedHeight = vh * scale;
            scaleX = scale;
            scaleY = scale;
          }
          const offsetX = (rect.width - renderedWidth) * posX;
          const offsetY = (rect.height - renderedHeight) * posY;
          const renderedRect = {
            left: rect.left + offsetX,
            top: rect.top + offsetY,
            right: rect.left + offsetX + renderedWidth,
            bottom: rect.top + offsetY + renderedHeight,
            width: renderedWidth,
            height: renderedHeight
          };
          const elementRect = {
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height
          };
          const visibleRect = intersectRects(renderedRect, elementRect);
          if (!visibleRect) return null;
          return {
            rect: elementRect,
            renderedRect,
            visibleRect,
            videoWidth: vw,
            videoHeight: vh,
            screenToSource(clientX, clientY) {
              return {
                x: clamp((clientX - renderedRect.left) / scaleX, 0, vw),
                y: clamp((clientY - renderedRect.top) / scaleY, 0, vh)
              };
            },
            sourceToScreen(sourceX, sourceY) {
              return {
                x: renderedRect.left + sourceX * scaleX,
                y: renderedRect.top + sourceY * scaleY
              };
            }
          };
        }
        function scanMainVideo() {
          const videos = [];
          const collectVideos = (rootDocument) => {
            videos.push(...rootDocument.querySelectorAll("video"));
            for (const frame of rootDocument.querySelectorAll("iframe")) {
              try {
                if (frame.contentDocument) collectVideos(frame.contentDocument);
              } catch (error) {
                debugLog("collectVideos", error);
              }
            }
          };
          collectVideos(document);
          const frameVideos = liveMediaCollector?.getFrameVideos?.() || [];
          if (frameVideos.length) {
            videos.length = 0;
            videos.push(...frameVideos);
          }
          if (!videos.length) return null;
          return pickBestVideo(videos, {
            getRect: getVideoViewportRect,
            getStyle: getVideoComputedStyle
          });
        }
        function getMainVideo() {
          const current = state.mainVideo;
          if (current?.isConnected && current.videoWidth > 0 && current.videoHeight > 0) return current;
          state.mainVideo = scanMainVideo();
          return state.mainVideo;
        }
        function invalidateMainVideo() {
          const previousVideo = state.mainVideo;
          state.mainVideo = null;
          if (state.recording?.remote && previousVideo && !previousVideo.isConnected) {
            state.recording.error = new Error("活动直播播放器已重建，录制已停止。");
            void finalizeRecording(state.recording);
          }
          if (state.videoScanQueued) return;
          state.videoScanQueued = true;
          queueMicrotask(() => {
            state.videoScanQueued = false;
            const video = getMainVideo();
            liveMediaCollector?.setActiveVideo(video);
            liveMediaCollector?.ping?.();
            updateLiveRewindTitle();
          });
        }
        function currentPageKey() {
          const p = new URLSearchParams(location.search).get("p") || "";
          return `${location.pathname}?p=${p}`;
        }
        function updateModeUi() {
          const editVisible = state.mode === "edit" || state.mode === "exporting";
          el.editStage.classList.toggle("hidden", !editVisible);
          const recording = state.mode === "recording";
          const pageSelectionVisible = state.mode === "capture" || recording;
          el.launcher.classList.toggle("recording", recording);
          el.launcher.textContent = "";
          el.pageSelectionMarker.classList.toggle("recording", recording);
          if (!pageSelectionVisible) {
            el.pageSelectionMarker.classList.add("hidden");
            el.selectionToolbar.classList.add("hidden");
          }
          const recordDisabled = !state.pageSelection || state.busy || Boolean(state.recording?.stopping);
          el.selectionRecordBtn.disabled = recordDisabled;
          el.selectionRecordBtn.textContent = recording ? state.recording?.stopping ? "正在停止…" : "■ 停止" : "● 录制";
          el.selectionRecordBtn.classList.toggle("recording", recording);
          el.selectionTimer.classList.toggle("hidden", !recording);
          el.selectionReselectBtn.classList.toggle("hidden", recording);
          el.selectionClearBtn.classList.toggle("hidden", recording);
          el.selectionReselectBtn.disabled = recording || state.mode === "exporting";
          el.selectionClearBtn.disabled = recording || state.mode === "exporting";
          const showSelectionTools = Boolean(state.pageSelection) && !state.pageSelectionSession && (state.mode === "capture" || state.mode === "recording");
          el.selectionToolbar.classList.toggle("hidden", !showSelectionTools);
          const lockEditor = state.mode === "exporting";
          if (!editVisible || lockEditor) pickers.close();
          el.panel.setAttribute("aria-busy", String(lockEditor));
          $$(".edit-lockable").forEach((node) => {
            node.disabled = lockEditor;
            node.classList.toggle("disabled", lockEditor);
          });
          el.editorCropBox.style.pointerEvents = lockEditor ? "none" : "auto";
          el.captionLayer.classList.toggle("locked", lockEditor);
          el.addTextBtn.disabled = lockEditor || state.textLayers.length >= 8;
          el.mainActions.classList.toggle("hidden", lockEditor);
          el.cancelExportWrap.classList.toggle("hidden", !lockEditor);
          el.progressWrap.classList.toggle("hidden", !lockEditor);
          if (el.liveModeSwitch) {
            el.liveModeSwitch.classList.toggle("hidden", !IS_LIVE_PAGE);
            const rewindActive = state.liveCaptureMode === "rewind";
            el.liveRewindModeBtn.setAttribute("aria-pressed", String(rewindActive));
            el.liveForwardModeBtn.setAttribute("aria-pressed", String(!rewindActive));
          }
        }
        function clampLauncherPosition(left, top) {
          const rect = el.launcher.getBoundingClientRect();
          const width = rect.width || 54;
          const height = rect.height || 54;
          return {
            left: clamp(left, UI_SAFE_MARGIN, Math.max(UI_SAFE_MARGIN, window.innerWidth - width - UI_SAFE_MARGIN)),
            top: clamp(top, UI_SAFE_MARGIN, Math.max(UI_SAFE_MARGIN, window.innerHeight - height - UI_SAFE_MARGIN))
          };
        }
        function applyLauncherPosition(left, top, { save = false } = {}) {
          const pos = clampLauncherPosition(left, top);
          el.launcher.style.left = `${Math.round(pos.left)}px`;
          el.launcher.style.top = `${Math.round(pos.top)}px`;
          el.launcher.style.right = "auto";
          el.launcher.style.bottom = "auto";
          if (save) writePrefs({ launcherPosition: pos });
        }
        function restoreLauncherPosition() {
          let restored = false;
          const pos = readPrefs().launcherPosition;
          if (pos && Number.isFinite(pos.left) && Number.isFinite(pos.top)) {
            applyLauncherPosition(pos.left, pos.top);
            restored = true;
          }
          if (!restored) {
            const rect = el.launcher.getBoundingClientRect();
            applyLauncherPosition(rect.left, rect.top);
          }
        }
        function createFrameScheduler(handler) {
          let pending = null;
          let rafId = 0;
          const run = () => {
            rafId = 0;
            const next = pending;
            pending = null;
            if (next) handler(next);
          };
          return {
            schedule(event) {
              pending = event;
              if (rafId) return;
              rafId = requestAnimationFrame(run);
            },
            flush() {
              if (rafId) cancelAnimationFrame(rafId);
              rafId = 0;
              run();
            },
            cancel() {
              if (rafId) cancelAnimationFrame(rafId);
              rafId = 0;
              pending = null;
            }
          };
        }
        function handleLauncherPointerDown(event) {
          if (event.button !== void 0 && event.button !== 0) return;
          const rect = el.launcher.getBoundingClientRect();
          state.launcherDrag = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            left: rect.left,
            top: rect.top,
            moved: false
          };
          el.launcher.classList.add("dragging");
          el.launcher.setPointerCapture?.(event.pointerId);
          event.preventDefault();
        }
        const launcherMoveScheduler = createFrameScheduler(applyLauncherPointerMove);
        function applyLauncherPointerMove(event) {
          const drag = state.launcherDrag;
          if (!drag) return;
          applyLauncherPosition(drag.left + event.clientX - drag.startX, drag.top + event.clientY - drag.startY);
        }
        function handleLauncherPointerMove(event) {
          const drag = state.launcherDrag;
          if (!drag || drag.pointerId !== event.pointerId) return;
          const dx = event.clientX - drag.startX;
          const dy = event.clientY - drag.startY;
          if (!drag.moved && Math.hypot(dx, dy) >= 5) drag.moved = true;
          if (!drag.moved) return;
          event.preventDefault();
          launcherMoveScheduler.schedule(event);
        }
        function finishLauncherPointer(event, cancelled = false) {
          const drag = state.launcherDrag;
          if (!drag || drag.pointerId !== event.pointerId) return;
          launcherMoveScheduler.flush();
          state.launcherDrag = null;
          el.launcher.classList.remove("dragging");
          try {
            el.launcher.releasePointerCapture?.(drag.pointerId);
          } catch (error) {
            debugLog("finishLauncherPointer", error);
          }
          if (drag.moved) {
            const rect = el.launcher.getBoundingClientRect();
            applyLauncherPosition(rect.left, rect.top, { save: true });
            return;
          }
          if (!cancelled) handleLauncherAction();
        }
        function getEditorViewportRect() {
          const rect = el.editorPreviewWrap.getBoundingClientRect();
          return {
            left: rect.left + el.editorPreviewWrap.clientLeft,
            top: rect.top + el.editorPreviewWrap.clientTop,
            width: el.editorPreviewWrap.clientWidth,
            height: el.editorPreviewWrap.clientHeight
          };
        }
        function applyEditorVideoLayout(layout) {
          [el.clipVideo, el.scrubVideo].filter(Boolean).forEach((video) => Object.assign(video.style, {
            left: `${layout.left}px`,
            top: `${layout.top}px`,
            width: `${layout.width}px`,
            height: `${layout.height}px`,
            transform: "none"
          }));
        }
        function readEditorVideoLayout() {
          if (!el.clipVideo) return null;
          const layout = {
            left: Number.parseFloat(el.clipVideo.style.left),
            top: Number.parseFloat(el.clipVideo.style.top),
            width: Number.parseFloat(el.clipVideo.style.width),
            height: Number.parseFloat(el.clipVideo.style.height)
          };
          return Object.values(layout).every(Number.isFinite) && layout.width > 1 && layout.height > 1 ? layout : null;
        }
        function calculateEditorCropGeometry(layout) {
          const crop = state.editorCrop;
          return {
            left: layout.left + crop.x * layout.width,
            top: layout.top + crop.y * layout.height,
            width: crop.w * layout.width,
            height: crop.h * layout.height
          };
        }
        function setOutputPreviewVisible(visible) {
          if (!el.editorMotionLayer || !el.previewCanvas) return;
          el.editorMotionLayer.classList.toggle("output-previewing", visible);
          el.previewCanvas.style.visibility = visible ? "visible" : "hidden";
        }
        function applyEditorCropGeometry(layout) {
          if (!layout) return null;
          const crop = calculateEditorCropGeometry(layout);
          Object.assign(el.editorCropBox.style, {
            left: `${crop.left}px`,
            top: `${crop.top}px`,
            width: `${crop.width}px`,
            height: `${crop.height}px`,
            visibility: "visible"
          });
          Object.assign(el.editorBoundary.style, {
            left: `${layout.left}px`,
            top: `${layout.top}px`,
            width: `${layout.width}px`,
            height: `${layout.height}px`
          });
          Object.assign(el.captionLayer.style, {
            left: `${crop.left}px`,
            top: `${crop.top}px`,
            width: `${crop.width}px`,
            height: `${crop.height}px`
          });
          Object.assign(el.previewCanvas.style, {
            left: `${crop.left}px`,
            top: `${crop.top}px`,
            width: `${Math.max(1, crop.width)}px`,
            height: `${Math.max(1, crop.height)}px`,
            borderRadius: "0px"
          });
          if (state.editorCropSession || state.editorViewportAnimation || state.editorBackgroundIntent) {
            setOutputPreviewVisible(false);
          }
          if (el.cropSizeBadge) {
            const sourceWidth = Math.max(1, Number(state.clip?.width) || 1);
            const sourceHeight = Math.max(1, Number(state.clip?.height) || 1);
            el.cropSizeBadge.textContent = `${Math.round(state.editorCrop.w * sourceWidth)} × ${Math.round(state.editorCrop.h * sourceHeight)}`;
          }
          updateRoundedCropGuide(crop.width, crop.height);
          updateTextLayerMetrics(crop.width);
          return crop;
        }
        function calculateFittedEditorViewport(viewport = null, crop = state.editorCrop) {
          if (!state.clip || !el.editorPreviewWrap || !el.clipVideo) return;
          const targetViewport = viewport || getEditorViewportRect();
          if (targetViewport.width <= 1 || targetViewport.height <= 1) return;
          const videoWidth = Math.max(1, state.clip.width || el.clipVideo.videoWidth || 1);
          const videoHeight = Math.max(1, state.clip.height || el.clipVideo.videoHeight || 1);
          return calculateCropViewport(
            targetViewport.width,
            targetViewport.height,
            videoWidth,
            videoHeight,
            crop,
            EDITOR_CROP_PADDING
          );
        }
        function prepareEditorViewportAnimation() {
          el.editorMotionLayer.style.willChange = "transform";
        }
        function clearEditorViewportAnimation(session = state.editorViewportAnimation) {
          if (session) {
            session.animations.forEach((animation) => {
              animation.onfinish = null;
              animation.cancel();
            });
            if (state.editorViewportAnimation === session) state.editorViewportAnimation = null;
          }
          el.editorMotionLayer.style.willChange = "";
          el.editorPreviewWrap.classList.remove("viewport-transitioning");
        }
        function fitCropIntoPreview() {
          clearEditorViewportAnimation();
          const fitted = calculateFittedEditorViewport();
          if (fitted) applyEditorVideoLayout(fitted);
        }
        function readMotionRect(element) {
          const rect = element.getBoundingClientRect();
          return {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height
          };
        }
        function isVisibleViewportTransition(transform) {
          return Math.abs(transform.translateX) >= 0.5 || Math.abs(transform.translateY) >= 0.5 || Math.abs(transform.scaleX - 1) >= 2e-3 || Math.abs(transform.scaleY - 1) >= 2e-3;
        }
        function cancelEditorBackgroundResume() {
          clearTimeout(state.editorBackgroundResumeTimer);
          state.editorBackgroundResumeTimer = 0;
          if (state.editorBackgroundResumeIdle && typeof window.cancelIdleCallback === "function") {
            window.cancelIdleCallback(state.editorBackgroundResumeIdle);
          }
          state.editorBackgroundResumeIdle = 0;
        }
        function suspendEditorBackgroundWork() {
          cancelEditorBackgroundResume();
          state.editorBackgroundIntent = true;
          updateLoopPreviewClock();
          const preview = state.loopPreview;
          if (preview?.frame) el.clipVideo.currentTime = preview.times[preview.frame.sourceIndex];
          cancelEditorPreviewRender();
          setOutputPreviewVisible(false);
        }
        function resumeEditorBackgroundWork() {
          cancelEditorBackgroundResume();
          const intent = state.editorBackgroundIntent;
          state.editorBackgroundIntent = null;
          if (!intent || !state.clip || state.mode !== "edit") return;
          updateLoopPreviewClock();
          scheduleEditorPreviewRender();
        }
        function scheduleEditorBackgroundResume() {
          if (!state.editorBackgroundIntent) return;
          cancelEditorBackgroundResume();
          state.editorBackgroundResumeTimer = window.setTimeout(() => {
            state.editorBackgroundResumeTimer = 0;
            if (typeof window.requestIdleCallback === "function") {
              state.editorBackgroundResumeIdle = window.requestIdleCallback(() => {
                state.editorBackgroundResumeIdle = 0;
                resumeEditorBackgroundWork();
              }, { timeout: 600 });
              return;
            }
            resumeEditorBackgroundWork();
          }, EDITOR_BACKGROUND_RESUME_DELAY_MS);
        }
        function discardEditorBackgroundIntent() {
          cancelEditorBackgroundResume();
          state.editorBackgroundIntent = null;
        }
        function finishEditorViewportAnimation(session) {
          if (state.editorViewportAnimation !== session) return;
          applyEditorVideoLayout(session.targetLayout);
          applyEditorCropGeometry(session.targetLayout);
          clearEditorViewportAnimation(session);
          updateResolutionOptions();
          updateEstimatedFileSize();
          scheduleEditorPreviewRender();
          scheduleEditorBackgroundResume();
        }
        function settleEditorViewportAnimation() {
          const session = state.editorViewportAnimation;
          if (!session) return;
          const viewport = getEditorViewportRect();
          const currentRect = readMotionRect(el.clipVideo);
          clearEditorViewportAnimation(session);
          const currentLayout = {
            left: currentRect.left - viewport.left,
            top: currentRect.top - viewport.top,
            width: currentRect.width,
            height: currentRect.height
          };
          applyEditorVideoLayout(currentLayout);
          applyEditorCropGeometry(currentLayout);
        }
        function animateCropIntoPreview(precomputedTarget = null) {
          if (!state.clip || el.editStage.classList.contains("hidden")) return;
          settleEditorViewportAnimation();
          suspendEditorBackgroundWork();
          const firstLayout = readEditorVideoLayout();
          const fitted = precomputedTarget || calculateFittedEditorViewport();
          if (!firstLayout || !fitted) {
            scheduleEditorBackgroundResume();
            return;
          }
          const transform = calculateViewportTransitionTransform(firstLayout, fitted);
          const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          const canAnimate = typeof el.editorMotionLayer?.animate === "function";
          if (reducedMotion || !canAnimate || !isVisibleViewportTransition(transform)) {
            applyEditorVideoLayout(fitted);
            applyEditorCropGeometry(fitted);
            clearEditorViewportAnimation();
            updateResolutionOptions();
            updateEstimatedFileSize();
            scheduleEditorPreviewRender();
            scheduleEditorBackgroundResume();
            return;
          }
          prepareEditorViewportAnimation();
          el.editorPreviewWrap.classList.add("viewport-transitioning");
          const motionAnimation = el.editorMotionLayer.animate([
            { transformOrigin: "0 0", transform: "translate(0px, 0px) scale(1, 1)" },
            {
              transformOrigin: "0 0",
              transform: `translate(${transform.translateX}px, ${transform.translateY}px) scale(${transform.scaleX}, ${transform.scaleY})`
            }
          ], {
            duration: EDITOR_VIEWPORT_MOTION_MS,
            easing: EDITOR_VIEWPORT_EASING,
            fill: "both"
          });
          const session = { animations: [motionAnimation], targetLayout: fitted };
          state.editorViewportAnimation = session;
          motionAnimation.onfinish = () => finishEditorViewportAnimation(session);
        }
        function isNarrowPanelViewport() {
          return window.innerWidth <= 540;
        }
        function readSavedPanelGeometry() {
          const saved = readPrefs().panelGeometry;
          if (saved && ["left", "top", "width", "height"].every((key) => Number.isFinite(saved[key]))) {
            return saved;
          }
          return null;
        }
        function savePanelGeometry(geometry) {
          const saved = {
            left: Math.round(geometry.left),
            top: Math.round(geometry.top),
            width: Math.round(geometry.width),
            height: Math.round(geometry.height)
          };
          state.preferredPanelGeometry = saved;
          writePrefs({ panelGeometry: saved });
        }
        function panelGeometryFromRect(rect = el.panel.getBoundingClientRect()) {
          return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
        }
        function getDefaultPanelGeometry() {
          const availableWidth = Math.max(1, window.innerWidth - UI_SAFE_MARGIN * 2);
          const availableHeight = Math.max(1, window.innerHeight - UI_SAFE_MARGIN * 2);
          const maxWidth = Math.min(420, availableWidth);
          const idealWidth = Math.round(window.innerHeight * 0.39 + 28);
          const width = clamp(idealWidth, Math.min(PANEL_MIN_WIDTH, maxWidth), maxWidth);
          const height = Math.min(availableHeight, 820);
          return {
            left: Math.max(UI_SAFE_MARGIN, window.innerWidth - width - UI_SAFE_MARGIN),
            top: UI_SAFE_MARGIN,
            width,
            height
          };
        }
        function applyPanelGeometry(geometry) {
          el.panel.style.right = "auto";
          el.panel.style.left = `${geometry.left}px`;
          el.panel.style.top = `${geometry.top}px`;
          el.panel.style.width = `${geometry.width}px`;
          el.panel.style.height = `${geometry.height}px`;
          el.panel.style.maxHeight = `${Math.max(1, window.innerHeight - UI_SAFE_MARGIN * 2)}px`;
        }
        function clearDesktopPanelGeometry() {
          ["right", "left", "top", "width", "height", "max-height"].forEach((property) => {
            el.panel.style.removeProperty(property);
          });
        }
        function updatePanelContentLayout() {
          if (el.panel.classList.contains("hidden")) return;
          const rect = el.panel.getBoundingClientRect();
          const previewSize = Math.min(
            520,
            Math.max(1, rect.width - 24),
            Math.max(PANEL_PREVIEW_MIN, rect.height - PANEL_PREVIEW_RESERVE)
          );
          el.panel.style.setProperty("--editor-preview-size", `${previewSize}px`);
          fitCropIntoPreview();
          updateEditorCropBox();
          updateTimelinePlayhead();
        }
        function schedulePanelContentLayout() {
          if (state.panelLayoutRaf) return;
          state.panelLayoutRaf = requestAnimationFrame(() => {
            state.panelLayoutRaf = 0;
            updatePanelContentLayout();
          });
        }
        function fitEditorLayout() {
          if (isNarrowPanelViewport()) {
            clearDesktopPanelGeometry();
            schedulePanelContentLayout();
            return;
          }
          const preferred = state.preferredPanelGeometry || getDefaultPanelGeometry();
          const visible = constrainPanelGeometry(
            preferred,
            window.innerWidth,
            window.innerHeight,
            UI_SAFE_MARGIN
          );
          applyPanelGeometry(visible);
          schedulePanelContentLayout();
        }
        function handlePanelHeaderPointerDown(event) {
          if (event.button !== 0 || state.busy || isNarrowPanelViewport()) return;
          if (event.target.closest?.("button, input, select, textarea, a")) return;
          const rect = el.panel.getBoundingClientRect();
          state.panelDrag = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            startLeft: rect.left,
            startTop: rect.top
          };
          el.header.setPointerCapture?.(event.pointerId);
          event.preventDefault();
        }
        const panelHeaderMoveScheduler = createFrameScheduler(applyPanelHeaderPointerMove);
        function applyPanelHeaderPointerMove(event) {
          const drag = state.panelDrag;
          if (!drag) return;
          const rect = el.panel.getBoundingClientRect();
          applyPanelGeometry(constrainPanelGeometry(
            {
              left: drag.startLeft + event.clientX - drag.startX,
              top: drag.startTop + event.clientY - drag.startY,
              width: rect.width,
              height: rect.height
            },
            window.innerWidth,
            window.innerHeight,
            UI_SAFE_MARGIN
          ));
        }
        function handlePanelHeaderPointerMove(event) {
          const drag = state.panelDrag;
          if (!drag || drag.pointerId !== event.pointerId) return;
          event.preventDefault();
          panelHeaderMoveScheduler.schedule(event);
        }
        function finishPanelHeaderDrag(event) {
          const drag = state.panelDrag;
          if (!drag || event && drag.pointerId !== event.pointerId) return;
          panelHeaderMoveScheduler.flush();
          state.panelDrag = null;
          try {
            el.header.releasePointerCapture?.(drag.pointerId);
          } catch (error) {
            debugLog("finishPanelHeaderDrag", error);
          }
          const geometry = constrainPanelGeometry(
            panelGeometryFromRect(),
            window.innerWidth,
            window.innerHeight,
            UI_SAFE_MARGIN
          );
          applyPanelGeometry(geometry);
          savePanelGeometry(geometry);
        }
        function handlePanelResizePointerDown(event) {
          if (event.button !== 0 || state.busy || isNarrowPanelViewport()) return;
          const handle = event.currentTarget.dataset.panelResize;
          const rect = panelGeometryFromRect();
          state.panelResize = {
            pointerId: event.pointerId,
            handle,
            startX: event.clientX,
            startY: event.clientY,
            startRect: rect
          };
          event.currentTarget.setPointerCapture?.(event.pointerId);
          event.preventDefault();
          event.stopPropagation();
        }
        const panelResizeMoveScheduler = createFrameScheduler(applyPanelResizePointerMove);
        function applyPanelResizePointerMove(event) {
          const resize = state.panelResize;
          if (!resize) return;
          applyPanelGeometry(calculatePanelResize(
            resize.startRect,
            resize.handle,
            event.clientX - resize.startX,
            event.clientY - resize.startY,
            window.innerWidth,
            window.innerHeight,
            UI_SAFE_MARGIN
          ));
          schedulePanelContentLayout();
        }
        function handlePanelResizePointerMove(event) {
          const resize = state.panelResize;
          if (!resize || resize.pointerId !== event.pointerId) return;
          event.preventDefault();
          panelResizeMoveScheduler.schedule(event);
        }
        function finishPanelResize(event, cancelled = false) {
          const resize = state.panelResize;
          if (!resize || resize.pointerId !== event.pointerId) return;
          panelResizeMoveScheduler.flush();
          state.panelResize = null;
          try {
            event.currentTarget.releasePointerCapture?.(resize.pointerId);
          } catch (error) {
            debugLog("finishPanelResize", error);
          }
          const geometry = cancelled ? resize.startRect : panelGeometryFromRect();
          applyPanelGeometry(geometry);
          schedulePanelContentLayout();
          if (!cancelled) savePanelGeometry(geometry);
        }
        function handlePanelResizeKeyDown(event) {
          if (state.busy || isNarrowPanelViewport()) return;
          const handle = event.currentTarget.dataset.panelResize;
          const step = event.shiftKey ? 40 : 10;
          const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
          const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
          if (!dx && !dy || dx && !/[ew]/.test(handle) || dy && !/[ns]/.test(handle)) return;
          const geometry = calculatePanelResize(
            panelGeometryFromRect(),
            handle,
            dx,
            dy,
            window.innerWidth,
            window.innerHeight,
            UI_SAFE_MARGIN
          );
          applyPanelGeometry(geometry);
          savePanelGeometry(geometry);
          schedulePanelContentLayout();
          event.preventDefault();
        }
        function keepFloatingUiInViewport() {
          const rect = el.launcher.getBoundingClientRect();
          applyLauncherPosition(rect.left, rect.top, { save: true });
          if (!el.panel.classList.contains("hidden")) fitEditorLayout();
        }
        function releaseTimelineThumbnails() {
          cancelTimelineThumbnailRefresh();
          state.timelineThumbnailRange = null;
          state.timelineAnalysis = null;
          if (!el.timelineFilmstrip) return;
          el.timelineFilmstrip.replaceChildren();
        }
        function cancelTimelineThumbnailRefresh() {
          clearTimeout(state.timelineThumbnailRefreshTimer);
          state.timelineThumbnailRefreshTimer = 0;
          state.timelineThumbnailToken += 1;
          state.timelineThumbnailJob?.controller.abort();
          state.timelineThumbnailJob = null;
          el.timelineTrack?.classList.remove("timeline-refreshing");
          el.timelineFilmstrip?.removeAttribute("aria-busy");
        }
        function scheduleTimelineThumbnailRefresh(clip, view) {
          cancelTimelineThumbnailRefresh();
          const range = state.timelineThumbnailRange;
          if (range && range.start === view.start && range.end === view.end) return;
          state.timelineThumbnailRefreshTimer = window.setTimeout(() => {
            state.timelineThumbnailRefreshTimer = 0;
            if (state.clip !== clip) return;
            void buildTimelineThumbnails(clip, view);
          }, TIMELINE_THUMBNAIL_REFRESH_DELAY_MS);
        }
        function createTimelineThumbnailCanvases() {
          return Array.from({ length: TIMELINE_THUMBNAIL_COUNT }, () => {
            const canvas = document.createElement("canvas");
            canvas.width = TIMELINE_THUMBNAIL_WIDTH;
            canvas.height = TIMELINE_THUMBNAIL_HEIGHT;
            return canvas;
          });
        }
        function drawTimelineThumbnail(video, canvas) {
          const ctx = canvas.getContext("2d", { alpha: false, colorSpace: "srgb", willReadFrequently: true });
          if (!ctx) return null;
          const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight);
          const width = video.videoWidth * scale;
          const height = video.videoHeight * scale;
          ctx.drawImage(video, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
          canvas.classList.add("ready");
          return ctx.getImageData(0, 0, canvas.width, canvas.height);
        }
        function calculateTimelineThumbnailAnalysis(images) {
          const colorBuckets = /* @__PURE__ */ new Set();
          let previousLuma = null;
          let motionTotal = 0;
          let motionSamples = 0;
          for (const image of images) {
            const pixels = image.data;
            const luma = new Uint8Array(Math.ceil(pixels.length / 16));
            let sampleIndex = 0;
            for (let offset = 0; offset < pixels.length; offset += 16) {
              const red = pixels[offset];
              const green = pixels[offset + 1];
              const blue = pixels[offset + 2];
              colorBuckets.add(red >> 4 << 8 | green >> 4 << 4 | blue >> 4);
              const value = Math.round(red * 0.299 + green * 0.587 + blue * 0.114);
              luma[sampleIndex] = value;
              if (previousLuma) {
                motionTotal += Math.abs(value - previousLuma[sampleIndex]);
                motionSamples += 1;
              }
              sampleIndex += 1;
            }
            previousLuma = luma;
          }
          return Object.freeze({
            colorComplexity: clamp(colorBuckets.size / 1200, 0.08, 1),
            motionComplexity: clamp(motionTotal / Math.max(1, motionSamples) / 96, 0.04, 1)
          });
        }
        function cleanupClipAttachment(clip, video) {
          const attachment = clip?.attachments?.get(video);
          if (attachment) {
            clip.attachments.delete(video);
            try {
              if (attachment.sourceBuffer?.updating) attachment.sourceBuffer.abort();
            } catch (error) {
              debugLog("cleanupClipAttachment", error);
            }
          }
          try {
            video.pause();
          } catch (error) {
            debugLog("cleanupClipAttachment", error);
          }
          video.removeAttribute("src");
          try {
            video.load();
          } catch (error) {
            debugLog("cleanupClipAttachment", error);
          }
          if (attachment) URL.revokeObjectURL(attachment.url);
        }
        function appendMediaSourcePart(sourceBuffer, part) {
          return new Promise((resolve, reject) => {
            let settled = false;
            const finish = (error = null) => {
              if (settled) return;
              settled = true;
              sourceBuffer.removeEventListener("updateend", onUpdateEnd);
              sourceBuffer.removeEventListener("error", onError);
              error ? reject(error) : resolve();
            };
            const onUpdateEnd = () => finish();
            const onError = () => finish(new Error("直播片段追加失败。"));
            sourceBuffer.addEventListener("updateend", onUpdateEnd, { once: true });
            sourceBuffer.addEventListener("error", onError, { once: true });
            try {
              sourceBuffer.appendBuffer(part);
            } catch (error) {
              finish(error);
            }
          });
        }
        async function attachClipToVideo(clip, video) {
          if (!clip || !video) throw new Error("片段播放源无效。");
          cleanupClipAttachment(clip, video);
          if (clip.kind !== "media-source") {
            video.src = clip.url;
            video.load();
            if (video.readyState < 1) await waitForEvent(video, "loadedmetadata", 1e4);
            return;
          }
          const MediaSourceClass = pageWindow.MediaSource || window.MediaSource;
          if (!MediaSourceClass?.isTypeSupported?.(clip.mimeType)) {
            throw new Error(`浏览器不支持当前直播编码：${clip.mimeType}`);
          }
          const mediaSource = new MediaSourceClass();
          const url = URL.createObjectURL(mediaSource);
          const attachment = { mediaSource, sourceBuffer: null, url };
          clip.attachments.set(video, attachment);
          video.src = url;
          video.load();
          try {
            await waitForEvent(mediaSource, "sourceopen", 1e4);
            if (clip.attachments.get(video) !== attachment) throw new Error("片段播放源已释放。");
            const sourceBuffer = mediaSource.addSourceBuffer(clip.mimeType);
            attachment.sourceBuffer = sourceBuffer;
            for (let index = 0; index < clip.parts.length; index += 1) {
              const part = clip.parts[index];
              try {
                await appendMediaSourcePart(sourceBuffer, part);
              } catch (_) {
                const boxes = readIsoBoxes(asBytes(part, false)).map((box) => box.type).join("+") || "unknown";
                const label = index === 0 ? "初始化段" : `媒体段 ${index}`;
                throw new Error(`直播${label}追加失败（${boxes}，${clip.mimeType}）。`);
              }
            }
            if (mediaSource.readyState === "open") {
              const bufferedEnd = sourceBuffer.buffered.length ? sourceBuffer.buffered.end(sourceBuffer.buffered.length - 1) : clip.duration;
              mediaSource.duration = Math.max(clip.duration, bufferedEnd);
              mediaSource.endOfStream();
            }
            if (video.readyState < 1) await waitForEvent(video, "loadedmetadata", 1e4);
          } catch (error) {
            cleanupClipAttachment(clip, video);
            throw error;
          }
        }
        async function createDetachedClipVideo(clip) {
          const video = document.createElement("video");
          video.muted = true;
          video.playsInline = true;
          video.preload = "auto";
          await attachClipToVideo(clip, video);
          return video;
        }
        function releaseDetachedClipVideo(clip, video) {
          if (!video) return;
          cleanupClipAttachment(clip, video);
        }
        function closeImageBitmaps(frames) {
          for (const frame of frames || []) {
            try {
              frame.close();
            } catch (error) {
              debugLog("closeImageBitmaps", error);
            }
          }
        }
        async function capturePaletteFrames(frameSource, windows, clip, settings, { signal = null } = {}) {
          if (!frameSource) throw new Error("没有可用于调色板的解码源。");
          const targets = windows.flatMap((times, windowIndex) => times.map((time, indexInWindow) => ({
            indexInWindow,
            time,
            windowIndex
          })));
          const samples = [];
          try {
            for await (const decoded of frameSource.framesAt(targets.map((target) => target.time), { signal })) {
              const target = targets[decoded.index];
              const frame = decoded.frame;
              try {
                const sourceWidth = Math.max(2, frame.displayWidth || clip.width);
                const sourceHeight = Math.max(2, frame.displayHeight || clip.height);
                const crop = settings.crop;
                const sx = Math.round(clamp(crop.x, 0, 1) * sourceWidth);
                const sy = Math.round(clamp(crop.y, 0, 1) * sourceHeight);
                const sw = Math.max(2, Math.min(sourceWidth - sx, Math.round(crop.w * sourceWidth)));
                const sh = Math.max(2, Math.min(sourceHeight - sy, Math.round(crop.h * sourceHeight)));
                const scale = Math.min(1, PALETTE_SAMPLE_MAX_EDGE / Math.max(sw, sh));
                samples.push({
                  bitmap: await createImageBitmap(frame, sx, sy, sw, sh, {
                    resizeWidth: Math.max(2, Math.round(sw * scale)),
                    resizeHeight: Math.max(2, Math.round(sh * scale)),
                    resizeQuality: "medium"
                  }),
                  ...target
                });
              } finally {
                try {
                  frame.close();
                } catch (error) {
                  debugLog("capturePaletteFrames", error);
                }
              }
            }
            return samples;
          } catch (error) {
            closeImageBitmaps(samples.map((sample) => sample.bitmap));
            throw error;
          }
        }
        async function buildTimelineThumbnails(clip, view = null, { captureAnalysis = false } = {}) {
          if (!clip) return;
          state.timelineThumbnailToken += 1;
          state.timelineThumbnailJob?.controller.abort();
          const token = state.timelineThumbnailToken;
          const controller = new AbortController();
          const canvases = createTimelineThumbnailCanvases();
          const job = { controller };
          const range = calculateTimelineViewport(view?.start, view?.end, clip.duration);
          state.timelineThumbnailJob = job;
          el.timelineFilmstrip?.setAttribute("aria-busy", "true");
          el.timelineTrack?.classList.add("timeline-refreshing");
          let video = null;
          try {
            video = await createDetachedClipVideo(clip);
            const images = [];
            for (let index = 0; index < canvases.length; index += 1) {
              if (controller.signal.aborted || state.clip !== clip || token !== state.timelineThumbnailToken) {
                throw new CancelledError();
              }
              const time = range.start + (range.end - range.start) * index / Math.max(1, canvases.length - 1);
              await seekVideo(video, Math.min(time, Math.max(0, clip.duration - 1e-3)), clip.duration, controller.signal);
              const image = drawTimelineThumbnail(video, canvases[index]);
              if (image) images.push(image);
            }
            if (controller.signal.aborted || state.timelineThumbnailJob !== job) throw new CancelledError();
            el.timelineFilmstrip.replaceChildren(...canvases);
            state.timelineThumbnailRange = range;
            positionTimelineFilmstrip();
            if (captureAnalysis || !state.timelineAnalysis) {
              state.timelineAnalysis = calculateTimelineThumbnailAnalysis(images);
            }
            updateEstimatedFileSize();
          } catch (error) {
            if (!(error instanceof CancelledError)) el.timelineFilmstrip?.removeAttribute("aria-busy");
          } finally {
            if (video) releaseDetachedClipVideo(clip, video);
            if (state.timelineThumbnailJob === job) {
              state.timelineThumbnailJob = null;
              el.timelineTrack?.classList.remove("timeline-refreshing");
              el.timelineFilmstrip?.removeAttribute("aria-busy");
            }
          }
        }
        function openPanel() {
          if (!state.clip) {
            beginPageSelection();
            return;
          }
          el.panel.classList.remove("hidden");
          el.panel.scrollTop = 0;
          if (el.editorSettingsScroll) el.editorSettingsScroll.scrollTop = 0;
          fitEditorLayout();
          updateModeUi();
        }
        function closePanel() {
          pickers.close();
          closePanelSheets();
          clearEditorViewportAnimation();
          cancelEditorPreviewRender();
          stopTrimPreview();
          setOutputPreviewVisible(false);
          el.panel.classList.add("hidden");
          activeSession?.event("panel_closed");
        }
        function setLiveCaptureMode(mode) {
          if (!IS_LIVE_PAGE || mode !== "rewind" && mode !== "forward") return;
          state.liveCaptureMode = mode;
          writePrefs({ liveCaptureMode: mode });
          liveMediaCollector?.setEnabled(mode === "rewind");
          updateModeUi();
          updateLiveRewindTitle();
        }
        function liveWarmupMessage(video) {
          const status = liveMediaCollector?.getStatus(video);
          const seconds = Math.max(0, Number(status?.duration) || 0);
          if (seconds >= 0.1) return `回溯正在预热，已缓存 ${seconds.toFixed(1)} 秒，等待可解码关键帧。`;
          return "回溯正在预热，请稍后再试。";
        }
        async function captureLiveRewind() {
          if (!IS_LIVE_PAGE || !liveMediaCollector || state.busy || state.mode === "recording" || state.mode === "exporting") return;
          const sourceVideo = getMainVideo();
          if (!sourceVideo) {
            ensureSession().event("rewind_no_video", describeVideoSource(null), { warn: true });
            showToast("未找到正在播放的直播画面。", "error");
            return;
          }
          const expectedPageKey = currentPageKey();
          const expectedGeneration = state.routeGeneration;
          liveMediaCollector.setActiveVideo(sourceVideo);
          state.busy = true;
          stopTrimPreview();
          updateModeUi();
          try {
            const snapshot = await Promise.resolve(liveMediaCollector.getSnapshot(sourceVideo));
            if (currentPageKey() !== expectedPageKey || state.routeGeneration !== expectedGeneration) return;
            if (!snapshot) {
              const status = liveMediaCollector.getStatus(sourceVideo);
              const seconds = Math.max(0, Number(status?.duration) || 0);
              ensureSession().event(seconds >= 0.1 ? "rewind_waiting_keyframe" : "rewind_warmup_empty", {
                ...describeVideoSource(sourceVideo),
                statusState: status?.state || "none",
                bufferedSec: Math.round(seconds * 10) / 10,
                frameCount: liveMediaCollector.getFrameVideos().length
              }, { warn: true });
              showToast(liveWarmupMessage(sourceVideo));
              return;
            }
            const snapshotBytes = snapshot.parts.reduce((sum, part) => sum + part.byteLength, 0);
            if (snapshotBytes < 1024) throw new Error("回溯片段尚未准备好。");
            await loadLiveRewindClip(snapshot, {
              measuredDuration: snapshot.duration,
              sourceStart: snapshot.sourceStart,
              sourceEnd: snapshot.sourceEnd,
              captureWidth: snapshot.captureWidth || sourceVideo.videoWidth,
              captureHeight: snapshot.captureHeight || sourceVideo.videoHeight,
              initialTrimStart: snapshot.trimStart,
              initialTrimEnd: snapshot.trimEnd,
              clipKind: "live-rewind",
              liveWallClockStartMs: snapshot.liveWallClockStartMs,
              liveIdentity: snapshot.liveIdentity || getLiveIdentity(document)
            });
            if (currentPageKey() !== expectedPageKey || state.routeGeneration !== expectedGeneration) {
              disposeClip();
              return;
            }
            const session = ensureSession();
            session.update(diagnosticDetails());
            session.event("rewind_loaded", {
              isIframe: Boolean(sourceVideo.__liveFrameVideo),
              bufferedSec: Math.round((Number(snapshot.duration) || 0) * 10) / 10
            });
            state.mode = "edit";
            el.panel.classList.remove("hidden");
            el.panel.scrollTop = 0;
            if (el.editorSettingsScroll) el.editorSettingsScroll.scrollTop = 0;
            fitEditorLayout();
            setStatus("");
            requestAnimationFrame(() => {
              void ensureTrimPreviewPlaying();
            });
          } catch (error) {
            reportFailure("live_rewind", error);
            disposeClip();
            state.mode = "capture";
            showToast(friendlyError(error), "error");
          } finally {
            state.busy = false;
            updateModeUi();
            if (state.mode === "edit") updateEstimatedFileSize();
          }
        }
        function handleLauncherAction() {
          handlePageRouteChange();
          if (state.mode === "capture") {
            if (IS_LIVE_PAGE && state.liveCaptureMode === "rewind") void captureLiveRewind();
            else beginPageSelection();
            return;
          }
          if (state.mode === "recording") {
            stopRecording("manual");
            return;
          }
          if (el.panel.classList.contains("hidden")) openPanel();
          else closePanel();
        }
        function disposeClip() {
          state.exportFrameSource?.dispose();
          state.exportFrameSource = null;
          discardEditorBackgroundIntent();
          clearEditorViewportAnimation();
          cancelEditorPreviewRender();
          stopTrimPreview();
          stopTimelineRefit();
          releaseTimelineThumbnails();
          const clip = state.clip;
          if (clip?.attachments) {
            for (const video of [...clip.attachments.keys()]) cleanupClipAttachment(clip, video);
          }
          if (clip?.url) URL.revokeObjectURL(clip.url);
          state.clip = null;
          if (el.previewCanvas) {
            setOutputPreviewVisible(false);
            el.previewCanvas.width = 1;
            el.previewCanvas.height = 1;
          }
          try {
            el.clipVideo.pause();
            el.clipVideo.removeAttribute("src");
            el.clipVideo.load();
            el.scrubVideo.pause();
            el.scrubVideo.classList.remove("active");
            el.scrubVideo.removeAttribute("src");
            el.scrubVideo.load();
          } catch (error) {
            debugLog("disposeClip", error);
          }
          state.editorCrop = { x: 0, y: 0, w: 1, h: 1 };
          state.aspectSquare = readAspectSquarePreference();
          state.trimStart = 0;
          state.trimEnd = 0;
          state.textLayers = [];
          state.activeTextId = null;
          state.textLayerDrag = null;
          renderTextLayerTabs();
          renderTextLayers();
        }
        function clearPageSelection({ keepStatus = false } = {}) {
          state.pageSelection = null;
          state.pageAdjustSession = null;
          el.pageSelectionMarker.classList.add("hidden");
          el.selectionToolbar.classList.add("hidden");
          updateModeUi();
          if (!keepStatus) setStatus("");
        }
        function selectionToScreenRect(selection, mapping) {
          const source = {
            sx: clamp(selection.x, 0, 1) * mapping.videoWidth,
            sy: clamp(selection.y, 0, 1) * mapping.videoHeight,
            sw: clamp(selection.w, 0, 1) * mapping.videoWidth,
            sh: clamp(selection.h, 0, 1) * mapping.videoHeight
          };
          const topLeft = mapping.sourceToScreen(source.sx, source.sy);
          const bottomRight = mapping.sourceToScreen(source.sx + source.sw, source.sy + source.sh);
          return normalizeScreenRect(topLeft.x, topLeft.y, bottomRight.x, bottomRight.y);
        }
        function screenRectToNormalizedCrop(rect, mapping, boundary) {
          const bounded = intersectRects(rect, boundary);
          if (!bounded) return null;
          const p1 = mapping.screenToSource(bounded.left, bounded.top);
          const p2 = mapping.screenToSource(bounded.right, bounded.bottom);
          const left = Math.min(p1.x, p2.x);
          const top = Math.min(p1.y, p2.y);
          const right = Math.max(p1.x, p2.x);
          const bottom = Math.max(p1.y, p2.y);
          return {
            x: clamp(left / mapping.videoWidth, 0, 1),
            y: clamp(top / mapping.videoHeight, 0, 1),
            w: clamp((right - left) / mapping.videoWidth, 0, 1),
            h: clamp((bottom - top) / mapping.videoHeight, 0, 1)
          };
        }
        function positionSelectionToolbar(rect) {
          if (el.selectionToolbar.classList.contains("hidden")) return;
          const toolbarWidth = el.selectionToolbar.offsetWidth || 210;
          const toolbarHeight = el.selectionToolbar.offsetHeight || 40;
          let left = rect.left + rect.width / 2 - toolbarWidth / 2;
          left = clamp(left, 8, Math.max(8, window.innerWidth - toolbarWidth - 8));
          let top = rect.bottom + 9;
          if (top + toolbarHeight > window.innerHeight - 8) top = rect.top - toolbarHeight - 9;
          top = clamp(top, 8, Math.max(8, window.innerHeight - toolbarHeight - 8));
          Object.assign(el.selectionToolbar.style, {
            left: `${left}px`,
            top: `${top}px`
          });
        }
        function updatePageSelectionUi() {
          if (!state.pageSelection) {
            el.pageSelectionMarker.classList.add("hidden");
            el.selectionToolbar.classList.add("hidden");
            updateModeUi();
            return;
          }
          const video = getMainVideo();
          const mapping = getMediaMapping(video);
          if (!video || !mapping) {
            el.pageSelectionMarker.classList.add("hidden");
            el.selectionToolbar.classList.add("hidden");
            return;
          }
          const rawRect = selectionToScreenRect(state.pageSelection, mapping);
          const visible = intersectRects(rawRect, mapping.visibleRect);
          const shouldShowMarker = state.mode === "capture" || state.mode === "recording";
          if (!shouldShowMarker || !visible || visible.width < 2 || visible.height < 2 || state.pageSelectionSession) {
            el.pageSelectionMarker.classList.add("hidden");
            el.selectionToolbar.classList.add("hidden");
          } else {
            Object.assign(el.pageSelectionMarker.style, {
              left: `${visible.left}px`,
              top: `${visible.top}px`,
              width: `${visible.width}px`,
              height: `${visible.height}px`
            });
            el.pageSelectionMarker.classList.remove("hidden");
            updateModeUi();
            positionSelectionToolbar(visible);
          }
          updateModeUi();
        }
        function setPageSelectionBox(rect) {
          Object.assign(el.pageSelectBox.style, {
            display: "block",
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`
          });
        }
        function updatePageSelectionBoundary() {
          const session = state.pageSelectionSession;
          if (!session) return null;
          const mapping = getMediaMapping(session.video);
          if (!mapping) return null;
          session.mapping = mapping;
          Object.assign(el.pageSelectBoundary.style, {
            left: `${mapping.visibleRect.left}px`,
            top: `${mapping.visibleRect.top}px`,
            width: `${mapping.visibleRect.width}px`,
            height: `${mapping.visibleRect.height}px`
          });
          return mapping;
        }
        function beginPageSelection() {
          if (state.mode === "recording" || state.mode === "exporting") return;
          const video = getMainVideo();
          const mapping = getMediaMapping(video);
          if (!video || !mapping) {
            setStatus("未找到视频画面，请等待加载完成。", "error");
            return;
          }
          if (document.fullscreenElement && document.fullscreenElement.tagName === "VIDEO") {
            setStatus("请退出浏览器全屏后再框选。", "error");
            return;
          }
          state.pageSelectionSession = {
            video,
            mapping,
            drag: null,
            originalSelection: state.pageSelection ? { ...state.pageSelection } : null,
            panelWasOpen: !el.panel.classList.contains("hidden")
          };
          el.pageSelectBox.style.display = "none";
          el.panel.classList.add("hidden");
          el.launcher.classList.add("hidden");
          el.pageSelectionMarker.classList.add("hidden");
          el.selectionToolbar.classList.add("hidden");
          el.pageSelectOverlay.classList.remove("hidden");
          updatePageSelectionBoundary();
        }
        function finishPageSelection() {
          const session = state.pageSelectionSession;
          if (!session) return;
          state.pageSelectionSession = null;
          el.pageSelectOverlay.classList.add("hidden");
          el.pageSelectBox.style.display = "none";
          el.launcher.classList.remove("hidden");
          if (session.panelWasOpen) el.panel.classList.remove("hidden");
          updatePageSelectionUi();
        }
        function handlePageSelectPointerDown(event) {
          if (event.button !== 0 || event.target === el.pageSelectCancel) return;
          const session = state.pageSelectionSession;
          if (!session) return;
          const mapping = updatePageSelectionBoundary();
          if (!mapping || !pointInRect(event.clientX, event.clientY, mapping.visibleRect)) return;
          event.preventDefault();
          const startX = clamp(event.clientX, mapping.visibleRect.left, mapping.visibleRect.right);
          const startY = clamp(event.clientY, mapping.visibleRect.top, mapping.visibleRect.bottom);
          session.drag = { startX, startY, currentX: startX, currentY: startY };
          el.pageSelectOverlay.setPointerCapture?.(event.pointerId);
          setPageSelectionBox(normalizeScreenRect(startX, startY, startX, startY));
        }
        const pageSelectMoveScheduler = createFrameScheduler(applyPageSelectPointerMove);
        function applyPageSelectPointerMove(event) {
          const session = state.pageSelectionSession;
          if (!session?.drag) return;
          const mapping = session.mapping || updatePageSelectionBoundary();
          if (!mapping) return;
          session.drag.currentX = clamp(event.clientX, mapping.visibleRect.left, mapping.visibleRect.right);
          session.drag.currentY = clamp(event.clientY, mapping.visibleRect.top, mapping.visibleRect.bottom);
          setPageSelectionBox(normalizeScreenRect(
            session.drag.startX,
            session.drag.startY,
            session.drag.currentX,
            session.drag.currentY
          ));
        }
        function handlePageSelectPointerMove(event) {
          const session = state.pageSelectionSession;
          if (!session?.drag) return;
          pageSelectMoveScheduler.schedule(event);
        }
        function handlePageSelectPointerUp(event) {
          const session = state.pageSelectionSession;
          if (!session?.drag) return;
          pageSelectMoveScheduler.cancel();
          applyPageSelectPointerMove(event);
          const mapping = session.mapping || updatePageSelectionBoundary();
          const rect = normalizeScreenRect(
            session.drag.startX,
            session.drag.startY,
            session.drag.currentX,
            session.drag.currentY
          );
          session.drag = null;
          if (!mapping || rect.width < MIN_SELECT_PX || rect.height < MIN_SELECT_PX) {
            el.pageSelectBox.style.display = "none";
            return;
          }
          state.pageSelection = screenRectToNormalizedCrop(rect, mapping, mapping.visibleRect);
          if (!state.pageSelection) return;
          finishPageSelection();
          setStatus("");
        }
        function resizeScreenRect(startRect, handle, dx, dy, boundary, minSize = MIN_SELECT_PX) {
          let left = startRect.left;
          let right = startRect.right;
          let top = startRect.top;
          let bottom = startRect.bottom;
          if (handle.includes("w")) left = clamp(startRect.left + dx, boundary.left, right - minSize);
          if (handle.includes("e")) right = clamp(startRect.right + dx, left + minSize, boundary.right);
          if (handle.includes("n")) top = clamp(startRect.top + dy, boundary.top, bottom - minSize);
          if (handle.includes("s")) bottom = clamp(startRect.bottom + dy, top + minSize, boundary.bottom);
          return { left, top, right, bottom, width: right - left, height: bottom - top };
        }
        function moveScreenRect(startRect, dx, dy, boundary) {
          const width = startRect.width;
          const height = startRect.height;
          const left = clamp(startRect.left + dx, boundary.left, boundary.right - width);
          const top = clamp(startRect.top + dy, boundary.top, boundary.bottom - height);
          return { left, top, right: left + width, bottom: top + height, width, height };
        }
        function handlePageMarkerPointerDown(event) {
          if (event.button !== 0 || state.mode !== "capture" || !state.pageSelection) return;
          const mapping = getMediaMapping(getMainVideo());
          if (!mapping) return;
          const startRect = selectionToScreenRect(state.pageSelection, mapping);
          const handle = event.target?.dataset?.resize || "";
          state.pageAdjustSession = {
            pointerId: event.pointerId,
            mapping,
            startRect,
            startX: event.clientX,
            startY: event.clientY,
            type: handle ? "resize" : "move",
            handle
          };
          stopTrimPreview();
          event.preventDefault();
          event.stopPropagation();
          el.pageSelectionMarker.setPointerCapture?.(event.pointerId);
        }
        const pageMarkerMoveScheduler = createFrameScheduler(applyPageMarkerPointerMove);
        function applyPageMarkerPointerMove(event) {
          const session = state.pageAdjustSession;
          if (!session) return;
          const dx = event.clientX - session.startX;
          const dy = event.clientY - session.startY;
          const rect = session.type === "move" ? moveScreenRect(session.startRect, dx, dy, session.mapping.visibleRect) : resizeScreenRect(session.startRect, session.handle, dx, dy, session.mapping.visibleRect);
          const selection = screenRectToNormalizedCrop(rect, session.mapping, session.mapping.visibleRect);
          if (!selection) return;
          state.pageSelection = selection;
          updatePageSelectionUi();
        }
        function handlePageMarkerPointerMove(event) {
          const session = state.pageAdjustSession;
          if (!session || session.pointerId !== event.pointerId) return;
          event.preventDefault();
          pageMarkerMoveScheduler.schedule(event);
        }
        function finishPageMarkerAdjustment(event) {
          const session = state.pageAdjustSession;
          if (!session || event && session.pointerId !== event.pointerId) return;
          pageMarkerMoveScheduler.flush();
          state.pageAdjustSession = null;
          try {
            el.pageSelectionMarker.releasePointerCapture?.(session.pointerId);
          } catch (error) {
            debugLog("finishPageMarkerAdjustment", error);
          }
          updatePageSelectionUi();
        }
        function updateRecordingUi(recording) {
          const timeText = formatRecordTime((performance.now() - recording.startedAt) / 1e3);
          el.selectionTimer.textContent = timeText;
          const mapping = getMediaMapping(recording.video);
          if (mapping) positionSelectionToolbar(selectionToScreenRect(recording.selection, mapping));
        }
        function beginRecordingSession(recording, { maxTimer = false } = {}) {
          state.recording = recording;
          state.mode = "recording";
          state.busy = false;
          el.panel.classList.add("hidden");
          updateModeUi();
          setStatus("");
          ensureSession().event("record_start", { remote: Boolean(recording.remote) });
          recording.timerId = setInterval(() => updateRecordingUi(recording), 200);
          if (maxTimer) {
            recording.maxTimerId = setTimeout(() => stopRecording("limit"), MAX_RECORD_SECONDS * 1e3);
          }
        }
        function abortRecordingSession(error) {
          reportFailure("recording", error);
          const recording = state.recording;
          if (recording) {
            recording.destroy?.();
            if (recording.timerId) clearInterval(recording.timerId);
            if (recording.maxTimerId) clearTimeout(recording.maxTimerId);
          }
          state.recording = null;
          state.busy = false;
          state.mode = "capture";
          updateModeUi();
          setStatus(friendlyError(error), "error");
        }
        async function startRemoteRecording(video) {
          const recordingId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
          const recordingSelection = { ...state.pageSelection };
          const sourceWidth = Math.max(2, Number(video.videoWidth) || 2);
          const sourceHeight = Math.max(2, Number(video.videoHeight) || 2);
          const { width: captureWidth, height: captureHeight } = calculateCaptureDimensions({
            videoWidth: sourceWidth,
            videoHeight: sourceHeight
          }, recordingSelection, RECORD_MAX_WIDTH);
          const recording = {
            id: recordingId,
            remote: true,
            video,
            chunks: [],
            mimeType: "video/webm",
            selection: recordingSelection,
            captureWidth,
            captureHeight,
            snapshot: { sourceStart: 0, playbackRate: 1, paused: false },
            liveWallClockStartMs: Date.now(),
            liveIdentity: getLiveIdentity(document),
            startedAt: performance.now(),
            timerId: 0,
            maxTimerId: 0,
            stopping: false,
            stopReason: "",
            error: null
          };
          state.recording = recording;
          state.busy = true;
          setStatus("正在连接活动直播播放器……");
          try {
            const result = await liveMediaCollector.startRecording(video, {
              recordingId,
              selection: recordingSelection,
              maxWidth: RECORD_MAX_WIDTH,
              fps: RECORD_FPS,
              maxSeconds: MAX_RECORD_SECONDS
            });
            if (!result) throw new Error("活动直播播放器未响应。");
            if (state.recording !== recording) return;
            recording.snapshot.sourceStart = Number(result.sourceStart) || 0;
            recording.captureWidth = Number(result.captureWidth) || recording.captureWidth;
            recording.captureHeight = Number(result.captureHeight) || recording.captureHeight;
            recording.liveWallClockStartMs = Number(result.liveWallClockStartMs) || recording.liveWallClockStartMs;
            recording.liveIdentity = result.liveIdentity || recording.liveIdentity;
            beginRecordingSession(recording, { maxTimer: true });
          } catch (error) {
            void liveMediaCollector.stopRecording(video, { reason: "error" }).catch(() => {
            });
            abortRecordingSession(error);
          }
        }
        async function startRecording() {
          if (state.mode === "recording") {
            stopRecording("manual");
            return;
          }
          if (state.mode !== "capture" || state.busy) return;
          if (!state.pageSelection) {
            setStatus("请先框选录制区域。", "error");
            return;
          }
          const video = getMainVideo();
          if (!video || !video.videoWidth || !video.videoHeight) {
            setStatus("未找到可录制的视频。", "error");
            return;
          }
          if (video.__liveFrameVideo) {
            void startRemoteRecording(video);
            return;
          }
          const recordingSelection = { ...state.pageSelection };
          try {
            const recording = createCanvasRecording(video, recordingSelection, {
              maxWidth: RECORD_MAX_WIDTH,
              fps: RECORD_FPS,
              maxSeconds: MAX_RECORD_SECONDS,
              onComplete: finalizeRecording,
              onStopping: updateModeUi
            });
            recording.liveWallClockStartMs = IS_LIVE_PAGE ? Date.now() : null;
            recording.liveIdentity = IS_LIVE_PAGE ? getLiveIdentity(document) : null;
            beginRecordingSession(recording);
            await recording.start();
          } catch (error) {
            abortRecordingSession(error);
          }
        }
        function stopRecording(reason = "manual") {
          const recording = state.recording;
          if (!recording || recording.stopping) return;
          if (recording.remote) {
            recording.stopping = true;
            recording.stopReason = reason;
            void liveMediaCollector.stopRecording(recording.video, { reason }).catch((error) => {
              recording.error = error;
              void finalizeRecording(recording);
            });
            updateModeUi();
            return;
          }
          recording.stop(reason);
          updateModeUi();
        }
        function waitForEvent(target, eventName, timeoutMs = 8e3) {
          return new Promise((resolve, reject) => {
            let settled = false;
            let timer = 0;
            const settle = (fn, value) => {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              target.removeEventListener(eventName, onEvent);
              target.removeEventListener("error", onError);
              fn(value);
            };
            const onEvent = (event) => settle(resolve, event);
            const onError = () => settle(reject, new Error("片段加载失败。"));
            timer = setTimeout(() => settle(reject, new Error("片段加载超时。")), timeoutMs);
            target.addEventListener(eventName, onEvent, { once: true });
            target.addEventListener("error", onError, { once: true });
          });
        }
        async function resolveRecordedDuration(video, measuredDuration) {
          if (Number.isFinite(video.duration) && video.duration > 0) return video.duration;
          try {
            const changed = waitForEvent(video, "durationchange", 2500).catch(() => null);
            video.currentTime = 1e101;
            await changed;
            if (Number.isFinite(video.duration) && video.duration > 0) {
              video.currentTime = 0;
              return video.duration;
            }
          } catch (error) {
            debugLog("resolveRecordedDuration", error);
          }
          try {
            video.currentTime = 0;
          } catch (error) {
            debugLog("resolveRecordedDuration", error);
          }
          return measuredDuration;
        }
        async function finishLoadingClip(metadata) {
          await Promise.all([
            seekVideo(el.clipVideo, 0, state.clip.duration),
            seekVideo(el.scrubVideo, 0, state.clip.duration)
          ]);
          state.clip.width = el.clipVideo.videoWidth || metadata.captureWidth;
          state.clip.height = el.clipVideo.videoHeight || metadata.captureHeight;
          state.editorCrop = { x: 0, y: 0, w: 1, h: 1 };
          state.aspectSquare = readAspectSquarePreference();
          if (state.aspectSquare) makeCurrentCropSquare();
          state.trimStart = clamp(Number(metadata.initialTrimStart) || 0, 0, Math.max(0, state.clip.duration - 0.05));
          state.trimEnd = clamp(
            Number.isFinite(metadata.initialTrimEnd) ? metadata.initialTrimEnd : state.clip.duration,
            Math.min(state.clip.duration, state.trimStart + 0.05),
            state.clip.duration
          );
          setupEditorForClip();
        }
        async function loadRecordedClip(blob, metadata) {
          disposeClip();
          const url = URL.createObjectURL(blob);
          state.clip = { ...metadata, kind: "blob", blob, url, duration: metadata.measuredDuration };
          await Promise.all([
            attachClipToVideo(state.clip, el.clipVideo),
            attachClipToVideo(state.clip, el.scrubVideo)
          ]);
          const duration = await resolveRecordedDuration(el.clipVideo, metadata.measuredDuration);
          state.clip.duration = Math.max(0.1, Math.min(
            Number.isFinite(duration) && duration > 0 ? duration : metadata.measuredDuration,
            metadata.measuredDuration + 0.5
          ));
          await finishLoadingClip(metadata);
        }
        async function loadLiveRewindClip(snapshot, metadata) {
          disposeClip();
          state.clip = {
            ...metadata,
            kind: "media-source",
            mimeType: snapshot.mimeType,
            parts: snapshot.parts.map((part) => new Uint8Array(part)),
            attachments: /* @__PURE__ */ new Map(),
            duration: snapshot.duration
          };
          await Promise.all([
            attachClipToVideo(state.clip, el.clipVideo),
            attachClipToVideo(state.clip, el.scrubVideo)
          ]);
          await finishLoadingClip(metadata);
        }
        async function finalizeRecording(recording) {
          if (state.recording !== recording) return;
          cleanupRecordingResources(recording);
          try {
            recording.video.playbackRate = recording.snapshot.playbackRate;
          } catch (error) {
            debugLog("finalizeRecording", error);
          }
          try {
            recording.video.pause();
          } catch (error) {
            debugLog("finalizeRecording", error);
          }
          const measuredDuration = Number.isFinite(recording.measuredDuration) ? Math.max(0, recording.measuredDuration) : Math.max(0, (performance.now() - recording.startedAt) / 1e3);
          const sourceEnd = Number(recording.sourceEnd) || Number(recording.video.currentTime) || recording.snapshot.sourceStart + measuredDuration;
          state.recording = null;
          el.selectionTimer.textContent = "00:00.0";
          if (recording.error) {
            reportFailure("recording", recording.error);
            state.mode = "capture";
            updateModeUi();
            setStatus(friendlyError(recording.error), "error");
            return;
          }
          if (measuredDuration < 0.2 || recording.chunks.length === 0) {
            ensureSession().event("record_too_short", { durationSec: Math.round(measuredDuration * 10) / 10 }, { warn: true });
            state.mode = "capture";
            updateModeUi();
            setStatus("片段太短，至少需要 0.2 秒。", "error");
            return;
          }
          const expectedPageKey = state.pageKey || currentPageKey();
          const expectedGeneration = state.routeGeneration;
          try {
            const blob = new Blob(recording.chunks, { type: recording.mimeType || "video/webm" });
            if (blob.size < 1024) throw new Error("录制失败，请重试。");
            await loadRecordedClip(blob, {
              measuredDuration,
              sourceStart: recording.snapshot.sourceStart,
              sourceEnd,
              captureWidth: recording.captureWidth,
              captureHeight: recording.captureHeight,
              stopReason: recording.stopReason,
              liveWallClockStartMs: recording.liveWallClockStartMs,
              liveIdentity: recording.liveIdentity
            });
            if (currentPageKey() !== expectedPageKey || state.routeGeneration !== expectedGeneration) {
              disposeClip();
              state.mode = "capture";
              handlePageRouteChange();
              return;
            }
            state.mode = "edit";
            el.panel.classList.remove("hidden");
            el.panel.scrollTop = 0;
            if (el.editorSettingsScroll) el.editorSettingsScroll.scrollTop = 0;
            fitEditorLayout();
            updateModeUi();
            updateEstimatedFileSize();
            setStatus("");
            const session = ensureSession();
            session.update(diagnosticDetails());
            session.event("record_loaded", {
              stopReason: recording.stopReason || "manual",
              durationSec: Math.round(measuredDuration * 10) / 10
            });
            requestAnimationFrame(() => {
              void ensureTrimPreviewPlaying();
            });
            if (recording.stopReason === "limit") {
              showToast(`已达到 ${MAX_RECORD_SECONDS} 秒上限。`, "success");
            }
          } catch (error) {
            reportFailure("clip_load", error);
            disposeClip();
            state.mode = "capture";
            updateModeUi();
            setStatus(friendlyError(error), "error");
          }
        }
        function setupEditorForClip() {
          try {
            el.clipVideo.currentTime = 0;
          } catch (error) {
            debugLog("setupEditorForClip", error);
          }
          state.textLayers = [];
          state.activeTextId = null;
          state.timelineViewStart = 0;
          state.timelineViewEnd = state.clip.duration;
          state.previewSettingsKey = loopPreviewSettingsKey();
          renderTextLayerTabs();
          renderTextLayers();
          updateAspectSquareButton();
          updateTrimUi();
          fitEditorLayout();
          updateResolutionOptions();
          updateEstimatedFileSize();
          void buildTimelineThumbnails(state.clip, null, { captureAnalysis: true });
        }
        function getEditorMapping() {
          return getMediaMapping(el.clipVideo);
        }
        function updateEditorCropBox({ force = false, render = true } = {}) {
          if (!state.clip || el.editStage.classList.contains("hidden")) return;
          if (state.editorViewportAnimation && !force) return;
          const layout = readEditorVideoLayout();
          if (!layout) return;
          applyEditorCropGeometry(layout);
          if (render) renderExportPreviewFrame();
        }
        function updateAspectSquareButton() {
          el.aspectSquareBtn.setAttribute("aria-pressed", String(state.aspectSquare));
          el.aspectFreeBtn.setAttribute("aria-pressed", String(!state.aspectSquare));
        }
        function makeCurrentCropSquare() {
          if (!state.clip) return;
          const vw = Math.max(1, state.clip.width || el.clipVideo.videoWidth || 1);
          const vh = Math.max(1, state.clip.height || el.clipVideo.videoHeight || 1);
          const crop = state.editorCrop;
          const pixelW = crop.w * vw;
          const pixelH = crop.h * vh;
          const side = Math.max(1, Math.min(pixelW, pixelH));
          const centerX = (crop.x + crop.w / 2) * vw;
          const centerY = (crop.y + crop.h / 2) * vh;
          const maxX = Math.max(0, vw - side);
          const maxY = Math.max(0, vh - side);
          const x = clamp(centerX - side / 2, 0, maxX);
          const y = clamp(centerY - side / 2, 0, maxY);
          state.editorCrop = { x: x / vw, y: y / vh, w: side / vw, h: side / vh };
        }
        function setAspectSquare(value) {
          if (state.mode !== "edit" || !state.clip || state.aspectSquare === value) return;
          state.aspectSquare = value;
          saveAspectSquarePreference(state.aspectSquare);
          if (state.aspectSquare) makeCurrentCropSquare();
          updateAspectSquareButton();
          animateCropIntoPreview();
        }
        async function captureEditorScreenshot() {
          if (state.mode !== "edit" || !state.clip || state.editorScreenshotBusy) return;
          state.editorScreenshotBusy = true;
          try {
            const scrubbing = el.scrubVideo.classList.contains("active");
            const loopSource = scrubbing ? null : currentLoopPreviewSource();
            const identity = state.clip.liveIdentity || getVideoScreenshotIdentity();
            const fileName = formatScreenshotFileName(/* @__PURE__ */ new Date(), identity);
            const blob = loopSource ? await captureImageSourcePng(loopSource, document, loopPreviewDrawSettings({ crop: state.editorCrop }).crop) : await captureVideoPng(scrubbing ? el.scrubVideo : el.clipVideo, document, state.editorCrop);
            downloadBlob(blob, fileName);
            showToast("截图已保存");
          } catch (error) {
            debugLog("captureEditorScreenshot", error);
            showToast(error.name === "SecurityError" ? "浏览器不允许截图" : error.message, "error");
          } finally {
            state.editorScreenshotBusy = false;
          }
        }
        function resizeSquareScreenRect(startRect, handle, dx, dy, boundary, minSize = MIN_SELECT_PX) {
          const centerX = (startRect.left + startRect.right) / 2;
          const centerY = (startRect.top + startRect.bottom) / 2;
          if (handle.length === 2) {
            const west = handle.includes("w");
            const north = handle.includes("n");
            const anchorX = west ? startRect.right : startRect.left;
            const anchorY = north ? startRect.bottom : startRect.top;
            const dragStartX = west ? startRect.left : startRect.right;
            const dragStartY = north ? startRect.top : startRect.bottom;
            const dragX = dragStartX + dx;
            const dragY = dragStartY + dy;
            const rawSide = Math.max(Math.abs(dragX - anchorX), Math.abs(dragY - anchorY));
            const maxHorizontal = west ? anchorX - boundary.left : boundary.right - anchorX;
            const maxVertical = north ? anchorY - boundary.top : boundary.bottom - anchorY;
            const maxSide = Math.max(1, Math.min(maxHorizontal, maxVertical));
            const side = clamp(rawSide, Math.min(minSize, maxSide), maxSide);
            const left = west ? anchorX - side : anchorX;
            const top = north ? anchorY - side : anchorY;
            return { left, top, right: left + side, bottom: top + side, width: side, height: side };
          }
          if (handle === "e" || handle === "w") {
            const west = handle === "w";
            const anchorX = west ? startRect.right : startRect.left;
            const rawSide = west ? startRect.width - dx : startRect.width + dx;
            const maxHorizontal = west ? anchorX - boundary.left : boundary.right - anchorX;
            const maxVertical = 2 * Math.min(centerY - boundary.top, boundary.bottom - centerY);
            const maxSide = Math.max(1, Math.min(maxHorizontal, maxVertical));
            const side = clamp(rawSide, Math.min(minSize, maxSide), maxSide);
            const left = west ? anchorX - side : anchorX;
            const top = centerY - side / 2;
            return { left, top, right: left + side, bottom: top + side, width: side, height: side };
          }
          if (handle === "n" || handle === "s") {
            const north = handle === "n";
            const anchorY = north ? startRect.bottom : startRect.top;
            const rawSide = north ? startRect.height - dy : startRect.height + dy;
            const maxVertical = north ? anchorY - boundary.top : boundary.bottom - anchorY;
            const maxHorizontal = 2 * Math.min(centerX - boundary.left, boundary.right - centerX);
            const maxSide = Math.max(1, Math.min(maxHorizontal, maxVertical));
            const side = clamp(rawSide, Math.min(minSize, maxSide), maxSide);
            const left = centerX - side / 2;
            const top = north ? anchorY - side : anchorY;
            return { left, top, right: left + side, bottom: top + side, width: side, height: side };
          }
          return startRect;
        }
        function handleEditorCropPointerDown(event) {
          if (event.button !== 0 || state.mode !== "edit" || !state.clip) return;
          settleEditorViewportAnimation();
          const mapping = getEditorMapping();
          if (!mapping) return;
          const viewport = getEditorViewportRect();
          const startRect = selectionToScreenRect(state.editorCrop, mapping);
          const handle = event.target?.dataset?.resize || "";
          state.editorCropSession = {
            pointerId: event.pointerId,
            mapping,
            startRect,
            startX: event.clientX,
            startY: event.clientY,
            type: handle ? "resize" : "move",
            handle,
            viewport: { width: viewport.width, height: viewport.height },
            fittedLayout: calculateFittedEditorViewport(viewport)
          };
          suspendEditorBackgroundWork();
          prepareEditorViewportAnimation();
          event.preventDefault();
          event.stopPropagation();
          el.editorCropBox.setPointerCapture?.(event.pointerId);
        }
        const editorCropMoveScheduler = createFrameScheduler(applyEditorCropPointerMove);
        function applyEditorCropPointerMove(event) {
          const session = state.editorCropSession;
          if (!session) return;
          const dx = event.clientX - session.startX;
          const dy = event.clientY - session.startY;
          const rect = session.type === "move" ? moveScreenRect(session.startRect, dx, dy, session.mapping.visibleRect) : state.aspectSquare ? resizeSquareScreenRect(session.startRect, session.handle, dx, dy, session.mapping.renderedRect) : resizeScreenRect(session.startRect, session.handle, dx, dy, session.mapping.renderedRect);
          const crop = screenRectToNormalizedCrop(rect, session.mapping, session.mapping.renderedRect);
          if (!crop) return;
          state.editorCrop = crop;
          session.fittedLayout = calculateFittedEditorViewport(session.viewport, crop);
          updateEditorCropBox({ render: false });
        }
        function handleEditorCropPointerMove(event) {
          const session = state.editorCropSession;
          if (!session || session.pointerId !== event.pointerId) return;
          event.preventDefault();
          editorCropMoveScheduler.schedule(event);
        }
        function finishEditorCropAdjustment(event) {
          const session = state.editorCropSession;
          if (!session || event && session.pointerId !== event.pointerId) return;
          editorCropMoveScheduler.flush();
          state.editorCropSession = null;
          try {
            el.editorCropBox.releasePointerCapture?.(session.pointerId);
          } catch (error) {
            debugLog("finishEditorCropAdjustment", error);
          }
          animateCropIntoPreview(session.fittedLayout);
        }
        function updateTimelinePlayhead() {
          if (!state.clip) return;
          const duration = Math.max(1e-3, state.clip.duration);
          const preview = state.loopPreview;
          const sourceTime = preview?.frame ? preview.times[preview.frame.sourceIndex] : el.clipVideo.currentTime;
          const current = clamp(Number(sourceTime) || 0, 0, duration);
          updatePreviewPlaybackInfo();
          const view = calculateTimelineViewport(state.timelineViewStart, state.timelineViewEnd, duration);
          const position = calculateTimelinePosition(current, view.start, view.end);
          const pct = clamp(position, 0, 1) * 100;
          el.timelinePlayhead.style.visibility = position >= 0 && position <= 1 ? "visible" : "hidden";
          el.timelinePlayhead.style.left = `${pct}%`;
        }
        function updateTrimUi(seekTarget = null) {
          if (!state.clip) return;
          const duration = state.clip.duration;
          const minGap = Math.min(0.1, duration / 2);
          state.trimStart = clamp(Number(state.trimStart) || 0, 0, Math.max(0, duration - minGap));
          state.trimEnd = clamp(Number(state.trimEnd) || duration, state.trimStart + minGap, duration);
          el.trimStartValue.textContent = formatTime(state.trimStart);
          el.trimEndValue.textContent = formatTime(state.trimEnd);
          el.trimSummary.textContent = `${(state.trimEnd - state.trimStart).toFixed(2)} 秒`;
          if (seekTarget !== null && Number.isFinite(seekTarget)) {
            try {
              el.clipVideo.currentTime = clamp(seekTarget, 0, duration);
            } catch (error) {
              debugLog("updateTrimUi", error);
            }
          }
          renderTimelineViewport();
        }
        function positionTimelineFilmstrip() {
          const range = state.timelineThumbnailRange;
          if (!range) return;
          const span = state.timelineViewEnd - state.timelineViewStart;
          el.timelineFilmstrip.style.left = `${100 * (range.start - state.timelineViewStart) / span}%`;
          el.timelineFilmstrip.style.width = `${100 * (range.end - range.start) / span}%`;
        }
        function renderTimelineViewport() {
          const view = calculateTimelineViewport(state.timelineViewStart, state.timelineViewEnd, state.clip.duration);
          const startPct = clamp(calculateTimelinePosition(state.trimStart, view.start, view.end), 0, 1) * 100;
          const endPct = clamp(calculateTimelinePosition(state.trimEnd, view.start, view.end), 0, 1) * 100;
          el.timelineStartHandle.style.left = `${startPct}%`;
          el.timelineEndHandle.style.left = `${endPct}%`;
          el.timelineSelected.style.left = `${startPct}%`;
          el.timelineSelected.style.width = `${Math.max(0, endPct - startPct)}%`;
          positionTimelineFilmstrip();
          updateTimelinePlayhead();
        }
        function timelineTimeFromClientX(clientX) {
          if (!state.clip) return 0;
          const rect = el.timelineTrack.getBoundingClientRect();
          const dragView = state.timelineDrag?.view;
          const pointerOffsetX = Number(state.timelineDrag?.pointerOffsetX) || 0;
          const view = dragView || calculateTimelineViewport(
            state.timelineViewStart,
            state.timelineViewEnd,
            state.clip.duration
          );
          return calculateTimelineTime(clientX - pointerOffsetX - rect.left, rect.width, view.start, view.end);
        }
        function refitTimelineToSelection() {
          if (!state.clip) return;
          const next = calculateTimelineSelectionViewport(state.trimStart, state.trimEnd, state.clip.duration);
          const from = { start: state.timelineViewStart, end: state.timelineViewEnd };
          stopTimelineRefit();
          scheduleTimelineThumbnailRefresh(state.clip, next);
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
          const changed = Math.abs(next.start - from.start) > 5e-4 || Math.abs(next.end - from.end) > 5e-4;
          const began = performance.now();
          function step(now) {
            const progress = !changed || reduced.matches || el.panel.classList.contains("hidden") ? 1 : Math.min(1, (now - began) / TIMELINE_VIEWPORT_MOTION_MS);
            const view = interpolateTimelineViewport(from, next, progress);
            state.timelineViewStart = view.start;
            state.timelineViewEnd = view.end;
            renderTimelineViewport();
            state.timelineViewportRaf = progress < 1 ? requestAnimationFrame(step) : 0;
          }
          step(began);
        }
        function stopTimelineRefit() {
          if (state.timelineViewportRaf) cancelAnimationFrame(state.timelineViewportRaf);
          state.timelineViewportRaf = 0;
        }
        function showTimelineHandlePreview(time) {
          if (!state.clip || !el.scrubVideo) return;
          const target = clamp(Number(time) || 0, 0, Math.max(0, state.clip.duration - 1e-3));
          try {
            el.scrubVideo.pause();
          } catch (error) {
            debugLog("showTimelineHandlePreview", error);
          }
          el.scrubVideo.classList.add("active");
          queueTimelinePreview(target);
        }
        function cancelTimelinePreview() {
          if (state.timelinePreviewRaf) cancelAnimationFrame(state.timelinePreviewRaf);
          state.timelinePreviewRaf = 0;
          state.timelinePreviewTarget = null;
          state.timelineSeekGate.cancel();
        }
        function queueTimelinePreview(time) {
          if (!state.clip) return;
          state.timelinePreviewTarget = clamp(Number(time) || 0, 0, Math.max(0, state.clip.duration - 1e-3));
          if (state.timelinePreviewRaf) return;
          state.timelinePreviewRaf = requestAnimationFrame(() => {
            state.timelinePreviewRaf = 0;
            if (!state.timelineDrag || state.timelinePreviewTarget === null) return;
            const target = state.timelinePreviewTarget;
            el.scrubVideo.classList.add("active");
            const request = state.timelineSeekGate.start();
            seekVideo(el.scrubVideo, target, state.clip.duration, request.signal).then(() => {
              if (!request.isCurrent() || !state.timelineDrag) return;
              renderExportPreviewFrame();
            }).catch(() => {
            });
          });
        }
        function hideTimelineHandlePreview() {
          if (!el.scrubVideo) return;
          cancelTimelinePreview();
          el.scrubVideo.classList.remove("active");
          renderExportPreviewFrame();
        }
        function settleTimelinePreview(type, target, resumePlayback = false) {
          if (!state.clip || !Number.isFinite(target)) return;
          const token = ++state.timelineSettleToken;
          if (normalizeLoopMode(el.loopModeSelect.value) !== "none") {
            el.scrubVideo.classList.remove("active");
            void startLoopPreview(resumePlayback);
            return;
          }
          const video = el.scrubVideo;
          const playbackTarget = calculateTimelinePlaybackTarget(type, target, state.trimStart);
          if (!video || !Number.isFinite(playbackTarget)) return;
          video.pause();
          el.scrubVideo.classList.add("active");
          const request = state.timelineSeekGate.start();
          const settle = async () => {
            await seekVideo(video, target, state.clip.duration, request.signal);
            if (!request.isCurrent() || token !== state.timelineSettleToken || state.timelineDrag) return;
            el.scrubVideo.classList.remove("active");
            if (resumePlayback) {
              await previewTrimmedClip({ startAt: playbackTarget });
            } else {
              await seekVideo(el.clipVideo, target, state.clip.duration, request.signal);
            }
            if (!request.isCurrent() || token !== state.timelineSettleToken || state.timelineDrag) return;
            renderExportPreviewFrame();
          };
          settle().catch(() => {
          });
        }
        function applyTimelineDrag(event) {
          const drag = state.timelineDrag;
          if (!drag || !state.clip) return;
          const rect = el.timelineTrack.getBoundingClientRect();
          const minGap = Math.min(0.1, state.clip.duration / 2);
          if (drag.type === "start") {
            const target = calculateTimelineDragTime(
              drag.anchorTime,
              event.clientX - drag.pointerOffsetX - drag.pointerStartX,
              rect.width,
              drag.view.start,
              drag.view.end,
              state.clip.duration
            );
            state.trimStart = Math.min(target, state.trimEnd - minGap);
            const nextView = calculateTimelineDraggedViewport(
              "start",
              state.trimStart,
              state.timelineViewStart,
              state.timelineViewEnd,
              state.clip.duration
            );
            state.timelineViewStart = nextView.start;
            state.timelineViewEnd = nextView.end;
            updateTrimUi();
            queueTimelinePreview(state.trimStart);
          } else if (drag.type === "end") {
            const target = calculateTimelineDragTime(
              drag.anchorTime,
              event.clientX - drag.pointerOffsetX - drag.pointerStartX,
              rect.width,
              drag.view.start,
              drag.view.end,
              state.clip.duration
            );
            state.trimEnd = Math.max(target, state.trimStart + minGap);
            const nextView = calculateTimelineDraggedViewport(
              "end",
              state.trimEnd,
              state.timelineViewStart,
              state.timelineViewEnd,
              state.clip.duration
            );
            state.timelineViewStart = nextView.start;
            state.timelineViewEnd = nextView.end;
            updateTrimUi();
            queueTimelinePreview(state.trimEnd);
          } else {
            const target = timelineTimeFromClientX(event.clientX);
            queueTimelinePreview(target);
            const view = drag.view;
            el.timelinePlayhead.style.visibility = "visible";
            el.timelinePlayhead.style.left = `${clamp(calculateTimelinePosition(target, view.start, view.end), 0, 1) * 100}%`;
          }
        }
        function handleTimelinePointerDown(event) {
          if (event.button !== 0 || state.mode !== "edit" || !state.clip) return;
          const interruptedRefit = Boolean(state.timelineViewportRaf);
          stopTimelineRefit();
          state.timelineResumePlayback = isTrimPreviewPlaying();
          stopTrimPreview();
          cancelTimelinePreview();
          try {
            el.scrubVideo.pause();
          } catch (error) {
            debugLog("handleTimelinePointerDown", error);
          }
          state.timelineSettleToken += 1;
          const handleType = event.target?.dataset?.timelineHandle;
          if (handleType === "start" || handleType === "end") cancelTimelineThumbnailRefresh();
          const view = calculateTimelineViewport(state.timelineViewStart, state.timelineViewEnd, state.clip.duration);
          if (interruptedRefit && !handleType) scheduleTimelineThumbnailRefresh(state.clip, view);
          const handleRect = handleType === "start" || handleType === "end" ? event.target.getBoundingClientRect() : null;
          const pointerOffsetX = handleRect ? event.clientX - (handleRect.left + handleRect.width / 2) : 0;
          const type = handleType === "start" || handleType === "end" ? handleType : "playhead";
          state.timelineDrag = {
            pointerId: event.pointerId,
            type,
            pointerOffsetX,
            pointerStartX: event.clientX - pointerOffsetX,
            anchorTime: type === "start" ? state.trimStart : state.trimEnd,
            view
          };
          if (state.timelineDrag.type === "start") showTimelineHandlePreview(state.trimStart);
          if (state.timelineDrag.type === "end") showTimelineHandlePreview(state.trimEnd);
          event.preventDefault();
          el.timelineTrack.setPointerCapture?.(event.pointerId);
          applyTimelineDrag(event);
        }
        const timelineMoveScheduler = createFrameScheduler(applyTimelineDrag);
        function handleTimelinePointerMove(event) {
          if (!state.timelineDrag || state.timelineDrag.pointerId !== event.pointerId) return;
          event.preventDefault();
          timelineMoveScheduler.schedule(event);
        }
        function finishTimelineDrag(event) {
          const drag = state.timelineDrag;
          if (!drag || event && drag.pointerId !== event.pointerId) return;
          timelineMoveScheduler.flush();
          const target = state.timelinePreviewTarget;
          const shouldResumePlayback = state.timelineResumePlayback;
          state.timelineResumePlayback = false;
          state.timelineDrag = null;
          try {
            el.timelineTrack.releasePointerCapture?.(drag.pointerId);
          } catch (error) {
            debugLog("finishTimelineDrag", error);
          }
          if (Number.isFinite(target)) {
            cancelTimelinePreview();
            settleTimelinePreview(
              drag.type === "start" || drag.type === "end" ? "handle" : "playhead",
              target,
              shouldResumePlayback
            );
          } else {
            hideTimelineHandlePreview();
          }
          updateTrimUi();
          if (drag.type === "start" || drag.type === "end") {
            const boundary = drag.type === "start" ? state.trimStart : state.trimEnd;
            if (boundary !== drag.anchorTime) refitTimelineToSelection();
            else scheduleTimelineThumbnailRefresh(state.clip, drag.view);
          }
          updateEstimatedFileSize();
        }
        function loopPreviewSettingsKey() {
          return [state.trimStart, state.trimEnd, el.fpsSelect.value, el.speedSelect.value, el.loopModeSelect.value].join(":");
        }
        function loopPreviewTarget() {
          const crop = state.editorCrop;
          const region = crop ? { x: crop.x, y: crop.y, w: crop.w, h: crop.h } : null;
          const box = el.previewCanvas?.getBoundingClientRect?.();
          const ratio = Math.min(2, Math.max(1, Number(globalThis.devicePixelRatio) || 1));
          const edge = box ? Math.max(box.width, box.height) * ratio : 0;
          return { region, maxEdge: edge > 0 ? edge : void 0 };
        }
        function loopPlanFrameReady(cache, frame) {
          if (!frame) return false;
          const baseReady = cache.has(frame.sourceIndex) || Boolean(cache.failed?.(frame.sourceIndex));
          const blendReady = !frame.blend || cache.has(frame.blend.sourceIndex) || Boolean(cache.failed?.(frame.blend.sourceIndex));
          return baseReady && blendReady;
        }
        function loopFrameUses(frame, sourceIndex) {
          return Boolean(frame) && (frame.sourceIndex === sourceIndex || frame.blend?.sourceIndex === sourceIndex);
        }
        function requestLoopPreviewFrames(preview) {
          if (!preview?.cache || !preview.position || !preview.plan?.length) return;
          const wanted = [];
          for (let step = 0; step < Math.min(8, preview.plan.length); step += 1) {
            const frame = preview.plan[(preview.position.index + step) % preview.plan.length];
            wanted.push(frame.sourceIndex);
            if (frame.blend) wanted.push(frame.blend.sourceIndex);
          }
          preview.cache.request(wanted);
        }
        function isTrimPreviewPlaying() {
          return state.loopPreview ? state.loopPreview.playing : Boolean(state.trimPreviewCleanup);
        }
        function updatePreviewPlaybackInfo() {
          const pingpong = normalizeLoopMode(el.loopModeSelect.value) === "pingpong";
          el.previewPlaybackInfo.classList.toggle("hidden", !state.clip || !pingpong);
          const preview = state.loopPreview;
          if (preview) el.previewTrimBtn.dataset.state = preview.playing ? "playing" : "paused";
          if (!pingpong) return;
          let direction = "pending";
          let label = "待预览";
          let time = "";
          if (preview?.error) {
            direction = "error";
            label = "预览失败";
          } else if (preview && !preview.cache) {
            label = "准备中…";
          } else if (preview?.position) {
            direction = preview.position.reverse ? "reverse" : "forward";
            label = preview.position.reverse ? "← 倒放" : "正放 →";
            if (preview.position.waiting && preview.playing) label = "缓冲中…";
            time = `${(preview.position.elapsed / 1e3).toFixed(2)} / ${(preview.position.duration / 1e3).toFixed(2)} 秒`;
          }
          el.previewPlaybackInfo.dataset.direction = direction;
          el.previewDirection.textContent = label;
          el.previewCycleTime.textContent = time;
        }
        function updateLoopPreviewClock() {
          const preview = state.loopPreview;
          if (!preview?.clock) return;
          const running = preview.playing && !document.hidden && !state.editorBackgroundIntent && !state.editorCropSession && !state.editorViewportAnimation && !el.panel.classList.contains("hidden");
          const now = performance.now();
          preview.clock.setRunning(running, now);
          preview.position = preview.clock.sample(now);
          preview.frame = preview.position.frame;
          requestLoopPreviewFrames(preview);
          if (!running) {
            cancelAnimationFrame(preview.raf);
            preview.raf = 0;
          } else if (!preview.raf) {
            preview.raf = requestAnimationFrame(() => {
              preview.raf = 0;
              if (state.loopPreview !== preview) return;
              const previousIndex = preview.position.index;
              updateLoopPreviewClock();
              if (preview.position.index !== previousIndex) {
                renderExportPreviewFrame();
                updateTimelinePlayhead();
              } else updatePreviewPlaybackInfo();
            });
          }
        }
        async function startLoopPreview(playing) {
          stopTrimPreview();
          if (!state.clip || state.mode !== "edit") return;
          const timing = createExportTiming(state.trimStart, state.trimEnd, Number(el.fpsSelect.value), Number(el.speedSelect.value));
          const plan = createLoopFramePlan(timing.frameDelays, el.loopModeSelect.value);
          const target = loopPreviewTarget();
          const preview = {
            controller: new AbortController(),
            playing,
            raf: 0,
            times: timing.frameTimes,
            plan,
            region: target.region
          };
          state.loopPreview = preview;
          state.previewSettingsKey = loopPreviewSettingsKey();
          el.clipVideo.pause();
          updatePreviewPlaybackInfo();
          const attach = (cache) => {
            if (state.loopPreview !== preview || preview.cache) return;
            preview.cache = cache;
            preview.clock = createLoopPreviewClock(plan, { isReady: (index) => loopPlanFrameReady(cache, plan[index]) });
            updateLoopPreviewClock();
            renderExportPreviewFrame();
            updateTimelinePlayhead();
            setStatus("");
          };
          try {
            const cache = await prepareLoopPreviewFrames({
              clip: state.clip,
              frameTimes: timing.frameTimes,
              createSource: createExportFrameSource,
              signal: preview.controller.signal,
              region: target.region,
              maxEdge: target.maxEdge,
              onFrame: attach,
              onDecoded: (index) => {
                if (state.loopPreview === preview && loopFrameUses(preview.frame, index)) renderExportPreviewFrame();
              }
            });
            if (state.loopPreview !== preview) {
              cache.dispose();
              return;
            }
            attach(cache);
            updatePreviewPlaybackInfo();
          } catch (error) {
            if (state.loopPreview !== preview || preview.controller.signal.aborted) return;
            preview.controller.abort();
            cancelAnimationFrame(preview.raf);
            preview.raf = 0;
            preview.clock = null;
            if (preview.blendCanvas) preview.blendCanvas.width = preview.blendCanvas.height = 1;
            preview.cache?.dispose();
            preview.cache = null;
            preview.playing = false;
            preview.error = true;
            updatePreviewPlaybackInfo();
            setStatus(`循环预览失败：${friendlyError(error)}`, "error");
          }
        }
        function currentLoopPreviewSource() {
          const preview = state.loopPreview;
          if (!preview?.cache || !preview.frame) return null;
          const base = preview.cache.get(preview.frame.sourceIndex);
          if (!base) return null;
          const blend = preview.frame.blend;
          const overlay = blend ? preview.cache.get(blend.sourceIndex) : null;
          if (!overlay) return base;
          if (!preview.blendCanvas || preview.blendCanvas.width !== base.width || preview.blendCanvas.height !== base.height) {
            preview.blendCanvas = new OffscreenCanvas(base.width, base.height);
          }
          const ctx = preview.blendCanvas.getContext("2d");
          ctx.globalAlpha = 1;
          ctx.drawImage(base, 0, 0);
          ctx.globalAlpha = blend.alpha;
          ctx.drawImage(overlay, 0, 0, base.width, base.height);
          return preview.blendCanvas;
        }
        function stopTrimPreview({ keepPosition = true } = {}) {
          state.trimPreviewToken += 1;
          state.timelineSettleToken += 1;
          if (state.loopPreviewRegionTimer) {
            clearTimeout(state.loopPreviewRegionTimer);
            state.loopPreviewRegionTimer = 0;
          }
          cancelTimelinePreview();
          el.scrubVideo?.classList.remove("active");
          const preview = state.loopPreview;
          state.loopPreview = null;
          if (preview) {
            preview.controller.abort();
            cancelAnimationFrame(preview.raf);
            preview.cache?.dispose();
            if (preview.blendCanvas) preview.blendCanvas.width = preview.blendCanvas.height = 1;
          }
          if (typeof state.trimPreviewCleanup === "function") state.trimPreviewCleanup();
          state.trimPreviewCleanup = null;
          if (state.previewSnapshot) {
            try {
              el.clipVideo.playbackRate = state.previewSnapshot.playbackRate;
            } catch (error) {
              debugLog("stopTrimPreview", error);
            }
            state.previewSnapshot = null;
          }
          el.previewTrimBtn.dataset.state = "paused";
          if (!keepPosition && state.clip) {
            try {
              el.clipVideo.currentTime = state.trimStart;
            } catch (error) {
              debugLog("stopTrimPreview", error);
            }
            updateTimelinePlayhead();
          }
          updatePreviewPlaybackInfo();
          renderExportPreviewFrame();
        }
        async function ensureTrimPreviewPlaying() {
          if (state.mode !== "edit" || !state.clip || isTrimPreviewPlaying()) return;
          await previewTrimmedClip();
        }
        async function previewTrimmedClip({ startAt = null } = {}) {
          if (state.mode !== "edit" || !state.clip) return;
          if (normalizeLoopMode(el.loopModeSelect.value) !== "none") {
            const preview = state.loopPreview;
            if (!preview || preview.error) await startLoopPreview(true);
            else {
              preview.playing = !preview.playing;
              updateLoopPreviewClock();
              updatePreviewPlaybackInfo();
              renderExportPreviewFrame();
              updateTimelinePlayhead();
            }
            return;
          }
          if (state.trimPreviewCleanup) {
            stopTrimPreview();
            return;
          }
          const previewToken = ++state.trimPreviewToken;
          const controller = new AbortController();
          let stopped = false;
          let jumping = false;
          let stopFramePump = null;
          const stop = () => {
            if (stopped) return;
            stopped = true;
            controller.abort();
            stopFramePump?.();
            el.clipVideo.removeEventListener("timeupdate", check);
            if (previewToken === state.trimPreviewToken) {
              state.trimPreviewCleanup = null;
              el.previewTrimBtn.dataset.state = "paused";
            }
          };
          const check = async () => {
            if (stopped || jumping) return;
            updateTimelinePlayhead();
            if (el.clipVideo.currentTime < state.trimEnd - 1e-3 && !el.clipVideo.ended) return;
            jumping = true;
            try {
              await seekVideo(el.clipVideo, state.trimStart, state.clip.duration, controller.signal);
              if (!stopped && el.clipVideo.paused) await el.clipVideo.play();
            } catch (error) {
              if (stopped || previewToken !== state.trimPreviewToken) return;
              stop();
              setStatus(friendlyError(error), "error");
            } finally {
              jumping = false;
            }
          };
          state.trimPreviewCleanup = () => {
            try {
              el.clipVideo.pause();
            } catch (error) {
              debugLog("previewTrimmedClip", error);
            }
            stop();
          };
          try {
            const current = Number(el.clipVideo.currentTime);
            const resumeAt = Number.isFinite(startAt) ? clamp(startAt, state.trimStart, Math.max(state.trimStart, state.trimEnd - 1e-3)) : Number.isFinite(current) && current >= state.trimStart && current < state.trimEnd - 1e-3 ? current : state.trimStart;
            el.clipVideo.pause();
            await seekVideo(el.clipVideo, resumeAt, state.clip.duration, controller.signal);
            if (previewToken !== state.trimPreviewToken) return;
            state.previewSnapshot = { playbackRate: el.clipVideo.playbackRate };
            el.clipVideo.addEventListener("timeupdate", check);
            el.previewTrimBtn.dataset.state = "playing";
            el.clipVideo.playbackRate = Math.max(0.1, Number(el.speedSelect.value) || 1);
            const drawPreview = () => {
              if (stopped) return;
              renderExportPreviewFrame();
              updateTimelinePlayhead();
            };
            renderExportPreviewFrame();
            stopFramePump = startVideoFramePump(
              el.clipVideo,
              Math.max(1, Number(el.fpsSelect.value) || 12),
              drawPreview,
              (error) => setStatus(friendlyError(error), "error")
            );
            await el.clipVideo.play();
            if (previewToken !== state.trimPreviewToken) return;
            setStatus("");
          } catch (error) {
            if (stopped || previewToken !== state.trimPreviewToken) return;
            stopTrimPreview();
            setStatus(friendlyError(error), "error");
          }
        }
        function getActiveTextLayer() {
          return state.textLayers.find((layer) => layer.id === state.activeTextId) || null;
        }
        function textLayerLabel(layer, index) {
          const compact = String(layer.text || "").replace(/\s+/g, " ").trim();
          return compact ? compact.slice(0, 12) : `文字 ${index + 1}`;
        }
        function renderTextLayerTabs(syncControls = true) {
          if (!el.textLayerTabs) return;
          el.textLayerTabs.textContent = "";
          state.textLayers.forEach((layer, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = `text-tab${layer.id === state.activeTextId ? " active" : ""}`;
            button.dataset.textId = layer.id;
            button.title = String(layer.text || `文字 ${index + 1}`);
            button.disabled = state.mode === "exporting";
            const label = document.createElement("span");
            label.className = "text-tab-label";
            label.textContent = textLayerLabel(layer, index);
            button.appendChild(label);
            const remove = document.createElement("span");
            remove.className = "text-tab-delete";
            remove.dataset.deleteTextId = layer.id;
            remove.setAttribute("role", "button");
            remove.setAttribute("aria-label", `删除${textLayerLabel(layer, index)}`);
            remove.title = "删除这段文字";
            remove.textContent = "×";
            button.appendChild(remove);
            el.textLayerTabs.appendChild(button);
          });
          el.addTextBtn.disabled = state.mode === "exporting" || state.textLayers.length >= 8;
          const active = getActiveTextLayer();
          el.textEditor.classList.toggle("hidden", !active);
          el.textEditorEmpty.classList.toggle("hidden", Boolean(active));
          if (active && syncControls) {
            el.captionText.value = active.text;
            el.fontScale.value = String(active.fontScale);
            if (el.fontScaleValue) el.fontScaleValue.textContent = `${Math.round(active.fontScale * 100)}%`;
            el.textColor.value = active.textColor;
            el.strokeColor.value = active.strokeColor;
            pickers.syncColors();
            el.strokeScale.value = String(active.strokeScale);
            syncSegmentedSelect(el.strokeScale);
            syncTextColorSwatches();
          }
        }
        function syncTextColorSwatches() {
          const selectedColor = String(el.textColor.value || "").toLowerCase();
          el.textColorSwatches.forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.textColor === selectedColor));
          });
        }
        function applyTextLayerMetrics(item, layer, previewWidth) {
          const fontSize = Math.max(12, Math.round(previewWidth * layer.fontScale));
          const strokeWidth = Math.max(0, fontSize * layer.strokeScale);
          Object.assign(item.style, {
            fontSize: `${fontSize}px`,
            webkitTextStroke: `${strokeWidth}px ${layer.strokeColor}`
          });
        }
        function updateTextLayerMetrics(previewWidth) {
          if (!el.captionLayer || !state.textLayers.length) return;
          const layers = new Map(state.textLayers.map((layer) => [layer.id, layer]));
          el.captionLayer.querySelectorAll(".caption-item").forEach((item) => {
            const layer = layers.get(item.dataset.textId);
            if (layer) applyTextLayerMetrics(item, layer, previewWidth);
          });
        }
        function renderTextLayers() {
          if (!el.captionLayer) return;
          el.captionLayer.textContent = "";
          if (!state.clip) return;
          const previewWidth = Math.max(1, Number.parseFloat(el.captionLayer.style.width) || 1);
          state.textLayers.forEach((layer) => {
            if (!String(layer.text || "").trim()) return;
            const item = document.createElement("div");
            item.className = `caption-item${layer.id === state.activeTextId ? " active" : ""}`;
            item.dataset.textId = layer.id;
            item.textContent = layer.text;
            Object.assign(item.style, {
              left: `${clamp(layer.x, 0, 1) * 100}%`,
              top: `${clamp(layer.y, 0, 1) * 100}%`,
              color: layer.textColor
            });
            applyTextLayerMetrics(item, layer, previewWidth);
            el.captionLayer.appendChild(item);
          });
        }
        function selectTextLayer(id, { focus = false } = {}) {
          if (!state.textLayers.some((layer) => layer.id === id)) return;
          state.activeTextId = id;
          renderTextLayerTabs();
          renderTextLayers();
          if (focus) {
            requestAnimationFrame(() => {
              el.captionText.focus();
              el.captionText.select();
            });
          }
        }
        function addTextLayer() {
          if (state.mode !== "edit" || !state.clip || state.busy) return;
          if (state.textLayers.length >= 8) {
            showToast("最多可添加 8 段文字。", "error");
            return;
          }
          const id = `text-${state.nextTextLayerId++}`;
          const offset = Math.min(0.12, state.textLayers.length * 0.035);
          state.textLayers.push({
            id,
            text: "文字",
            x: 0.5,
            y: clamp(0.82 - offset, 0.12, 0.88),
            fontScale: 0.09,
            textColor: "#ffffff",
            strokeColor: "#ffffff",
            strokeScale: 0.14
          });
          selectTextLayer(id, { focus: true });
          scheduleEditorPreviewRender();
          updateEstimatedFileSize();
        }
        function deleteTextLayerById(id) {
          if (state.mode === "exporting" || state.busy) return;
          const index = state.textLayers.findIndex((layer) => layer.id === id);
          if (index < 0) return;
          const wasActive = state.activeTextId === id;
          state.textLayers.splice(index, 1);
          if (wasActive) {
            state.activeTextId = state.textLayers[index]?.id || state.textLayers[index - 1]?.id || null;
          }
          renderTextLayerTabs();
          renderTextLayers();
          scheduleEditorPreviewRender();
          updateEstimatedFileSize();
        }
        function updateActiveTextLayerFromControls() {
          const layer = getActiveTextLayer();
          if (!layer) return;
          layer.text = el.captionText.value;
          layer.fontScale = Number(el.fontScale.value) || 0.09;
          if (el.fontScaleValue) el.fontScaleValue.textContent = `${Math.round(layer.fontScale * 100)}%`;
          layer.textColor = el.textColor.value || "#ffffff";
          layer.strokeColor = el.strokeColor.value || "#ffffff";
          layer.strokeScale = Number(el.strokeScale.value) || 0;
          syncTextColorSwatches();
          renderTextLayerTabs(false);
          renderTextLayers();
          scheduleEditorPreviewRender();
          updateEstimatedFileSize();
        }
        function handleTextLayerPointerDown(event) {
          if (event.button !== 0 || state.mode !== "edit" || state.busy) return;
          const item = event.target.closest?.(".caption-item");
          const id = item?.dataset?.textId;
          if (!id) return;
          const layer = state.textLayers.find((candidate) => candidate.id === id);
          if (!layer) return;
          state.activeTextId = id;
          $$(".caption-item").forEach((node) => node.classList.toggle("active", node === item));
          renderTextLayerTabs();
          const rect = el.captionLayer.getBoundingClientRect();
          state.textLayerDrag = {
            pointerId: event.pointerId,
            id,
            item,
            rect,
            startX: event.clientX,
            startY: event.clientY,
            startLayerX: layer.x,
            startLayerY: layer.y
          };
          item.classList.add("dragging");
          item.setPointerCapture?.(event.pointerId);
          event.preventDefault();
          event.stopPropagation();
        }
        const textLayerMoveScheduler = createFrameScheduler(applyTextLayerPointerMove);
        function applyTextLayerPointerMove(event) {
          const drag = state.textLayerDrag;
          if (!drag) return;
          const layer = state.textLayers.find((candidate) => candidate.id === drag.id);
          if (!layer) return;
          layer.x = clamp(
            drag.startLayerX + (event.clientX - drag.startX) / Math.max(1, drag.rect.width),
            0.02,
            0.98
          );
          layer.y = clamp(
            drag.startLayerY + (event.clientY - drag.startY) / Math.max(1, drag.rect.height),
            0.04,
            0.96
          );
          drag.item.style.left = `${layer.x * 100}%`;
          drag.item.style.top = `${layer.y * 100}%`;
          scheduleEditorPreviewRender();
        }
        function handleTextLayerPointerMove(event) {
          const drag = state.textLayerDrag;
          if (!drag || drag.pointerId !== event.pointerId) return;
          event.preventDefault();
          textLayerMoveScheduler.schedule(event);
        }
        function finishTextLayerDrag(event) {
          const drag = state.textLayerDrag;
          if (!drag || event && drag.pointerId !== event.pointerId) return;
          textLayerMoveScheduler.flush();
          state.textLayerDrag = null;
          drag.item.classList.remove("dragging");
          try {
            drag.item.releasePointerCapture?.(drag.pointerId);
          } catch (error) {
            debugLog("finishTextLayerDrag", error);
          }
          scheduleEditorPreviewRender();
        }
        function waitForFreshFrame(video) {
          return new Promise((resolve) => {
            let finished = false;
            const done = () => {
              if (finished) return;
              finished = true;
              clearTimeout(timeout);
              resolve();
            };
            const timeout = setTimeout(done, 350);
            if (typeof video.requestVideoFrameCallback === "function") {
              try {
                video.requestVideoFrameCallback(done);
              } catch (error) {
                debugLog("waitForFreshFrame", error);
              }
            }
            requestAnimationFrame(() => requestAnimationFrame(done));
          });
        }
        function seekVideo(video, targetTime, knownDuration = null, signal = null) {
          return new Promise((resolve, reject) => {
            if (signal?.aborted) {
              reject(new CancelledError());
              return;
            }
            const duration = Number.isFinite(knownDuration) ? knownDuration : Number.isFinite(video.duration) ? video.duration : targetTime;
            const target = clamp(targetTime, 0, Math.max(0, duration - 1e-3));
            if (Math.abs(video.currentTime - target) < 8e-3 && video.readyState >= 2) {
              waitForFreshFrame(video).then(resolve);
              return;
            }
            let settled = false;
            const finish = async () => {
              if (settled) return;
              settled = true;
              clearTimeout(timeout);
              video.removeEventListener("seeked", onSeeked);
              video.removeEventListener("error", onError);
              signal?.removeEventListener("abort", onAbort);
              await waitForFreshFrame(video);
              resolve();
            };
            const fail = (error) => {
              if (settled) return;
              settled = true;
              clearTimeout(timeout);
              video.removeEventListener("seeked", onSeeked);
              video.removeEventListener("error", onError);
              signal?.removeEventListener("abort", onAbort);
              reject(error instanceof Error ? error : new Error(String(error)));
            };
            const onSeeked = () => finish();
            const onError = () => fail(new Error("视频跳转失败。"));
            const onAbort = () => fail(new CancelledError());
            const timeout = setTimeout(() => {
              if (Math.abs(video.currentTime - target) < 0.14 && video.readyState >= 2) finish();
              else fail(new Error("跳转超时。"));
            }, 1e4);
            video.addEventListener("seeked", onSeeked);
            video.addEventListener("error", onError, { once: true });
            signal?.addEventListener("abort", onAbort, { once: true });
            try {
              video.currentTime = target;
            } catch (error) {
              fail(new Error(`无法跳转时间轴：${error.message || error}`));
            }
          });
        }
        function getCornerRadiusRatio() {
          const value = Number(el.cornerRadiusSelect?.value);
          return clamp(Number.isFinite(value) ? value : 0, 0, 0.5);
        }
        function getCornerRadiusPixels(width, height, ratio = getCornerRadiusRatio()) {
          return Math.min(width, height) * clamp(Number(ratio) || 0, 0, 0.5);
        }
        function updateRoundedCropGuide(width, height, settings = null) {
          if (!el.editorCropBox) return;
          const ratio = settings ? Number(settings.cornerRadiusRatio) || 0 : getCornerRadiusRatio();
          const radius = getCornerRadiusPixels(width, height, ratio);
          el.editorCropBox.style.setProperty("--crop-frame-radius", `${radius}px`);
        }
        function drawExportCanvasFrame(ctx, settings, source) {
          frameCompositor.draw(ctx, settings, source, state.clip.width, state.clip.height, true);
        }
        function updatePreviewCanvasLayout(settings = null) {
          if (!state.clip || !el.previewCanvas || !el.editorPreviewWrap) return null;
          const nextSettings = settings || (() => {
            try {
              return readOutputFrameSettings();
            } catch (_) {
              return null;
            }
          })();
          if (!nextSettings) return null;
          if (state.editorCropSession || state.editorViewportAnimation || state.editorBackgroundIntent) return null;
          const layout = readEditorVideoLayout();
          if (!layout) return null;
          const crop = calculateEditorCropGeometry(layout);
          const canvas = el.previewCanvas;
          if (canvas.width !== nextSettings.outputWidth) canvas.width = nextSettings.outputWidth;
          if (canvas.height !== nextSettings.outputHeight) canvas.height = nextSettings.outputHeight;
          const displayWidth = Math.max(1, crop.width);
          const displayHeight = Math.max(1, crop.height);
          Object.assign(canvas.style, {
            left: `${crop.left}px`,
            top: `${crop.top}px`,
            width: `${displayWidth}px`,
            height: `${displayHeight}px`,
            borderRadius: "0px"
          });
          updateRoundedCropGuide(displayWidth, displayHeight, nextSettings);
          return nextSettings;
        }
        function scheduleEditorPreviewRender() {
          if (state.editorPreviewRaf) return;
          state.editorPreviewRaf = requestAnimationFrame(() => {
            state.editorPreviewRaf = 0;
            renderExportPreviewFrame();
          });
        }
        function cancelEditorPreviewRender() {
          if (!state.editorPreviewRaf) return;
          cancelAnimationFrame(state.editorPreviewRaf);
          state.editorPreviewRaf = 0;
        }
        function renderExportPreviewFrame(settings = null) {
          if (!state.clip || state.mode !== "edit" || !el.previewCanvas) return;
          if (state.editorCropSession || state.editorViewportAnimation || state.editorBackgroundIntent) return;
          const nextSettings = updatePreviewCanvasLayout(settings);
          const sourceVideo = el.scrubVideo?.classList.contains("active") ? el.scrubVideo : el.clipVideo;
          const loopSource = sourceVideo === el.clipVideo ? currentLoopPreviewSource() : null;
          if (state.loopPreview && loopPreviewRegionStale()) scheduleLoopPreviewRegionRefresh();
          if (!loopSource && sourceVideo === el.clipVideo && state.loopPreview?.cache) return;
          if (!nextSettings || !loopSource && (!sourceVideo || sourceVideo.readyState < 2)) return;
          const ctx = el.previewCanvas.getContext("2d", { alpha: true, colorSpace: "srgb" });
          if (!ctx) return;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          drawExportCanvasFrame(ctx, loopSource ? loopPreviewDrawSettings(nextSettings) : nextSettings, loopSource || sourceVideo);
          setOutputPreviewVisible(true);
        }
        function loopPreviewDrawSettings(settings) {
          const region = state.loopPreview?.cache?.region;
          if (!region) return settings;
          const crop = settings.crop;
          return {
            ...settings,
            crop: {
              x: (crop.x - region.x) / region.w,
              y: (crop.y - region.y) / region.h,
              w: crop.w / region.w,
              h: crop.h / region.h
            }
          };
        }
        function loopPreviewRegionStale() {
          const region = state.loopPreview?.region;
          const crop = state.editorCrop;
          if (!region || !crop) return false;
          return ["x", "y", "w", "h"].some((key) => Math.abs(region[key] - crop[key]) > 1e-4);
        }
        function scheduleLoopPreviewRegionRefresh() {
          clearTimeout(state.loopPreviewRegionTimer);
          state.loopPreviewRegionTimer = setTimeout(() => {
            const preview = state.loopPreview;
            if (!preview || state.mode !== "edit" || state.editorCropSession || state.editorViewportAnimation) return;
            if (loopPreviewRegionStale()) void startLoopPreview(preview.playing);
          }, 180);
        }
        async function readUserscriptResource(name) {
          if (typeof GM_getResourceText === "function") return GM_getResourceText(name);
          if (globalThis.GM && typeof globalThis.GM.getResourceText === "function") {
            return globalThis.GM.getResourceText(name);
          }
          return "";
        }
        async function loadExportMediaApi() {
          if (typeof VideoDecoder !== "function" || typeof VideoFrame !== "function") {
            throw new Error("当前浏览器不支持 WebCodecs 视频解码。");
          }
          if (!state.mediaModulePromise) {
            state.mediaModulePromise = (async () => {
              const source = await readUserscriptResource("MEDIABUNNY_MODULE");
              if (!source) throw new Error("媒体解码组件加载失败。");
              const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
              try {
                return await import(url);
              } finally {
                URL.revokeObjectURL(url);
              }
            })().catch((error) => {
              state.mediaModulePromise = null;
              throw error;
            });
          }
          return state.mediaModulePromise;
        }
        async function createExportFrameSource(clip) {
          return createExportFrameSourceFromMediaApi(clip, await loadExportMediaApi());
        }
        async function loadEncodingResourceTexts() {
          if (state.encodingResourceTexts) return state.encodingResourceTexts;
          const [modernPalette, gifenc, gifsicle] = await Promise.all([
            readUserscriptResource("MODERN_PALETTE_MODULE"),
            readUserscriptResource("GIFENC_MODULE"),
            readUserscriptResource("GIFSICLE_MODULE")
          ]);
          if (!modernPalette || !gifenc || !gifsicle) throw new Error("编码组件加载失败，请刷新页面重试。");
          state.encodingResourceTexts = { modernPalette, gifenc, gifsicle };
          return state.encodingResourceTexts;
        }
        function makeEncodingWorkerSource(modernPaletteUrl, gifencUrl, gifsicleUrl) {
          return `
      const modernPaletteUrl = ${JSON.stringify(modernPaletteUrl)};
      const gifencUrl = ${JSON.stringify(gifencUrl)};
      const gifsicleUrl = ${JSON.stringify(gifsicleUrl)};
      const TRANSPARENT_INDEX = ${GIF_TRANSPARENT_INDEX};
      let encoderApi = null;
      let settings = null;
      let mappingPalette = null;
      let globalPalette = null;
      let canvas = null;
      let ctx = null;
      const frameCompositor = (${createFrameCompositor.toString()})();

      function reportError(error) {
        const message = String(error && (error.message || error) || '编码失败');
        self.postMessage({ type: 'error', message });
      }

      function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
      }

      function composeFrame(source, frameSettings) {
        const width = frameSettings.outputWidth;
        const height = frameSettings.outputHeight;
        if (!canvas || canvas.width !== width || canvas.height !== height) {
          canvas = new OffscreenCanvas(width, height);
          ctx = canvas.getContext('2d', { alpha: true, colorSpace: 'srgb' });
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
        }
        frameCompositor.draw(ctx, frameSettings, source);
        return ctx.getImageData(0, 0, width, height);
      }

      function parseHexColor(value) {
        const match = String(value || '').match(/^#([0-9a-f]{6})$/i);
        if (!match) return null;
        const number = Number.parseInt(match[1], 16);
        return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
      }

      function forcePaletteColors(palette, colors, maxColors) {
        const result = palette.slice(0, maxColors).map((color) => color.slice(0, 3));
        for (const color of colors) {
          if (!color || result.some((item) => item[0] === color[0] && item[1] === color[1] && item[2] === color[2])) continue;
          if (result.length >= maxColors) result.pop();
          result.push(color);
        }
        while (result.length < maxColors) result.push(result[result.length - 1] || [0, 0, 0]);
        return result;
      }

      async function buildPalette(message) {
        const { Palette } = await import(modernPaletteUrl);
        const palette = new Palette({
          maxColors: message.preset.maxColors,
          premultipliedAlpha: true,
          tint: [255, 255, 255],
        });
        try {
          for (const frame of message.frames) {
            const imageData = composeFrame(frame, message.settings);
            palette.addSample(imageData.data);
            frame.close();
          }
          const colors = (await palette.generate()).map((color) => [color.rgb.r, color.rgb.g, color.rgb.b]);
          const forced = [];
          for (const layer of message.settings.textLayers || []) {
            forced.push(parseHexColor(layer.textColor), parseHexColor(layer.strokeColor));
          }
          const mapped = forcePaletteColors(colors, forced, message.preset.maxColors);
          const global = mapped.slice();
          while (global.length < TRANSPARENT_INDEX) global.push(global[global.length - 1] || [0, 0, 0]);
          global.length = TRANSPARENT_INDEX;
          global.push([0, 0, 0]);
          self.postMessage({ type: 'palette', mappingPalette: mapped, globalPalette: global });
        } finally {
          for (const frame of message.frames) {
            try { frame.close(); } catch (_) { }
          }
        }
      }

      function applyFloydSteinberg(data, width, height, palette, nearestColorIndex) {
        const indexed = new Uint8Array(width * height);
        let currentR = new Float32Array(width + 2);
        let currentG = new Float32Array(width + 2);
        let currentB = new Float32Array(width + 2);
        let nextR = new Float32Array(width + 2);
        let nextG = new Float32Array(width + 2);
        let nextB = new Float32Array(width + 2);
        for (let y = 0; y < height; y += 1) {
          nextR.fill(0); nextG.fill(0); nextB.fill(0);
          for (let x = 0; x < width; x += 1) {
            const pixel = y * width + x;
            const offset = pixel * 4;
            if (data[offset + 3] < 128) {
              indexed[pixel] = TRANSPARENT_INDEX;
              continue;
            }
            const r = clamp(Math.round(data[offset] + currentR[x + 1]), 0, 255);
            const g = clamp(Math.round(data[offset + 1] + currentG[x + 1]), 0, 255);
            const b = clamp(Math.round(data[offset + 2] + currentB[x + 1]), 0, 255);
            const paletteIndex = nearestColorIndex(palette, [r, g, b]);
            indexed[pixel] = paletteIndex;
            const color = palette[paletteIndex];
            const errorR = r - color[0];
            const errorG = g - color[1];
            const errorB = b - color[2];
            currentR[x + 2] += errorR * 7 / 16;
            currentG[x + 2] += errorG * 7 / 16;
            currentB[x + 2] += errorB * 7 / 16;
            nextR[x] += errorR * 3 / 16;
            nextG[x] += errorG * 3 / 16;
            nextB[x] += errorB * 3 / 16;
            nextR[x + 1] += errorR * 5 / 16;
            nextG[x + 1] += errorG * 5 / 16;
            nextB[x + 1] += errorB * 5 / 16;
            nextR[x + 2] += errorR / 16;
            nextG[x + 2] += errorG / 16;
            nextB[x + 2] += errorB / 16;
          }
          [currentR, nextR] = [nextR, currentR];
          [currentG, nextG] = [nextG, currentG];
          [currentB, nextB] = [nextB, currentB];
        }
        return indexed;
      }

      async function initializeEncoder(message) {
        encoderApi = await import(gifencUrl);
        settings = message.settings;
        mappingPalette = message.mappingPalette;
        globalPalette = message.globalPalette;
        let compressorSource = '';
        if (message.loadCompressor) {
          const module = await import(gifsicleUrl);
          compressorSource = module.default?.tool?.workerLocalUrl || '';
        }
        self.postMessage({ type: 'ready', compressorSource });
      }

      async function encodeFrame(message) {
        const frame = message.frame;
        try {
          const imageData = composeFrame(frame, settings);
          let indexed;
          if (settings.qualityPreset.dither === 'floyd-steinberg') {
            indexed = applyFloydSteinberg(
              imageData.data,
              imageData.width,
              imageData.height,
              mappingPalette,
              encoderApi.nearestColorIndex,
            );
          } else {
            indexed = encoderApi.applyPalette(imageData.data, mappingPalette, 'rgb565');
            for (let pixel = 0; pixel < indexed.length; pixel += 1) {
              if (imageData.data[pixel * 4 + 3] < 128) indexed[pixel] = TRANSPARENT_INDEX;
            }
          }
          const gif = encoderApi.GIFEncoder({ auto: false });
          gif.writeFrame(indexed, settings.outputWidth, settings.outputHeight, {
            first: message.index === 0,
            palette: message.index === 0 ? globalPalette : null,
            transparent: settings.transparentCorners,
            transparentIndex: TRANSPARENT_INDEX,
            delay: message.delay,
            repeat: 0,
            dispose: 1,
          });
          const bytes = gif.bytes();
          self.postMessage({ type: 'frame', id: message.id, index: message.index, bytes }, [bytes.buffer]);
        } finally {
          frame.close();
        }
      }

      self.onmessage = (event) => {
        const message = event.data || {};
        let task = null;
        if (message.type === 'palette') task = buildPalette(message);
        else if (message.type === 'init') task = initializeEncoder(message);
        else if (message.type === 'frame') task = encodeFrame(message);
        if (task) Promise.resolve(task).catch(reportError);
      };
    `;
        }
        function makeResourceModuleUrl(source, urls) {
          const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
          urls.push(url);
          return url;
        }
        function assembleEncodedGif(chunks) {
          const ordered = orderFrameChunks(chunks);
          const header = new Uint8Array([71, 73, 70, 56, 57, 97]);
          const total = header.byteLength + ordered.reduce((sum, bytes) => sum + bytes.byteLength, 0) + 1;
          const output = new Uint8Array(total);
          output.set(header, 0);
          let offset = header.byteLength;
          for (const bytes of ordered) {
            output.set(bytes, offset);
            offset += bytes.byteLength;
          }
          output[offset] = 59;
          return output.buffer;
        }
        function makeWorkerFrameSettings(settings, overrides = {}) {
          return {
            outputWidth: settings.outputWidth,
            outputHeight: settings.outputHeight,
            outputRadius: settings.outputRadius,
            transparentCorners: settings.transparentCorners,
            crop: { ...settings.crop },
            textLayers: settings.textLayers.map((layer) => ({ ...layer })),
            qualityPreset: { ...settings.qualityPreset },
            ...overrides
          };
        }
        function createEncodingModuleUrls(resources, urls) {
          const modernPaletteUrl = makeResourceModuleUrl(resources.modernPalette, urls);
          const gifencUrl = makeResourceModuleUrl(resources.gifenc, urls);
          const gifsicleUrl = makeResourceModuleUrl(resources.gifsicle, urls);
          const workerUrl = makeResourceModuleUrl(
            makeEncodingWorkerSource(modernPaletteUrl, gifencUrl, gifsicleUrl),
            urls
          );
          return { modernPaletteUrl, gifencUrl, gifsicleUrl, workerUrl };
        }
        async function createGlobalPalette(settings, frames, moduleUrls) {
          const selected = Array.from(frames || []);
          if (!selected.length) throw new Error("没有可用于调色板的选区画面。");
          const longest = Math.max(settings.outputWidth, settings.outputHeight);
          const sampleScale = Math.min(1, PALETTE_SAMPLE_MAX_EDGE / longest);
          const paletteSettings = makeWorkerFrameSettings(settings, {
            outputWidth: Math.max(2, Math.round(settings.outputWidth * sampleScale)),
            outputHeight: Math.max(2, Math.round(settings.outputHeight * sampleScale)),
            outputRadius: Math.max(0, Math.round(settings.outputRadius * sampleScale)),
            crop: { x: 0, y: 0, w: 1, h: 1 }
          });
          const { workerUrl } = moduleUrls;
          const worker = new Worker(workerUrl, { type: "module", name: "bella-gif-palette" });
          return new Promise((resolve, reject) => {
            let finished = false;
            const finish = (error, value) => {
              if (finished) return;
              finished = true;
              worker.terminate();
              if (state.cancelExportPreparation === cancel) state.cancelExportPreparation = null;
              error ? reject(error) : resolve(value);
            };
            const cancel = () => finish(new CancelledError());
            state.cancelExportPreparation = cancel;
            worker.addEventListener("message", (event) => {
              const message = event.data || {};
              if (message.type === "palette") finish(null, message);
              else if (message.type === "error") finish(new Error(message.message || "调色板生成失败。"));
            });
            worker.addEventListener("error", (event) => finish(new Error(event.message || "调色板 Worker 运行失败。")));
            worker.postMessage({
              type: "palette",
              frames: selected,
              settings: paletteSettings,
              preset: settings.qualityPreset
            }, selected);
          });
        }
        async function createGifEncodingSession(settings, {
          sampleFrames = [],
          preparedPalette = null,
          timeoutMs = ENCODE_TIMEOUT_MS
        } = {}) {
          const resources = await loadEncodingResourceTexts();
          const urls = [];
          const moduleUrls = createEncodingModuleUrls(resources, urls);
          settings.onPhase?.("palette");
          let paletteResult;
          try {
            paletteResult = preparedPalette || await createGlobalPalette(settings, sampleFrames, moduleUrls);
          } catch (error) {
            urls.forEach((url) => URL.revokeObjectURL(url));
            throw error;
          }
          const { gifencUrl, gifsicleUrl, workerUrl } = moduleUrls;
          const workerCount = calculateEncoderWorkerCount(
            navigator.hardwareConcurrency,
            settings.outputLongestEdge
          );
          const workers = [];
          const activeTasks = /* @__PURE__ */ new Map();
          const activePromises = /* @__PURE__ */ new Set();
          const chunks = [];
          let nextTaskId = 1;
          let encodedFrames = 0;
          let finishing = false;
          let compressionWorker = null;
          let compressionWorkerUrl = null;
          let compressorSource = "";
          let settled = false;
          let resultResolve;
          let resultReject;
          const result = new Promise((resolve, reject) => {
            resultResolve = resolve;
            resultReject = reject;
          });
          result.catch(() => {
          });
          const stopCompressionWorker = () => {
            compressionWorker?.terminate();
            compressionWorker = null;
            if (compressionWorkerUrl) URL.revokeObjectURL(compressionWorkerUrl);
            compressionWorkerUrl = null;
          };
          const settleError = (error) => {
            if (settled) return;
            settled = true;
            const normalized = error instanceof Error ? error : new Error(String(error));
            resultReject(normalized);
            activeTasks.forEach((task) => task.reject(normalized));
            activeTasks.clear();
            stopCompressionWorker();
          };
          const compressGif = async (encoded) => {
            try {
              settings.onPhase?.("compressing");
              if (settled) return;
              if (!compressorSource) throw new Error("GIF 压缩组件接口不完整。");
              compressionWorkerUrl = URL.createObjectURL(new Blob([compressorSource], { type: "text/javascript" }));
              compressionWorker = new Worker(compressionWorkerUrl, { name: "bella-gif-compressor" });
              compressionWorker.addEventListener("message", async (event) => {
                if (settled) return;
                const output = event.data;
                if (!output || typeof output === "string" || !Array.isArray(output) || !output[0]?.file) {
                  settleError(new Error(typeof output === "string" ? output : "GIF 压缩组件未返回结果。"));
                  return;
                }
                const buffer = await new Blob([output[0].file], { type: "image/gif" }).arrayBuffer();
                if (settled) return;
                settled = true;
                clearTimeout(timeout);
                resultResolve(new Blob([buffer], { type: "image/gif" }));
                stopCompressionWorker();
              });
              compressionWorker.addEventListener("error", (event) => {
                settleError(new Error(event.message || "GIF 压缩 Worker 运行失败。"));
              });
              compressionWorker.postMessage({
                data: [{ file: encoded, name: "input.gif" }],
                command: [buildGifsicleCommand(settings.qualityPreset)],
                folder: [],
                isStrict: true
              }, [encoded]);
            } catch (error) {
              settleError(error);
            }
          };
          const timeout = window.setTimeout(() => {
            settleError(new Error("导出超时，请缩短片段或稍后重试。"));
            workers.forEach((item) => item.worker.terminate());
            stopCompressionWorker();
          }, timeoutMs);
          try {
            await Promise.all(Array.from({ length: workerCount }, (_, index) => new Promise((resolve, reject) => {
              const worker = new Worker(workerUrl, { type: "module", name: `bella-gif-encoder-${index + 1}` });
              const item = { worker, inFlight: 0 };
              workers.push(item);
              worker.addEventListener("message", (event) => {
                const message = event.data || {};
                if (message.type === "ready") {
                  if (message.compressorSource) compressorSource = message.compressorSource;
                  resolve();
                  return;
                }
                if (message.type === "error") {
                  const error = new Error(message.message || "编码失败。");
                  reject(error);
                  settleError(error);
                  return;
                }
                if (message.type !== "frame") return;
                const task = activeTasks.get(message.id);
                if (!task) return;
                activeTasks.delete(message.id);
                item.inFlight = Math.max(0, item.inFlight - 1);
                chunks.push({ index: message.index, bytes: new Uint8Array(message.bytes) });
                encodedFrames += 1;
                if (finishing) settings.onProgress?.("encoding", encodedFrames, settings.finalFrames);
                task.resolve();
              });
              worker.addEventListener("error", (event) => {
                const error = new Error(event.message || "编码 Worker 运行失败。");
                reject(error);
                settleError(error);
              });
              worker.postMessage({
                type: "init",
                settings: makeWorkerFrameSettings(settings),
                mappingPalette: paletteResult.mappingPalette,
                globalPalette: paletteResult.globalPalette,
                loadCompressor: index === 0
              });
            })));
            if (!compressorSource) throw new Error("GIF 压缩组件接口不完整。");
          } catch (error) {
            clearTimeout(timeout);
            workers.forEach((item) => item.worker.terminate());
            stopCompressionWorker();
            urls.forEach((url) => URL.revokeObjectURL(url));
            throw error;
          }
          return {
            async addFrame(frame, index, delay, sourceVideo = null) {
              let posted = false;
              let waitingForCapacity = false;
              try {
                while (!settled) {
                  const workerIndex = selectEncoderWorker(
                    workers.map((item) => item.inFlight),
                    ENCODER_MAX_IN_FLIGHT_PER_WORKER
                  );
                  if (workerIndex >= 0) {
                    const available = workers[workerIndex];
                    const id = nextTaskId++;
                    let resolveTask;
                    let rejectTask;
                    const taskPromise = new Promise((resolve, reject) => {
                      resolveTask = resolve;
                      rejectTask = reject;
                    });
                    taskPromise.catch(() => {
                    });
                    activePromises.add(taskPromise);
                    taskPromise.finally(() => activePromises.delete(taskPromise)).catch(() => {
                    });
                    activeTasks.set(id, { resolve: resolveTask, reject: rejectTask });
                    available.inFlight += 1;
                    available.worker.postMessage({ type: "frame", id, index, delay, frame }, [frame]);
                    posted = true;
                    return;
                  }
                  if (!waitingForCapacity) {
                    waitingForCapacity = true;
                    try {
                      sourceVideo?.pause();
                    } catch (error) {
                      debugLog("createGifEncodingSession", error);
                    }
                  }
                  await Promise.race(activePromises);
                }
                throw new CancelledError();
              } finally {
                if (!posted) {
                  try {
                    frame.close();
                  } catch (error) {
                    debugLog("createGifEncodingSession", error);
                  }
                }
              }
            },
            async finish() {
              finishing = true;
              settings.onProgress?.("encoding", encodedFrames, settings.finalFrames);
              await Promise.all([...activePromises]);
              if (settled) return result;
              const encoded = assembleEncodedGif(chunks);
              void compressGif(encoded);
              return result;
            },
            cancel(error = new CancelledError()) {
              settleError(error);
              clearTimeout(timeout);
              workers.forEach((item) => item.worker.terminate());
              stopCompressionWorker();
            },
            destroy() {
              clearTimeout(timeout);
              workers.forEach((item) => item.worker.terminate());
              stopCompressionWorker();
              urls.forEach((url) => URL.revokeObjectURL(url));
            },
            palette: Object.freeze({
              mappingPalette: paletteResult.mappingPalette.map((color) => [...color]),
              globalPalette: paletteResult.globalPalette.map((color) => [...color])
            })
          };
        }
        function getCurrentCropSourceSize() {
          if (!state.clip) return { width: 0, height: 0, longest: 0 };
          const crop = state.editorCrop || { x: 0, y: 0, w: 1, h: 1 };
          const width = Math.max(2, Math.round((crop.w || 1) * state.clip.width));
          const height = Math.max(2, Math.round((crop.h || 1) * state.clip.height));
          return { width, height, longest: Math.max(width, height) };
        }
        function buildResolutionSteps(longest) {
          const base = Math.max(2, Math.round(longest));
          const ratios = [1, 0.75, 0.5, 1 / 3, 0.25];
          const seen = /* @__PURE__ */ new Set();
          const steps = [];
          for (const ratio of ratios) {
            let value = Math.max(2, Math.round(base * ratio));
            if (value % 2) value -= 1;
            value = Math.max(2, value);
            if (steps.length > 0) {
              const prev = steps[steps.length - 1];
              if (Math.abs(prev - value) < 24) continue;
            }
            if (seen.has(value)) continue;
            seen.add(value);
            steps.push(value);
            if (value <= 160) break;
          }
          if (!steps.length) steps.push(base);
          return steps;
        }
        function updateResolutionOptions() {
          if (!el.resolutionSelect) return;
          const previous = Number(el.resolutionSelect.value) || 0;
          const { longest } = getCurrentCropSourceSize();
          el.resolutionSelect.innerHTML = "";
          if (!longest) {
            const opt = document.createElement("option");
            opt.value = "0";
            opt.textContent = "--";
            el.resolutionSelect.appendChild(opt);
            return;
          }
          const steps = buildResolutionSteps(longest);
          let nextValue = steps[0];
          if (previous > 0) {
            nextValue = steps.reduce((best, cur) => Math.abs(cur - previous) < Math.abs(best - previous) ? cur : best, steps[0]);
          }
          for (const value of steps) {
            const opt = document.createElement("option");
            opt.value = String(value);
            opt.textContent = `${value} px`;
            if (value === nextValue) opt.selected = true;
            el.resolutionSelect.appendChild(opt);
          }
        }
        function readOutputFrameSettings() {
          if (!state.clip) throw new Error("没有可导出的片段。");
          const cornerRadiusRatio = getCornerRadiusRatio();
          const crop = state.editorCrop;
          const sourceWidth = Math.max(2, crop.w * state.clip.width);
          const sourceHeight = Math.max(2, crop.h * state.clip.height);
          const longestSide = Number(el.resolutionSelect.value) || Math.max(sourceWidth, sourceHeight);
          let outputWidth;
          let outputHeight;
          if (sourceWidth >= sourceHeight) {
            outputWidth = Math.max(2, Math.round(longestSide / 2) * 2);
            outputHeight = Math.max(2, Math.round(outputWidth * sourceHeight / sourceWidth / 2) * 2);
          } else {
            outputHeight = Math.max(2, Math.round(longestSide / 2) * 2);
            outputWidth = Math.max(2, Math.round(outputHeight * sourceWidth / sourceHeight / 2) * 2);
          }
          const outputRadius = getCornerRadiusPixels(outputWidth, outputHeight, cornerRadiusRatio);
          return Object.freeze({
            cornerRadiusRatio,
            outputRadius,
            transparentCorners: outputRadius > 0,
            outputWidth,
            outputHeight,
            crop,
            outputLongestEdge: longestSide,
            textLayers: state.textLayers.filter((layer) => String(layer.text || "").trim()).map((layer) => ({ ...layer }))
          });
        }
        function readExportSettings() {
          const output = readOutputFrameSettings();
          const start = state.trimStart;
          const end = state.trimEnd;
          if (end <= start) throw new Error("结束时间必须晚于开始时间。");
          if (end - start < 0.15) throw new Error("片段太短，至少需要 0.15 秒。");
          const fps = Number(el.fpsSelect.value);
          const speed = Number(el.speedSelect.value);
          const quality = Object.hasOwn(GIF_QUALITY_PRESETS, el.qualitySelect.value) ? el.qualitySelect.value : "bei";
          const plan = createExportPlan({
            ...output,
            start,
            end,
            fps,
            speed,
            quality,
            qualityPreset: GIF_QUALITY_PRESETS[quality],
            loopMode: el.loopModeSelect?.value
          });
          if (plan.finalFrames > MAX_EXPORT_FRAMES) {
            throw new Error("帧数超过上限，请缩短片段或降低帧率。");
          }
          return plan;
        }
        function formatFileSize(bytes) {
          if (!Number.isFinite(bytes) || bytes <= 0) return "--";
          if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
          return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
        }
        function setEstimatedSizeText(text, title = "", busy = false) {
          if (el.actionEstimate) {
            el.actionEstimate.textContent = text;
            el.actionEstimate.title = title;
            el.actionEstimate.setAttribute("aria-busy", String(busy));
          }
        }
        function updateEstimatedFileSize({ actualBytes = 0 } = {}) {
          if (!el.actionEstimate) return;
          if (actualBytes > 0) {
            setEstimatedSizeText(`实际 ${formatFileSize(actualBytes)}`);
            return;
          }
          if (!state.clip || state.mode !== "edit" || state.busy) {
            setEstimatedSizeText("预计 --");
            return;
          }
          let plan;
          try {
            plan = readExportSettings();
          } catch (_) {
            setEstimatedSizeText("预计 --");
            return;
          }
          const analysis = state.timelineAnalysis || {
            colorComplexity: 0.55,
            motionComplexity: 0.25
          };
          const bytesPerPixelFrame = 0.035 + analysis.colorComplexity * 0.08 + analysis.motionComplexity * 0.22;
          const qualityFactor = { nai: 1.25, bei: 1, ran: 0.78 }[plan.quality] || 1;
          const overlayFactor = plan.textLayers.length ? 1.04 : 1;
          const cornerFactor = plan.transparentCorners ? 0.98 : 1;
          const bytes = 1024 + plan.outputWidth * plan.outputHeight * plan.finalFrames * bytesPerPixelFrame * qualityFactor * overlayFactor * cornerFactor;
          setEstimatedSizeText(
            `预计约 ${formatFileSize(bytes)}`,
            "根据画面复杂度快速估算，可能存在约 30%～50% 误差。"
          );
        }
        function makeFileName(settings) {
          if (IS_LIVE_PAGE) {
            const identity = state.clip.liveIdentity;
            const firstFrameTime = calculateLiveFirstFrameTime(state.clip.liveWallClockStartMs, settings.start);
            return formatLiveGifFileName(firstFrameTime, identity);
          }
          const videoId = extractVideoId(location.pathname) || "视频";
          return formatGifFileName(Date.now(), videoId, { sourcePosition: "before-timestamp" });
        }
        function calculateLoopBitmapSize(settings, frame) {
          const sourceWidth = Math.max(2, frame.displayWidth || state.clip.width);
          const sourceHeight = Math.max(2, frame.displayHeight || state.clip.height);
          const scale = Math.min(1, Math.max(
            settings.outputWidth / Math.max(1, settings.crop.w * sourceWidth),
            settings.outputHeight / Math.max(1, settings.crop.h * sourceHeight)
          ));
          return Object.freeze({
            scale,
            width: Math.max(2, Math.round(sourceWidth * scale)),
            height: Math.max(2, Math.round(sourceHeight * scale))
          });
        }
        async function createLoopBitmap(frame, size) {
          try {
            if (size.scale >= 1) return await createImageBitmap(frame);
            return await createImageBitmap(frame, {
              resizeWidth: size.width,
              resizeHeight: size.height,
              resizeQuality: "high"
            });
          } finally {
            try {
              frame.close();
            } catch (error) {
              debugLog("createLoopBitmap", error);
            }
          }
        }
        async function encodeLoopFrames(frameSource, encodingSession, settings, { signal, onFrame }) {
          const plan = settings.loopFrames;
          const times = settings.frameTimes;
          const cache = /* @__PURE__ */ new Map();
          let bitmapSize = null;
          let blendCanvas = null;
          let emitted = 0;
          let forwardCount = 0;
          while (forwardCount < plan.length && (forwardCount === 0 || plan[forwardCount].sourceIndex > plan[forwardCount - 1].sourceIndex)) forwardCount += 1;
          const forwardOutputs = new Map(plan.slice(0, forwardCount).map((item, index) => [item.sourceIndex, index]));
          const blendSources = new Set(plan.map((item) => item.blend?.sourceIndex).filter(Number.isInteger));
          const tailOutputs = plan.slice(forwardCount).map((item, offset) => ({ ...item, outputIndex: forwardCount + offset }));
          if (tailOutputs.some((item) => item.blend)) throw new Error("循环帧计划无效。");
          let windowSize = 1;
          let prefetchSources = /* @__PURE__ */ new Set();
          const toBitmap = async (frame) => {
            if (!bitmapSize) {
              bitmapSize = calculateLoopBitmapSize(settings, frame);
              windowSize = Math.max(1, Math.floor(LOOP_FRAME_CACHE_BUDGET_BYTES / (bitmapSize.width * bitmapSize.height * 4)));
              prefetchSources = new Set(tailOutputs.slice(0, windowSize).map((item) => item.sourceIndex));
            }
            return createLoopBitmap(frame, bitmapSize);
          };
          const blend = (base, overlay, alpha) => {
            blendCanvas ||= new OffscreenCanvas(base.width, base.height);
            const ctx = blendCanvas.getContext("2d");
            ctx.globalAlpha = 1;
            ctx.drawImage(base, 0, 0);
            ctx.globalAlpha = alpha;
            ctx.drawImage(overlay, 0, 0, base.width, base.height);
            return blendCanvas.transferToImageBitmap();
          };
          const emit = async (bitmap, outputIndex) => {
            await encodingSession.addFrame(bitmap, outputIndex, plan[outputIndex].delay);
            emitted += 1;
            onFrame?.(emitted);
          };
          const takeCached = (sourceIndex) => {
            const bitmap = cache.get(sourceIndex);
            if (!bitmap) throw new Error("循环帧缓存缺失。");
            cache.delete(sourceIndex);
            return bitmap;
          };
          try {
            const lastForwardSource = plan[forwardCount - 1].sourceIndex;
            for await (const decoded of frameSource.framesAt(times.slice(0, lastForwardSource + 1), { signal })) {
              const sourceIndex = decoded.index;
              const outputIndex = forwardOutputs.get(sourceIndex);
              const keep = () => blendSources.has(sourceIndex) || prefetchSources.has(sourceIndex);
              if (bitmapSize && outputIndex === void 0 && !keep()) {
                decoded.frame.close();
                continue;
              }
              const bitmap = await toBitmap(decoded.frame);
              if (outputIndex === void 0) {
                if (keep()) cache.set(sourceIndex, bitmap);
                else bitmap.close();
                continue;
              }
              if (keep()) cache.set(sourceIndex, await createImageBitmap(bitmap));
              const blendInfo = plan[outputIndex].blend;
              if (blendInfo) {
                const overlay = takeCached(blendInfo.sourceIndex);
                let blended;
                try {
                  blended = blend(bitmap, overlay, blendInfo.alpha);
                } finally {
                  bitmap.close();
                  overlay.close();
                }
                await emit(blended, outputIndex);
              } else {
                await emit(bitmap, outputIndex);
              }
            }
            for (let cursor = 0; cursor < tailOutputs.length; ) {
              const batch = tailOutputs.slice(cursor, cursor + windowSize);
              const missing = [...new Set(batch.map((item) => item.sourceIndex))].filter((sourceIndex) => !cache.has(sourceIndex)).sort((a, b) => a - b);
              if (missing.length) {
                for await (const decoded of frameSource.framesAt(missing.map((index) => times[index]), { signal })) {
                  cache.set(missing[decoded.index], await toBitmap(decoded.frame));
                }
              }
              for (const item of batch) {
                if (signal?.aborted) throw new CancelledError();
                await emit(takeCached(item.sourceIndex), item.outputIndex);
              }
              cursor += batch.length;
            }
          } finally {
            closeImageBitmaps(cache.values());
            cache.clear();
          }
        }
        async function generateGif() {
          if (state.mode !== "edit" || state.busy) return;
          let settings;
          let fileName;
          let encodingSession = null;
          let exportController = null;
          let frameSource = null;
          let pendingPaletteFrames = [];
          let exportLog = null;
          const lastUiUpdateAt = { extracting: 0, encoding: 0 };
          const reportExportProgress = (phase, completed, total) => {
            const now = performance.now();
            if (completed < total && now - lastUiUpdateAt[phase] < EXPORT_UI_UPDATE_INTERVAL_MS) return;
            lastUiUpdateAt[phase] = now;
            const percent = calculateExportProgress(phase, completed, total);
            exportLog?.progress({ phase, fraction: percent / 100, frames: completed });
            setProgress(percent);
            setStatus(phase === "encoding" ? `正在并行编码：${completed}/${total}` : `正在提取画面：${completed}/${total}`);
          };
          try {
            settings = readExportSettings();
            fileName = makeFileName(settings);
            exportLog = ensureSession();
            exportLog.startExport(diagnosticDetails({
              settings: {
                fps: settings.fps,
                quality: settings.quality,
                width: settings.outputWidth,
                height: settings.outputHeight,
                speed: settings.speed,
                loopMode: settings.loopMode,
                cornerRadius: getCornerRadiusRatio(),
                frames: settings.finalFrames,
                textLayers: settings.textLayers?.length
              }
            }));
            exportLog.stage("palette");
            stopTrimPreview();
            state.busy = true;
            state.mode = "exporting";
            exportController = new AbortController();
            state.exportAbortController = exportController;
            updateModeUi();
            setProgress(0);
            setStatus("正在准备选区色彩……");
            const clip = state.clip;
            frameSource = await createExportFrameSource(clip);
            state.exportFrameSource = frameSource;
            let paletteFrames = [];
            const samples = await capturePaletteFrames(
              frameSource,
              createPaletteSampleWindows(settings.frameTimes),
              clip,
              settings,
              { signal: exportController.signal }
            );
            paletteFrames = samples.map((sample) => sample.bitmap);
            pendingPaletteFrames = paletteFrames;
            encodingSession = await createGifEncodingSession({
              ...settings,
              onPhase: (phase) => {
                if (phase === "compressing") {
                  exportLog?.stage("compressing");
                  setProgress(88);
                  setStatus("正在压缩体积……");
                }
              },
              onProgress: (phase, completed, total) => {
                if (phase !== "encoding") return;
                reportExportProgress(phase, completed, total);
              }
            }, {
              sampleFrames: paletteFrames
            });
            paletteFrames = [];
            pendingPaletteFrames = [];
            state.exportEncodingSession = encodingSession;
            if (exportController.signal.aborted) throw new CancelledError();
            if (settings.loopMode === "none") {
              let extractedFrames = 0;
              for await (const decoded of frameSource.framesAt(settings.frameTimes, {
                signal: exportController.signal
              })) {
                await encodingSession.addFrame(
                  decoded.frame,
                  decoded.index,
                  settings.frameDelays[decoded.index]
                );
                extractedFrames += 1;
                reportExportProgress("extracting", extractedFrames, settings.baseFrames);
              }
            } else {
              await encodeLoopFrames(frameSource, encodingSession, settings, {
                signal: exportController.signal,
                onFrame: (completed) => reportExportProgress("extracting", completed, settings.finalFrames)
              });
            }
            if (exportController.signal.aborted) throw new CancelledError();
            setProgress(calculateExportProgress("encoding", 0, settings.baseFrames));
            setStatus("正在并行编码……");
            const blob = await encodingSession.finish();
            if (exportController.signal.aborted) throw new CancelledError();
            updateEstimatedFileSize({ actualBytes: blob.size });
            exportLog?.finish({ bytes: blob.size, frames: settings.finalFrames });
            if (activeSession === exportLog) activeSession = null;
            setProgress(100);
            downloadBlob(blob, fileName);
            setStatus(`已导出并下载 · ${formatFileSize(blob.size)}`, "success");
            if (el.panel.classList.contains("hidden") || settingsSheet.isOpen() || feedbackSheet.isOpen()) {
              showToast(el.status.textContent, "success");
            }
          } catch (error) {
            const canceled = error instanceof CancelledError || Boolean(exportController?.signal.aborted);
            if (canceled) {
              exportLog?.cancelExport();
            } else {
              exportLog?.fail(error, { action: "export" });
              if (activeSession === exportLog) activeSession = null;
            }
            setStatus(friendlyError(error), error instanceof CancelledError ? "" : "error");
          } finally {
            encodingSession?.destroy();
            for (const frame of pendingPaletteFrames) {
              try {
                frame.close();
              } catch (error) {
                debugLog("generateGif", error);
              }
            }
            if (state.exportEncodingSession === encodingSession) state.exportEncodingSession = null;
            if (state.exportAbortController === exportController) state.exportAbortController = null;
            frameSource?.dispose();
            if (state.exportFrameSource === frameSource) state.exportFrameSource = null;
            state.busy = false;
            state.mode = state.clip ? "edit" : "capture";
            updateModeUi();
            if (state.mode === "edit") updateEditorCropBox();
          }
        }
        function cancelExport() {
          if (state.mode !== "exporting" || !state.busy) return;
          state.exportAbortController?.abort();
          setStatus("正在取消导出…");
          state.exportFrameSource?.dispose();
          state.cancelExportPreparation?.();
          state.exportEncodingSession?.cancel(new CancelledError());
        }
        function friendlyError(error) {
          if (error instanceof CancelledError) return "已取消导出。";
          const message = String(error && (error.message || error));
          if (/taint|cross-origin|cross origin|SecurityError/i.test(message)) {
            return "无法读取视频画面，请刷新页面重试。";
          }
          if (/GIF is not defined|编码库/i.test(message)) {
            return "GIF 编码组件加载失败，请刷新页面重试。";
          }
          if (/WebCodecs|媒体解码组件|视频编码无法/i.test(message)) {
            return `${message} 请使用最新版 Chromium，或切换直播画质后重试。`;
          }
          if (/Worker|Content Security Policy|CSP|blob:/i.test(message)) {
            return "编码组件启动失败，请刷新页面重试。";
          }
          return message || "操作失败，请重试。";
        }
        function returnToCaptureStage() {
          if (state.mode !== "edit" || state.busy) return;
          endSession("return_to_capture");
          disposeClip();
          state.mode = "capture";
          el.panel.classList.add("hidden");
          updateModeUi();
          updatePageSelectionUi();
          setStatus("");
        }
        function handleNewRecording() {
          if (state.mode !== "edit" || state.busy) return;
          if (IS_LIVE_PAGE && state.liveCaptureMode === "rewind") {
            endSession("re_rewind");
            void captureLiveRewind();
            return;
          }
          returnToCaptureStage();
        }
        function handlePageRouteChange() {
          const key = currentPageKey();
          if (!state.pageKey) state.pageKey = key;
          else if (state.pageKey !== key) {
            state.routeGeneration += 1;
            if (state.mode !== "recording" && state.mode !== "exporting") {
              endSession("route_change");
              state.pageKey = key;
              disposeClip();
              clearPageSelection({ keepStatus: true });
              state.mode = "capture";
              el.panel.classList.add("hidden");
              updateModeUi();
            }
          }
          invalidateMainVideo();
        }
        function updateLiveRewindTitle(status = null) {
          if (!IS_LIVE_PAGE || !el.liveRewindModeBtn) return;
          const video = getMainVideo();
          liveMediaCollector?.setActiveVideo(video);
          const currentStatus = status || liveMediaCollector?.getStatus(video);
          const seconds = Math.max(0, Number(currentStatus?.duration) || 0);
          el.liveRewindModeBtn.title = state.liveCaptureMode === "rewind" ? `已缓存 ${seconds.toFixed(1)} 秒` : "切换后开始缓存直播画面";
        }
        function scheduleViewportSync(resized = false) {
          state.viewportNeedsResize ||= resized;
          if (state.viewportSyncRaf) return;
          state.viewportSyncRaf = requestAnimationFrame(() => {
            state.viewportSyncRaf = 0;
            const shouldFit = state.viewportNeedsResize;
            state.viewportNeedsResize = false;
            if (shouldFit) keepFloatingUiInViewport();
            updatePageSelectionBoundary();
            updatePageSelectionUi();
            if (!shouldFit) updateEditorCropBox();
          });
        }
        function handleExportInputChange(event) {
          saveExportPreference(event?.currentTarget);
          if (state.mode === "edit" && state.clip) {
            if ([el.loopModeSelect, el.fpsSelect, el.speedSelect].includes(event?.currentTarget) && state.previewSettingsKey !== loopPreviewSettingsKey()) {
              const playing = isTrimPreviewPlaying();
              stopTrimPreview();
              state.previewSettingsKey = loopPreviewSettingsKey();
              if (normalizeLoopMode(el.loopModeSelect.value) !== "none") void startLoopPreview(playing);
              else {
                el.clipVideo.currentTime = state.trimStart;
                if (playing) void previewTrimmedClip({ startAt: state.trimStart });
              }
            }
            if (state.trimPreviewCleanup && el.speedSelect) {
              el.clipVideo.playbackRate = Math.max(0.1, Number(el.speedSelect.value) || 1);
            }
            renderExportPreviewFrame();
          }
          updateEstimatedFileSize();
        }
        const videoObserver = new MutationObserver((records) => {
          const changed = records.some((record) => {
            if (record.type === "attributes") {
              return record.target instanceof HTMLVideoElement || record.target instanceof HTMLSourceElement;
            }
            return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof HTMLVideoElement || node instanceof HTMLIFrameElement || node.querySelector?.("video, iframe"));
          });
          if (changed) invalidateMainVideo();
        });
        const handleVideoIdentityChange = (event) => {
          if (event.target instanceof HTMLVideoElement) invalidateMainVideo();
        };
        el.launcher.addEventListener("pointerdown", handleLauncherPointerDown);
        el.launcher.addEventListener("pointermove", handleLauncherPointerMove);
        el.launcher.addEventListener("pointerup", (event) => finishLauncherPointer(event, false));
        el.launcher.addEventListener("pointercancel", (event) => finishLauncherPointer(event, true));
        el.launcher.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleLauncherAction();
          }
        });
        el.shortcutInput.addEventListener("focus", beginShortcutRecording);
        el.shortcutInput.addEventListener("click", beginShortcutRecording);
        el.shortcutInput.addEventListener("blur", endShortcutRecording);
        el.shortcutInput.addEventListener("keydown", handleShortcutInputKeyDown);
        el.header.addEventListener("pointerdown", handlePanelHeaderPointerDown);
        el.header.addEventListener("pointermove", handlePanelHeaderPointerMove);
        el.header.addEventListener("pointerup", finishPanelHeaderDrag);
        el.header.addEventListener("pointercancel", finishPanelHeaderDrag);
        el.panelResizeHandles.forEach((handle) => {
          handle.addEventListener("pointerdown", handlePanelResizePointerDown);
          handle.addEventListener("pointermove", handlePanelResizePointerMove);
          handle.addEventListener("pointerup", (event) => finishPanelResize(event, false));
          handle.addEventListener("pointercancel", (event) => finishPanelResize(event, true));
          handle.addEventListener("keydown", handlePanelResizeKeyDown);
        });
        el.closeBtn.addEventListener("click", closePanel);
        const savedTheme = readPrefs().theme;
        el.themeSelect.value = hasSelectValue(el.themeSelect, savedTheme) ? savedTheme : "system";
        syncSegmentedSelect(el.themeSelect);
        const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
        function applyTheme() {
          const choice = el.themeSelect.value;
          host.dataset.theme = choice === "system" ? systemDark.matches ? "dark" : "light" : choice;
        }
        applyTheme();
        systemDark.addEventListener("change", applyTheme);
        el.themeSelect.addEventListener("change", () => {
          applyTheme();
          writePrefs({ theme: el.themeSelect.value });
        });
        bindTabs(el.settingsTabs);
        let settingsSheet = null;
        let feedbackSheet = null;
        const feedbackForm = bindFeedbackForm({
          form: el.feedbackSheet,
          limit: FEEDBACK_LIMIT,
          send: (kind, message) => diagnostics.feedback(kind, message, diagnosticDetails()),
          onSent: (label) => {
            feedbackSheet?.close();
            showToast(`${label}已发送，谢谢！`, "success");
          }
        });
        settingsSheet = bindSheet(el.settingsSheet, {
          openers: [el.settingsBtn],
          closers: [el.settingsCloseBtn],
          onOpen: () => feedbackSheet?.close()
        });
        feedbackSheet = bindSheet(el.feedbackSheet, {
          openers: [el.feedbackBtn],
          closers: [el.feedbackCloseBtn],
          onOpen: () => {
            settingsSheet?.close();
            feedbackForm.reset();
            feedbackForm.focus();
          }
        });
        closePanelSheets = () => {
          settingsSheet?.close();
          feedbackSheet?.close();
        };
        el.feedbackBtn.classList.toggle("hidden", !diagnostics.canFeedback);
        el.selectionRecordBtn.addEventListener("click", startRecording);
        el.selectionReselectBtn.addEventListener("click", beginPageSelection);
        el.selectionClearBtn.addEventListener("click", () => clearPageSelection());
        el.pageSelectCancel.addEventListener("click", (event) => {
          event.stopPropagation();
          finishPageSelection();
        });
        el.pageSelectOverlay.addEventListener("pointerdown", handlePageSelectPointerDown);
        el.pageSelectOverlay.addEventListener("pointermove", handlePageSelectPointerMove);
        el.pageSelectOverlay.addEventListener("pointerup", handlePageSelectPointerUp);
        el.pageSelectOverlay.addEventListener("pointercancel", () => {
          pageSelectMoveScheduler.cancel();
          const session = state.pageSelectionSession;
          if (session) session.drag = null;
          el.pageSelectBox.style.display = "none";
        });
        el.pageSelectionMarker.addEventListener("pointerdown", handlePageMarkerPointerDown);
        el.pageSelectionMarker.addEventListener("pointermove", handlePageMarkerPointerMove);
        el.pageSelectionMarker.addEventListener("pointerup", finishPageMarkerAdjustment);
        el.pageSelectionMarker.addEventListener("pointercancel", finishPageMarkerAdjustment);
        el.editorCropBox.addEventListener("pointerdown", handleEditorCropPointerDown);
        el.editorCropBox.addEventListener("pointermove", handleEditorCropPointerMove);
        el.editorCropBox.addEventListener("pointerup", finishEditorCropAdjustment);
        el.editorCropBox.addEventListener("pointercancel", finishEditorCropAdjustment);
        el.timelineTrack.addEventListener("pointerdown", handleTimelinePointerDown);
        el.timelineTrack.addEventListener("pointermove", handleTimelinePointerMove);
        el.timelineTrack.addEventListener("pointerup", finishTimelineDrag);
        el.timelineTrack.addEventListener("pointercancel", finishTimelineDrag);
        el.previewTrimBtn.addEventListener("click", previewTrimmedClip);
        el.liveRewindModeBtn.addEventListener("click", () => setLiveCaptureMode("rewind"));
        el.liveForwardModeBtn.addEventListener("click", () => setLiveCaptureMode("forward"));
        el.aspectSquareBtn.addEventListener("click", () => setAspectSquare(true));
        el.aspectFreeBtn.addEventListener("click", () => setAspectSquare(false));
        el.editorScreenshotBtn.addEventListener("click", captureEditorScreenshot);
        el.addTextBtn.addEventListener("click", addTextLayer);
        el.textLayerTabs.addEventListener("click", (event) => {
          const remove = event.target.closest?.("[data-delete-text-id]");
          if (remove?.dataset?.deleteTextId) {
            event.preventDefault();
            event.stopPropagation();
            deleteTextLayerById(remove.dataset.deleteTextId);
            return;
          }
          const button = event.target.closest?.("[data-text-id]");
          if (button?.dataset?.textId) selectTextLayer(button.dataset.textId);
        });
        [el.captionText, el.fontScale, el.textColor, el.strokeColor, el.strokeScale].forEach((input) => {
          if (input.tagName === "SELECT") {
            input.addEventListener("change", updateActiveTextLayerFromControls);
          } else {
            input.addEventListener("input", updateActiveTextLayerFromControls);
            input.addEventListener("change", updateActiveTextLayerFromControls);
          }
        });
        el.textColorSwatches.forEach((button) => {
          button.addEventListener("click", () => {
            el.textColor.value = button.dataset.textColor;
            pickers.syncColors();
            updateActiveTextLayerFromControls();
          });
        });
        el.captionLayer.addEventListener("pointerdown", handleTextLayerPointerDown);
        el.captionLayer.addEventListener("pointermove", handleTextLayerPointerMove);
        el.captionLayer.addEventListener("pointerup", finishTextLayerDrag);
        el.captionLayer.addEventListener("pointercancel", finishTextLayerDrag);
        el.clipVideo.addEventListener("timeupdate", updateTimelinePlayhead);
        el.clipVideo.addEventListener("timeupdate", () => {
          if (state.timelineDrag) return;
          renderExportPreviewFrame();
        });
        el.clipVideo.addEventListener("loadeddata", () => {
          fitCropIntoPreview();
          updateEditorCropBox();
          updateTimelinePlayhead();
          renderExportPreviewFrame();
          updateEstimatedFileSize();
        });
        el.clipVideo.addEventListener("resize", () => {
          fitCropIntoPreview();
          updateEditorCropBox();
        });
        el.scrubVideo.addEventListener("loadeddata", () => renderExportPreviewFrame());
        el.newRecordingBtn.addEventListener("click", handleNewRecording);
        el.generateBtn.addEventListener("click", generateGif);
        el.cancelExportBtn.addEventListener("click", cancelExport);
        $$(".export-input").forEach((input) => {
          if (input.tagName === "SELECT") {
            input.addEventListener("change", handleExportInputChange);
          } else {
            input.addEventListener("input", handleExportInputChange);
            input.addEventListener("change", handleExportInputChange);
          }
        });
        document.addEventListener("visibilitychange", updateLoopPreviewClock);
        document.addEventListener("keydown", handleGlobalShortcutKeyDown, true);
        document.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            if (state.pageSelectionSession) {
              event.preventDefault();
              finishPageSelection();
              return;
            }
            if (state.pageAdjustSession) {
              event.preventDefault();
              state.pageAdjustSession = null;
              updatePageSelectionUi();
              return;
            }
          }
        }, true);
        window.addEventListener("resize", () => scheduleViewportSync(true));
        window.addEventListener("scroll", () => scheduleViewportSync(false), true);
        window.addEventListener("pagehide", () => endSession("page_hide"));
        window.addEventListener("beforeunload", () => {
          endSession("page_unload");
          discardEditorBackgroundIntent();
          clearEditorViewportAnimation();
          stopTimelineRefit();
          if (state.viewportSyncRaf) cancelAnimationFrame(state.viewportSyncRaf);
          if (state.panelLayoutRaf) cancelAnimationFrame(state.panelLayoutRaf);
          cancelEditorPreviewRender();
          stopTrimPreview();
          releaseTimelineThumbnails();
          state.recording?.destroy?.();
          cleanupRecordingResources(state.recording);
          state.exportAbortController?.abort();
          state.exportEncodingSession?.destroy();
          state.exportFrameSource?.dispose();
          state.cancelExportPreparation?.();
          if (state.clip?.attachments) {
            for (const video of [...state.clip.attachments.keys()]) cleanupClipAttachment(state.clip, video);
          }
          if (state.clip?.url) URL.revokeObjectURL(state.clip.url);
          liveMediaCollector?.dispose();
          videoObserver.disconnect();
          document.removeEventListener("loadedmetadata", handleVideoIdentityChange, true);
          document.removeEventListener("emptied", handleVideoIdentityChange, true);
          pageWindow.navigation?.removeEventListener("currententrychange", handlePageRouteChange);
          pageWindow.removeEventListener("popstate", handlePageRouteChange);
          pageWindow.removeEventListener("hashchange", handlePageRouteChange);
        });
        bindVersionButton({
          button: $("#versionBtn"),
          version: define_SCRIPT_METADATA_default.version,
          updateUrl: define_SCRIPT_METADATA_default.updateURL,
          downloadUrl: define_SCRIPT_METADATA_default.downloadURL,
          request: (options) => GM_xmlhttpRequest(options),
          openTab: (url, options) => GM_openInTab(url, options)
        });
        restoreExportPreferences();
        restoreShortcutPreference();
        renderShortcutSetting();
        bindScreenshotShortcut({
          input: $("#screenshotShortcutInput"),
          shortcut: screenshotShortcut,
          format: formatShortcut,
          onConflict: () => showToast("快捷键已被占用", "error")
        });
        state.preferredPanelGeometry = readSavedPanelGeometry();
        liveMediaCollector?.setEnabled(state.liveCaptureMode === "rewind");
        liveMediaCollector?.setStatusListener((status) => updateLiveRewindTitle(status));
        liveMediaCollector?.setFrameReadyListener?.(invalidateMainVideo);
        liveMediaCollector?.setRecordingCompleteListener?.((message) => {
          const recording = state.recording;
          if (!recording?.remote || recording.id !== message.recordingId) return;
          if (message.error) {
            recording.error = new Error(message.error);
          } else if (message.result) {
            recording.chunks = [new Uint8Array(message.result.bytes || 0)];
            recording.mimeType = message.result.mimeType || recording.mimeType;
            recording.measuredDuration = Number(message.result.measuredDuration) || 0;
            recording.sourceEnd = Number(message.result.sourceEnd) || 0;
            recording.captureWidth = Number(message.result.captureWidth) || recording.captureWidth;
            recording.captureHeight = Number(message.result.captureHeight) || recording.captureHeight;
            recording.liveWallClockStartMs = Number(message.result.liveWallClockStartMs) || recording.liveWallClockStartMs;
            recording.liveIdentity = message.result.liveIdentity || recording.liveIdentity;
            recording.stopReason = message.result.stopReason || recording.stopReason;
          }
          void finalizeRecording(recording);
        });
        restoreLauncherPosition();
        renderTextLayerTabs();
        renderTextLayers();
        videoObserver.observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["src"]
        });
        document.addEventListener("loadedmetadata", handleVideoIdentityChange, true);
        document.addEventListener("emptied", handleVideoIdentityChange, true);
        pageWindow.navigation?.addEventListener("currententrychange", handlePageRouteChange);
        pageWindow.addEventListener("popstate", handlePageRouteChange);
        pageWindow.addEventListener("hashchange", handlePageRouteChange);
        updateModeUi();
        handlePageRouteChange();
      }
      if (document.documentElement && document.body) startApp();
      else document.addEventListener("DOMContentLoaded", startApp, { once: true });
    }
  });
  require_main();
})();
