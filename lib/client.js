/**
 * dsh-arkcodingplan-usage client half — compact Coding Plan quota indicator beside
 * the conversation model selector.
 *
 * The compact state shows the 5-hour window only; clicking it opens the panel
 * with the 5-hour, weekly and monthly windows.
 */
window.__ModuleLoader__.load({
	id: "dsh-arkcodingplan-usage",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		const react = require("react");
		const createElement = react.createElement;

		const inject = ["slots"];
		const POLL_MS = 15000;
		const TICK_MS = 15000;
		const WINDOW_ROWS = [
			{ key: "5h", label: "近 5 小时" },
			{ key: "week", label: "近一周" },
			{ key: "month", label: "近一个月" },
		];
		// Only models routed to the Ark Coding Plan consume this quota.
		// arkcoding is the profile provider; arkcli-coding-plan is the route
		// written by `arkcli helper`.
		const ARK_CODING_PROVIDERS = ["arkcoding", "arkcli-coding-plan"];

		const css = [
			// === inline quota cell (70×28, aligned with the composer) ===
			".aku_inline_host{display:inline-flex;position:relative;flex:none;align-items:center;height:28px;margin:0 2px;z-index:1}",
			".aku_inline{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;width:70px;min-height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#8b93a1);cursor:pointer;font:inherit;line-height:1;user-select:none;transition:background .14s ease,opacity .14s ease,transform .14s ease}",
			".aku_inline:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}",
			".aku_inline:focus-visible{outline:none;box-shadow:0 0 0 2px var(--dsw-alias-border-l3,#8ea3ff)}",
			".aku_inline:active{transform:scale(.98)}",
			".aku_inline[data-busy=true]{background:color-mix(in srgb,#818cf8 12%,transparent)}",
			".aku_inline_rows{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:70px}",
			".aku_inline_line{display:inline-flex;align-items:center;gap:4px;width:70px;height:6px}",
			".aku_inline_label{display:inline-block;width:18px;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px;font-weight:600;line-height:10px;text-align:right;letter-spacing:.01em}",
			".aku_inline_track{display:block;width:48px;height:6px;border-radius:999px;background:var(--dsw-alias-border-l2,rgba(128,128,128,.28));overflow:hidden}",
			".aku_inline_fill{display:block;height:100%;min-width:0;border-radius:inherit;transition:width .45s cubic-bezier(.3,.7,.4,1),background-color .2s ease}",
			".aku_inline_fill.ok{background:var(--dsw-alias-state-success-primary,#22c55e)}",
			".aku_inline_fill.warn{background:var(--dsw-alias-state-warn-primary,#f59e0b)}",
			".aku_inline_fill.danger{background:var(--dsw-alias-state-error-primary,#ef4444)}",
			".aku_inline_fill.muted{background:var(--dsw-alias-label-tertiary,#64748b);opacity:.55}",
			".aku_inline_fill.loading{width:55%;background:linear-gradient(90deg,#7c8cff,#a5b4fc,#7c8cff);background-size:200% 100%;animation:aku_inline_loading 1.4s ease-in-out infinite}",
			"@keyframes aku_inline_loading{0%{background-position:100% 0;opacity:.42}50%{opacity:.9}100%{background-position:0 0;opacity:.42}}",

			// === detail panel ===
			".aku_inline_tip{pointer-events:auto;position:absolute;right:0;bottom:calc(100% + 7px);width:296px;box-sizing:border-box;padding:12px 13px 10px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,#fff) 18%,transparent);border-radius:13px;background:var(--dsw-alias-bg-overlay,#16181d);color:var(--dsw-alias-label-primary,#e8eaed);box-shadow:0 14px 34px rgba(0,0,0,.28);z-index:1000;line-height:1.35}",
			".aku_inline_tip_head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px}",
			".aku_inline_tip_title{font-size:12px;font-weight:700;letter-spacing:-.01em}",
			".aku_inline_tip_sub{margin-top:2px;color:var(--dsw-alias-label-secondary,#8b93a1);font-size:10px}",
			".aku_inline_refresh{appearance:none;-webkit-appearance:none;flex:none;padding:2px 6px;margin:-2px -4px 0 0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary,#8b93a1);cursor:pointer;font:inherit;font-size:10px;line-height:1.3;white-space:nowrap}",
			".aku_inline_refresh:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12));color:var(--dsw-alias-label-primary,#e8eaed)}",
			".aku_inline_refresh:focus-visible{outline:none;box-shadow:0 0 0 2px var(--dsw-alias-border-l3,#8ea3ff)}",
			".aku_inline_refresh:disabled{cursor:default;opacity:.7}",
			".aku_inline_tip_error{margin:0 0 8px;padding:6px 8px;border-radius:8px;background:color-mix(in srgb,#f43f5e 13%,transparent);color:#fda4af;font-size:10px;line-height:1.45}",
			".aku_inline_tip_empty{padding:8px 2px;color:var(--dsw-alias-label-secondary,#8b93a1);font-size:10px;text-align:center}",
			".aku_inline_account{margin-top:7px;padding:8px 9px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 7%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,#fff) 9%,transparent)}",
			".aku_inline_account:first-of-type{margin-top:0}",
			".aku_inline_account_head{display:flex;align-items:center;gap:6px;margin-bottom:6px}",
			".aku_inline_chip{padding:2px 6px;border-radius:999px;background:color-mix(in srgb,#818cf8 16%,transparent);color:#a5b4fc;font-size:9px;font-weight:700}",
			".aku_inline_account_name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;font-weight:650}",
			".aku_inline_stale{margin-left:auto;color:#fbbf24;font-size:9px;white-space:nowrap}",
			".aku_inline_metric{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:4px;color:var(--dsw-alias-label-secondary,#8b93a1);font-size:10px}",
			".aku_inline_metric:first-of-type{margin-top:0}",
			".aku_inline_metric b{color:var(--dsw-alias-label-primary,#f4f6f9);font-size:10px;font-weight:700;font-variant-numeric:tabular-nums}",
			".aku_inline_hint{margin-top:8px;padding-top:7px;border-top:1px dashed color-mix(in srgb,var(--dsw-alias-border-l1,#fff) 14%,transparent);color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9.5px;line-height:1.45}",
		].join("");

		if (typeof document !== "undefined") {
			const existing = document.querySelector('style[data-plugin-css="dsh-arkcodingplan-usage"]');
			if (existing) {
				existing.textContent = css;
			} else {
				const tag = document.createElement("style");
				tag.dataset.plugin = "dsh-arkcodingplan-usage";
				tag.dataset.pluginCss = "dsh-arkcodingplan-usage";
				tag.textContent = css;
				document.head.appendChild(tag);
			}
		}

		function api(path, options) {
			return fetch("/arkcodingplan-usage/api" + path, {
				headers: { "Content-Type": "application/json" },
				...options,
			}).then(async (resp) => ({
				ok: resp.ok,
				status: resp.status,
				body: await resp.json().catch(() => ({})),
			}));
		}

		function toneOf(percent) {
			if (typeof percent !== "number" || Number.isNaN(percent)) return "muted";
			if (percent < 20) return "danger";
			if (percent < 50) return "warn";
			return "ok";
		}

		function formatPercent(percent) {
			if (typeof percent !== "number" || Number.isNaN(percent)) return "—";
			return Math.round(percent) + "%";
		}

		function parseReset(resetAt) {
			if (!resetAt) return undefined;
			const ms = Date.parse(resetAt);
			return Number.isNaN(ms) ? undefined : ms;
		}

		function formatCountdown(resetAt) {
			const endAt = parseReset(resetAt);
			if (!endAt) return "";
			const remain = endAt - Date.now();
			if (remain <= 0) return "已重置";
			const totalMin = Math.floor(remain / 60000);
			const days = Math.floor(totalMin / (60 * 24));
			const hours = Math.floor((totalMin % (60 * 24)) / 60);
			const mins = totalMin % 60;
			if (days > 0) return days + "天" + hours + "小时";
			if (hours > 0) return hours + "小时" + mins + "分";
			if (mins > 0) return mins + "分";
			return Math.max(1, Math.floor(remain / 1000)) + "秒";
		}

		function formatFetchedAt(ts) {
			if (!ts) return "";
			try {
				return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
			} catch {
				return "";
			}
		}

		function planName(data) {
			if (!data) return "Coding Plan";
			if (data.edition === "personal") return "个人版";
			if (data.edition === "team") return "团队版";
			return data.edition || "Coding Plan";
		}

		function planSubtitle(data) {
			if (!data) return "Coding Plan";
			const parts = [planName(data)];
			if (data.profile) parts.push(data.profile);
			return parts.join(" · ");
		}

		function useUsage(enabled) {
			const [data, setData] = react.useState(null);
			const [busy, setBusy] = react.useState(false);
			const [requestError, setRequestError] = react.useState(null);
			const [tick, setTick] = react.useState(0);
			const requestSeq = react.useRef(0);

			const load = react.useCallback((force) => {
				if (!enabled) return Promise.resolve();
				const seq = ++requestSeq.current;
				if (force) setBusy(true);
				return api(force ? "/refresh" : "/status", force ? { method: "POST" } : undefined)
					.then((response) => {
						if (seq !== requestSeq.current || !enabled) return;
						if (response.body && typeof response.body === "object") setData(response.body);
						if (response.ok) {
							setRequestError(null);
						} else {
							const bodyError = response.body && response.body.error;
							setRequestError(typeof bodyError === "string" && bodyError
								? bodyError
								: "用量服务请求失败（HTTP " + response.status + "）");
						}
					})
					.catch((error) => {
						if (seq !== requestSeq.current || !enabled) return;
						setRequestError("无法连接用量服务：" + (error && error.message ? error.message : "网络错误"));
					})
					.finally(() => {
						if (seq === requestSeq.current && force) setBusy(false);
					});
			}, [enabled]);

			react.useEffect(() => {
				++requestSeq.current;
				if (!enabled) {
					setData(null);
					setBusy(false);
					setRequestError(null);
					return undefined;
				}
				load(false);
				return () => { ++requestSeq.current; };
			}, [enabled, load]);

			react.useEffect(() => {
				if (!enabled) return undefined;
				const id = setInterval(() => load(false), POLL_MS);
				return () => clearInterval(id);
			}, [enabled, load]);

			react.useEffect(() => {
				if (!enabled) return undefined;
				const id = setInterval(() => setTick((value) => value + 1), TICK_MS);
				return () => clearInterval(id);
			}, [enabled]);

			return { data, busy, load, tick, requestError };
		}

		function CompactQuotaLine(props) {
			const percent = typeof props.percent === "number" && !Number.isNaN(props.percent)
				? Math.max(0, Math.min(100, props.percent))
				: undefined;
			const tone = props.loading || percent === undefined ? "muted" : toneOf(percent);
			const fillClass = "aku_inline_fill " + (props.loading ? "loading" : tone);
			const width = props.loading ? undefined : (percent === undefined ? "0%" : percent + "%");
			return createElement("span", { className: "aku_inline_line", "aria-hidden": "true" },
				createElement("span", { className: "aku_inline_label" }, props.label),
				createElement("span", { className: "aku_inline_track" },
					createElement("span", { className: fillClass, style: width === undefined ? undefined : { width } }),
				),
			);
		}

		function detailMetric(key, label, period) {
			const remaining = period && typeof period.remainingPercent === "number" ? period.remainingPercent : undefined;
			const reset = period ? formatCountdown(period.resetAt) : "";
			const value = typeof remaining === "number" ? "剩余 " + formatPercent(remaining) : "—";
			return createElement("div", { className: "aku_inline_metric", key, "data-ark-metric": key },
				createElement("span", null, label + (reset ? " · " + reset : "")),
				createElement("b", null, value),
			);
		}

		function DetailPanel(props) {
			const data = props.data;
			const periods = props.periods;
			const error = props.error || (data && data.error);
			const loading = !data && !error;
			return createElement("div", {
				className: "aku_inline_tip",
				role: "dialog",
				id: props.id,
				"aria-label": "火山方舟 Coding Plan 用量",
			},
				createElement("div", { className: "aku_inline_tip_head" },
					createElement("div", null,
						createElement("div", { className: "aku_inline_tip_title" }, "火山方舟 Coding Plan"),
						createElement("div", { className: "aku_inline_tip_sub" }, planSubtitle(data)),
					),
					createElement("button", {
						type: "button",
						className: "aku_inline_refresh",
						disabled: props.busy || loading,
						title: "立即刷新",
						onClick: props.onRefresh,
					}, props.busy ? "刷新中…" : (loading ? "读取中…" : (data && data.fetchedAt ? "更新于 " + formatFetchedAt(data.fetchedAt) + " ↻" : "刷新 ↻"))),
				),
				error ? createElement("div", { className: "aku_inline_tip_error" }, error) : null,
				loading
					? createElement("div", { className: "aku_inline_tip_empty" }, "正在读取用量…")
					: !data
						? createElement("div", { className: "aku_inline_tip_empty" }, "暂时无法读取用量，请稍后重试")
						: createElement("div", { className: "aku_inline_account" },
						createElement("div", { className: "aku_inline_account_head" },
							createElement("span", { className: "aku_inline_chip" }, "Coding Plan"),
							createElement("span", { className: "aku_inline_account_name" }, planName(data)),
							data.stale ? createElement("span", { className: "aku_inline_stale" }, "可能过期") : null,
						),
						WINDOW_ROWS.map((row) => {
							const period = periods.find((candidate) => candidate && (candidate.key === row.key || candidate.label === row.key));
							return detailMetric(row.key, row.label, period);
						}),
					),
				createElement("div", { className: "aku_inline_hint" }, "点击空白处关闭 · 右上角可刷新 · 数据来自 Ark CLI"),
			);
		}

		function ArkUsageIndicator(props) {
			const directory = props.directory;
			const directoryState = react.useSyncExternalStore(
				(listener) => directory.subscribe(listener),
				() => directory.getSnapshot(),
				() => directory.getSnapshot(),
			);
			const current = directoryState && directoryState.current;
			const enabled = Boolean(directoryState && directoryState.status === "ready" && current && ARK_CODING_PROVIDERS.includes(current.provider));
			const { data, busy, load, tick, requestError } = useUsage(enabled);
			void tick;
			const [open, setOpen] = react.useState(false);
			const hostRef = react.useRef(null);
			const tooltipId = react.useId();

			react.useEffect(() => {
				if (!enabled) setOpen(false);
			}, [enabled]);

			react.useEffect(() => {
				if (!open || !enabled) return undefined;
				const onDocDown = (event) => {
					const host = hostRef.current;
					if (host && event.target instanceof Node && !host.contains(event.target)) setOpen(false);
				};
				const onKey = (event) => {
					if (event.key === "Escape") setOpen(false);
				};
				document.addEventListener("mousedown", onDocDown, true);
				document.addEventListener("keydown", onKey);
				return () => {
					document.removeEventListener("mousedown", onDocDown, true);
					document.removeEventListener("keydown", onKey);
				};
			}, [open, enabled]);

			if (!enabled) return null;

			const periods = data && Array.isArray(data.periods) ? data.periods : [];
			const session = periods.find((item) => item && item.key === "5h") ?? periods.find((item) => item && item.label === "session");
			const error = requestError || (data && data.error) || null;
			const loading = !data && !error;
			const remaining = session && typeof session.remainingPercent === "number" ? session.remainingPercent : undefined;
			const summary = loading
				? "火山方舟 Coding Plan 用量读取中"
				: error && remaining === undefined
					? "火山方舟 Coding Plan 用量异常：" + error
					: "火山方舟 Coding Plan：近 5 小时剩余 " + formatPercent(remaining) + "，点击查看近 5 小时、近一周、近一个月用量";

			return createElement("span", {
				className: "aku_inline_host",
				ref: hostRef,
				"data-ark-usage": "true",
			},
				createElement("button", {
					type: "button",
					className: "aku_inline",
					"aria-label": summary,
					"aria-busy": busy || loading ? "true" : "false",
					"aria-expanded": open ? "true" : "false",
					"aria-controls": open ? tooltipId : undefined,
					"aria-describedby": open ? tooltipId : undefined,
					"data-busy": busy ? "true" : undefined,
					onClick: () => setOpen((value) => !value),
				},
					createElement("span", { className: "aku_inline_rows" },
						createElement(CompactQuotaLine, { label: "5h", percent: remaining, loading }),
					),
				),
				open ? createElement(DetailPanel, {
					id: tooltipId,
					data,
					periods,
					error,
					busy,
					onRefresh: () => { void load(true); },
				}) : null,
			);
		}

		function apply(ctx) {
			if (!ctx || typeof ctx.inject !== "function") return;
			ctx.inject(["slots", "modelDirectories"], (scope) => {
				if (!scope || !scope.slots || !scope.modelDirectories) return;
				scope.slots.inject("conversation.input.right", () => scope.slots.register({
					name: "conversation.input.right",
					id: "arkcodingplan-usage",
					order: 31,
					label: "Ark Coding Plan",
					inject: (sessionId) => ({
						directory: scope.modelDirectories.directoryFor(sessionId).store,
					}),
				}, ArkUsageIndicator));
			});
		}

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	},
});
