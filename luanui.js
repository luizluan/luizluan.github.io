// LuanUI, MIT license: https://github.com/luanui/luanui
// packages/webcomponent/dist/core/element.js
function Q(e, t, n) {
	n == null || n === !1 ? e.removeAttribute(t) : e.setAttribute(t, n === !0 ? "" : String(n));
}
function rr(e, t) {
	for (let n of t) if (Object.prototype.hasOwnProperty.call(e, n)) {
		let t = e[n];
		delete e[n], e[n] = t;
	}
}
function e(e, t, n) {
	if (customElements.get(e)) return;
	let r = {};
	for (let e of n) Object.defineProperty(t.prototype, e, {
		configurable: !0,
		get() {
			return this.props[e];
		},
		set(t) {
			this.props[e] = t, this.isConnected && this.update();
		}
	}), /^on[A-Z]/.test(e) || (r[e.toLowerCase()] = e, r[e.replace(/[A-Z]/g, "-$&").toLowerCase()] = e);
	Object.defineProperty(t, "observedAttributes", { value: Object.keys(r) }), t.prototype.attributeChangedCallback = function(e, t, n) {
		this[r[e]] = n;
	}, customElements.define(e, t);
}
// packages/webcomponent/dist/core/calendar-date.js
function $(e, t, n) {
	let r = [
		31,
		e % 4 == 0 && (e % 100 != 0 || e % 400 == 0) ? 29 : 28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	];
	return e >= 1 && e <= 9999 && n >= 1 && n <= r[t - 1];
}
function i(e) {
	let t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(e));
	return !t || !$(+t[1], +t[2], +t[3]) ? null : {
		year: +t[1],
		month: +t[2],
		day: +t[3]
	};
}
var a = (e, t) => String(e).padStart(t, "0");
function o(e) {
	return a(e.year, 4) + "-" + a(e.month, 2) + "-" + a(e.day, 2);
}
// packages/webcomponent/dist/core/codec.js
var s = "UTC";
function c(e, t, n = s) {
	if (e == null || e === "") return "";
	if (!t) return typeof e == "string" ? e : "?";
	let r = t.read(e, n);
	return r ? o(r) : "?";
}
function l(e, t, n = s) {
	return e ? t ? t.write(i(e), n) : e : null;
}
function u(e, t) {
	return typeof e == "string" || typeof e == "number" ? String(e) : t;
}
function d(e) {
	return e == null ? "" : typeof e == "object" ? JSON.stringify(e) : String(e);
}
// packages/webcomponent/dist/core/format.js
var f = /^(dd|MM|yyyy|yy)([^\p{L}\p{N}]*)(dd|MM|yyyy|yy)([^\p{L}\p{N}]*)(dd|MM|yyyy|yy)$/u;
function p(e, t) {
	let n = f.exec(e) || [], r = [
		1,
		3,
		5
	].map((e) => {
		let t = n[e] || "";
		return {
			kind: t[0],
			size: t.length,
			after: n[e + 1] || ""
		};
	});
	if (new Set(r.map((e) => e.kind)).size < 3) throw Error(`luanui: invalid date format "${e}"`);
	if (!t && r.some((e) => e.kind === "y" && e.size === 2)) throw Error(`luanui: the date format "${e}" needs resolveYear`);
	return r;
}
function m(e) {
	let t = {
		day: "dd",
		month: "MM",
		year: "yyyy"
	};
	return new Intl.DateTimeFormat(e, {
		calendar: "gregory",
		day: "2-digit",
		month: "2-digit",
		year: "numeric"
	}).formatToParts(0).map((e) => t[e.type] || e.value.replace(/[\p{L}\p{N}\p{Cf}]/gu, "")).join("").replace(/^[^dMy]+|[^dMy]+$/g, "");
}
function h(e, t) {
	let n = 0;
	return t.map((t) => {
		let r = (t.kind === "a" ? /^([AP]M)?/ : /^\d*/).exec(e.slice(n, n + t.size))[0];
		return n += r.length, e.startsWith(t.after, n) && (n += t.after.length), r;
	});
}
function g(e, t) {
	return t.map((t) => a(e[t.kind], t.size).slice(-t.size) + t.after).join("");
}
var _ = (e, t) => g({
	d: e.day,
	M: e.month,
	y: e.year
}, t), 
// packages/webcomponent/dist/core/zone.js
v = (e, t, n, r = 0, i = 0, a = 0) => new Date(Date.UTC(2e3, 0, 1, r, i, a)).setUTCFullYear(e, t - 1, n);
function y(e, t) {
	let n = {};
	return new Intl.DateTimeFormat("en-US", {
		timeZone: t === "local" ? void 0 : t,
		hourCycle: "h23",
		era: "short",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric"
	}).formatToParts(e).forEach((e) => n[e.type] = e.value), {
		year: n.era === "BC" ? 1 - n.year : +n.year,
		month: +n.month,
		day: +n.day,
		hour: +n.hour,
		minute: +n.minute,
		second: +n.second
	};
}
function b(e, t) {
	let n = y(e, t);
	return v(n.year, n.month, n.day, n.hour, n.minute, n.second) - Math.floor(e / 1e3) * 1e3;
}
var ee = (e, t) => Math.round(b(e, t) / 6e4);
function x(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o, second: s } = e, c = v(n, r, i, a, o, s), l = [-1, 1].map((e) => c - b(c + e * 864e5, t)).filter((e) => {
		let n = y(e, t);
		return v(n.year, n.month, n.day, n.hour, n.minute, n.second) === c;
	});
	return [...new Set(l)].sort((e, t) => e - t);
}
// packages/webcomponent/dist/core/date-time.js
var te = /(yyyy|yy|dd|MM|HH|hh|mm|ss|a)([^\p{L}\p{N}]*)/gu, ne = /^(?=.*d)(?=.*M)(?=.*y)[dMy]{3}(Hm|Hms|hma|hmsa)$/;
function S(e, t) {
	let n = [...e.matchAll(te)], r = n.map(([, e, t]) => ({
		kind: e[0],
		size: e === "a" ? 2 : e.length,
		after: t
	}));
	if (n.map(([e]) => e).join("") !== e || !ne.test(r.map((e) => e.kind).join(""))) throw Error(`luanui: invalid date and time format "${e}"`);
	if (!t && r.some((e) => e.kind === "y" && e.size === 2)) throw Error(`luanui: the date format "${e}" needs resolveYear`);
	return r;
}
function C(e, t) {
	let { year: n, month: r, day: i, hour: o, minute: s, second: c } = y(e, t), l = [
		o,
		s,
		c
	].map((e) => a(e, 2)).join(":");
	return `${a(n, 4)}-${a(r, 2)}-${a(i, 2)}T${l}`;
}
function re(e, t) {
	let [n, r, i, a, o, s] = e.split(/\D/).map(Number), c = a < 12 ? "AM" : "PM";
	return g({
		y: n,
		M: r,
		d: i,
		H: a,
		h: a % 12 || 12,
		m: o,
		s,
		a: c
	}, t);
}
var ie = /^\s*(\d{4}-\d\d-\d\d)[T ]([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?\s*(Z|([+-])(\d\d):?(\d\d))?\s*$/;
function w(e, t) {
	let n = ie.exec(String(e)), r = n && i(n[1]);
	if (!r) return null;
	let [, , a, o, s = 0, c, l, u = 0, d = 0] = n, f = {
		...r,
		hour: +a,
		minute: +o,
		second: +s
	};
	if (!c) return x(f, t)[0] ?? null;
	let p = (l === "-" ? -1 : 1) * (u * 60 + +d);
	return x(f, "UTC")[0] - p * 6e4;
}
var T = (e, t, n = !1) => ({
	moment: e,
	reason: t,
	ambiguous: n
});
function ae(e, t, n, r, a) {
	if (i(r)) return a < 0 ? t < r : t.slice(0, 10) > r;
	let o = w(r, n);
	return o !== null && (e - o) * a > 0;
}
function oe(e, t, n) {
	let { zone: r, min: i, max: a, step: o, unavailableWeekdays: s, isUnavailable: c } = t, l = C(e, r), u = (e) => T(null, e);
	if (i && ae(e, l, r, i, -1)) return u("before-min");
	if (a && ae(e, l, r, a, 1)) return u("after-max");
	if (o && (l.slice(11, 13) * 60 + +l.slice(14, 16)) % o) return u("off-interval");
	let d = new Date(l.slice(0, 10)).getUTCDay();
	return s?.includes(d) || c?.(l) ? u("unavailable") : T(e, null, n);
}
function E(e, t) {
	if (!e || i(e)) return e || void 0;
	let n = w(e, t);
	return n === null ? void 0 : C(n, t).slice(0, 10);
}
function se(e) {
	let [t, n, r, i, a, o] = e.split(/\D/).map(Number);
	return {
		year: t,
		month: n,
		day: r,
		hour: i,
		minute: a,
		second: o
	};
}
function ce(e, t, n) {
	if (!e) return T(null, null);
	let r = h(e, t), i = { s: 0 };
	for (let e = 0; e < t.length; e++) {
		let { kind: a, size: o } = t[e];
		if (r[e].length < o) return T(null, "incomplete");
		let s = +r[e];
		i[a] = a === "y" && o === 2 ? n.resolveYear(s) : s, a === "a" && (i.a = r[e] === "PM" ? 12 : 0);
	}
	let a = i.h !== void 0, o = a ? i.h % 12 + i.a : i.H;
	if (!($(i.y, i.M, i.d) && (!a || i.h >= 1 && i.h <= 12) && o < 24 && i.m < 60 && i.s < 60)) return T(null, "impossible");
	let s = x({
		year: i.y,
		month: i.M,
		day: i.d,
		hour: o,
		minute: i.m,
		second: i.s
	}, n.zone);
	return s.length ? oe(s[+(s.length > 1 && n.repeatedTime === "second")], n, s.length > 1) : T(null, "impossible");
}
function le(e, t) {
	let [n, r, i, a, o, s] = C(e, t.zone).split(/\D/).map(Number);
	return oe(e, t, x({
		year: n,
		month: r,
		day: i,
		hour: a,
		minute: o,
		second: s
	}, t.zone).length > 1);
}
function ue(e, t, n = "UTC") {
	if (e == null || e === "") return "";
	let r = t ? t.readMoment(e, n) : w(e, n);
	return r === null || !(Math.abs(r) <= 864e13) ? "?" : new Date(r).toISOString();
}
function D(e, t, n = "UTC") {
	return e === null ? null : t ? t.writeMoment(e, n) : function(e, t) {
		let n = ee(e, t), r = a(Math.floor(Math.abs(n) / 60), 2), i = `${n < 0 ? "-" : "+"}${r}:${a(Math.abs(n) % 60, 2)}`;
		return C(e, t) + (t === "UTC" ? "Z" : i);
	}(e, n);
}
var de = (e) => e === "local" ? new Intl.DateTimeFormat().resolvedOptions().timeZone : e, 
// packages/webcomponent/dist/core/edit.js
et = /^\s*(\d{4})-(\d\d)-(\d\d)\s*$/;
function tt(e, t, n) {
	let { parts: r } = e;
	for (let i of t) {
		let t = n[e.index].size, a = r[e.index];
		if (/\d/.test(i)) {
			if (e.offset === t) {
				if (e.index === n.length - 1) continue;
				e.index++, e.offset = 0;
			}
			let a = r[e.index], o = a.length === n[e.index].size;
			r[e.index] = a.slice(0, e.offset) + i + a.slice(e.offset + +!!o), e.offset++;
		} else if (/[ap]/i.test(i)) {
			if (n[e.index].kind !== "a") {
				if (n[e.index + 1]?.kind !== "a" || !e.offset) continue;
				r[e.index] = a.padStart(t, "0"), e.index++;
			}
			r[e.index] = i.toUpperCase() + "M", e.offset = 2;
		} else if (/[^\p{L}\p{N}]/u.test(i) && e.index < n.length - 1) {
			if (!e.offset || e.offset < a.length) continue;
			if (a.length < t) {
				if (t > 2 || a === "0") continue;
				r[e.index] = "0" + a;
			}
			e.index++, e.offset = 0;
		}
	}
}
var nt = (e, t) => {
	let n = et.exec(e);
	return n ? _({
		year: +n[1],
		month: +n[2],
		day: +n[3]
	}, t) : void 0;
};
function rt(e, t, n, r, i, a = nt) {
	let o = 0, s = e.length - (t.length - n);
	for ((s < 0 || e.slice(s) !== t.slice(n)) && (s = e.length, n = t.length); o < s && o < n && e[o] === t[o];) o++;
	let c = e.slice(o, s), l = t.slice(o, n), u = n === t.length && a(t, r) || a(l, r);
	if (u) return {
		text: u,
		caret: u.length
	};
	let d = {
		parts: r.map(() => ""),
		index: 0,
		offset: 0
	};
	tt(d, l, r);
	let f = d;
	if (!d.parts.every((e, t) => e.length === r[t].size)) {
		let t = e.slice(0, o) + c.replace(/[\dAPM]/g, "_") + e.slice(s), n = h(e, r);
		f = function(e, t, n) {
			let r = 0, i = 0;
			for (; r < t.length - 1 && n >= i + e[r].length + (t[r].after.length || 1);) i += e[r].length + t[r].after.length, r++;
			return {
				parts: e,
				index: r,
				offset: Math.min(n - i, e[r].length)
			};
		}(n, r, o);
		let a = 0;
		if (f.parts = n.map((e, n) => {
			let i = t.slice(a, a + e.length).replace(/_/g, "");
			return a += e.length + r[n].after.length, i;
		}), !l && !/[\dAPM]/.test(c)) {
			i && f.index < r.length - 1 ? (f.index++, f.offset = 0) : !i && f.offset && f.offset--;
			let e = f.parts[f.index];
			f.parts[f.index] = e.slice(0, f.offset) + e.slice(f.offset + 1);
		}
		f.parts = f.parts.map((e, t) => r[t].kind === "a" && e.length < 2 ? "" : e), tt(f, l, r);
	}
	let p = l ? f.index : 0;
	f.parts.forEach((e, t) => {
		e && t > p && (p = t);
	});
	let m = "", g = 0;
	for (let e = 0; e <= p; e++) {
		let t = f.parts[e];
		e === f.index && (g = m.length + Math.min(f.offset, t.length)), m += t, e < p && (m += r[e].after);
	}
	return f.index > p && (g = m.length), {
		text: m,
		caret: g
	};
}
// packages/webcomponent/dist/core/language.js
function O(e) {
	let t = (e || navigator.language).slice(0, 2).toLowerCase();
	return t === "pt" || t === "es" ? t : "en";
}
// packages/webcomponent/dist/core/messages.js
var it = {
	en: {
		incomplete: "Complete the date.",
		impossible: "This date does not exist.",
		"before-min": "This date is too early.",
		"after-max": "This date is too late.",
		unavailable: "This date is not available.",
		"off-interval": "This time is not one of the allowed ones.",
		unreadable: "The saved date could not be read.",
		failed: "This date could not be processed."
	},
	pt: {
		incomplete: "Complete a data.",
		impossible: "Esta data não existe.",
		"before-min": "Esta data é anterior ao permitido.",
		"after-max": "Esta data é posterior ao permitido.",
		unavailable: "Esta data não está disponível.",
		"off-interval": "Este horário não é um dos permitidos.",
		unreadable: "Não foi possível ler a data salva.",
		failed: "Não foi possível processar esta data."
	},
	es: {
		incomplete: "Complete la fecha.",
		impossible: "Esta fecha no existe.",
		"before-min": "Esta fecha es anterior a la permitida.",
		"after-max": "Esta fecha es posterior a la permitida.",
		unavailable: "Esta fecha no está disponible.",
		"off-interval": "Este horario no es uno de los permitidos.",
		unreadable: "No se pudo leer la fecha guardada.",
		failed: "No se pudo procesar esta fecha."
	}
};
// packages/webcomponent/dist/core/field.js
function k(e, t, n) {
	e.date = t, e.filled = !!n;
}
var at = (e) => e.date || "", ot = (e) => !!e.filled;
function A(e, t) {
	e.pending = t;
}
function j(e, t) {
	return !!e.inside !== t && (e.inside = t, !0);
}
function st(e) {
	let t = e.pending;
	return e.pending = void 0, t;
}
function M(e, t) {
	return !e || !e.contains(t) && !e.querySelector("dialog[open]");
}
function ct(e, t) {
	e.addEventListener("focusout", (n) => {
		let { target: r, relatedTarget: i } = n;
		r !== t && M(e, i) && (t.dispatchEvent(new FocusEvent("blur", { relatedTarget: i })), t.dispatchEvent(new FocusEvent("focusout", {
			relatedTarget: i,
			bubbles: !0
		})));
	});
}
var N = (e) => e === "" || !!e;
function P(e) {
	return e.nativeEvent || e;
}
function lt(e, t) {
	let { finished: n } = P(e);
	return n ?? document.activeElement !== t;
}
function ut(e) {
	return P(e).inputType === "deleteContentForward";
}
function F(e, t, n, r) {
	e && e.setCustomValidity(t ? n && n[t] || it[O(r)][t] : "");
}
function dt(e, t, n) {
	let r = t.getRootNode(), i = (r) => {
		r.target === t.form && setTimeout(() => {
			!r.defaultPrevented && e.stop && (t.value = n, t.dispatchEvent(new Event("input", { bubbles: !0 })));
		});
	};
	r.addEventListener("reset", i), e.stop = () => {
		r.removeEventListener("reset", i), e.stop = void 0;
	};
}
function en(e) {
	e.stop && e.stop();
}
// packages/webcomponent/dist/core/picker.js
var tn = (e, t, n) => t(e, n);
function nn(e, t, n, r, i) {
	let a = e.byType ||= {}, o = (t || []).map((e) => e.type);
	for (let e of Object.keys(a)) o.includes(e) || (I(a[e]), delete a[e]);
	for (let e of t || []) L(a[e.type] ||= {}, e, n, r, i);
}
function rn(e) {
	Object.values(e.byType || {}).forEach(I), e.byType = void 0;
}
function I(e) {
	e.handle && e.handle.destroy(), e.handle = e.type = void 0;
}
function L(e, t, n, r, i) {
	n && r && (e.type !== t?.type && I(e), t) && (e.handle ||= (e.type = t.type, t.attach({
		container: n,
		field: r,
		select: (e, t) => {
			r.value = e;
			let n = new Event("input", { bubbles: !0 });
			r.dispatchEvent(Object.assign(n, { finished: !t }));
		}
	})), e.handle.update(i, t.config));
}
// packages/webcomponent/dist/core/reading.js
var R = (e) => ({
	value: null,
	reason: e
});
function z(e, t) {
	if (t.min && e < t.min) return R("before-min");
	if (t.max && e > t.max) return R("after-max");
	let { isUnavailable: n, unavailableWeekdays: r } = t;
	return r && r.includes(new Date(e).getUTCDay()) || n && n(e) ? R("unavailable") : {
		value: e,
		reason: null
	};
}
var an = (e) => [
	"before-min",
	"after-max",
	"off-interval",
	"unavailable"
].includes(e);
function on(e, t, n) {
	if (!e) return {
		value: null,
		reason: null
	};
	let r = h(e, t), i = {
		d: 0,
		M: 0,
		y: 0
	};
	for (let e = 0; e < 3; e++) {
		let { kind: a, size: o } = t[e];
		if (r[e].length < o) return R("incomplete");
		let s = +r[e];
		i[a] = a === "y" && o === 2 ? n.resolveYear(s) : s;
	}
	return $(i.y, i.M, i.d) ? z(o({
		year: i.y,
		month: i.M,
		day: i.d
	}), n) : R("impossible");
}
// packages/webcomponent/dist/core/style.js
var B = (e, t) => t ? `${e} ${t}` : e;
function V(e, t) {
	if (!e) return;
	let { style: n } = e;
	if (n.cssText = typeof t == "string" ? t : "", typeof t == "object") for (let [e, r] of Object.entries(t)) {
		let t = e.startsWith("--") ? e : e.replace(/[A-Z]/g, "-$&").toLowerCase();
		n.setProperty(t, String(r)), typeof r == "number" && !n.getPropertyValue(t) && n.setProperty(t, `${r}px`);
	}
}
// packages/webcomponent/dist/core/time.js
var sn = {
	en: {
		time: "Time",
		hour: "Hour",
		minute: "Minute",
		half: "AM or PM",
		confirm: "Confirm"
	},
	pt: {
		time: "Hora",
		hour: "Hora",
		minute: "Minuto",
		half: "AM ou PM",
		confirm: "Confirmar"
	},
	es: {
		time: "Hora",
		hour: "Hora",
		minute: "Minuto",
		half: "AM o PM",
		confirm: "Confirmar"
	}
}, cn = (e, t) => ({
	...sn[O(e)],
	...t
}), H = (e) => a(e, 2), U = (e, t, n = 1) => Array.from({ length: Math.floor((t - e) / n) + 1 }, (t, r) => e + r * n);
e("lu-date-time-input", class extends HTMLElement {
	get _container() {
		return this._root.querySelector("[data-ref='DateTimeInput-container']");
	}
	get _field() {
		return this._root.querySelector("[data-ref='DateTimeInput-field']");
	}
	get _root() {
		return this.shadowRoot || this;
	}
	constructor() {
		super();
		let e = this;
		this.state = {
			text: "",
			reason: "",
			submitted: "",
			received: "",
			known: "",
			typing: !1,
			sent: "",
			link: {},
			pickerLink: {},
			addonsLink: {},
			focused: !1,
			get screenZone() {
				return e.props.displayZone || "local";
			},
			get pattern() {
				return e.props.format || function(e) {
					let { hour12: t } = new Intl.DateTimeFormat(e, { hour: "numeric" }).resolvedOptions();
					return `${m(e)} ${t ? "hh:mm a" : "HH:mm"}`;
				}(e.props.locale);
			},
			get rules() {
				return {
					zone: e.state.screenZone,
					min: e.props.min,
					max: e.props.max,
					step: Number(e.props.step) || 0,
					repeatedTime: e.props.repeatedTime,
					isUnavailable: e.props.isUnavailable,
					unavailableWeekdays: e.props.unavailableWeekdays,
					resolveYear: e.props.resolveYear
				};
			},
			get zoneShown() {
				return de(e.state.screenZone);
			},
			get isZoneVisible() {
				return N(e.props.showZone);
			},
			get keyboard() {
				return e.state.pattern.includes("a") ? "text" : "numeric";
			},
			get isDisabled() {
				return N(e.props.disabled);
			},
			get isReadOnly() {
				return N(e.props.readOnly);
			},
			get isRequired() {
				return N(e.props.required);
			},
			get isWrong() {
				let t = e.state.typing && e.state.reason === "incomplete";
				return N(e.props.invalid) || !!e.state.reason && !t;
			},
			get rootClasses() {
				return B("lu-date-input lu-date-time-input", e.props.rootClass);
			},
			get fieldClasses() {
				return B("lu-date-input__field", e.props.fieldClass);
			},
			get shown() {
				if (e.state.focused || e.state.reason || !e.state.known || !e.props.displayFormat) return e.state.text;
				try {
					return tn(se(C(Date.parse(e.state.known), e.state.screenZone)), e.props.displayFormat, e.props.locale);
				} catch (t) {
					return e.props.onError && e.props.onError(t), e.state.text;
				}
			},
			refreshPicker() {
				let t = e.state.rules, n = S(e.state.pattern, e.props.resolveYear), r = {
					value: at(e.state.link),
					filled: ot(e.state.link),
					format: e.state.pattern,
					locale: e.props.locale,
					disabled: e.state.isDisabled,
					readOnly: e.state.isReadOnly,
					min: E(e.props.min, t.zone),
					max: E(e.props.max, t.zone),
					time: function(e, t, n) {
						let r = n.some((e) => e.kind === "h"), a = t || 1;
						return {
							zone: e,
							now() {
								let t = new Intl.DateTimeFormat("en-US", {
									timeZone: e === "local" ? void 0 : e,
									hourCycle: "h23",
									hour: "numeric",
									minute: "numeric"
								}).formatToParts(/* @__PURE__ */ new Date()), n = (e) => +t.find((t) => t.type === e).value;
								return {
									H: n("hour"),
									m: n("minute") - n("minute") % a,
									s: 0
								};
							},
							write: ({ H: e, m: t, s: n }) => `${H(e)}:${H(t)}:${H(n)}`,
							row({ time: e, locale: t, custom: n, chosen: r, done: i }) {
								let o = cn(t, n), s = document.createElement("div");
								s.className = "lu-time";
								let c = document.createElement("label"), l = document.createElement("input");
								l.type = "time", l.className = "lu-time__field", l.step = String(a * 60), l.value = e.slice(0, 5), l.addEventListener("input", () => {
									l.value && r(`${l.value}:00`);
								}), c.append(o.time, l);
								let u = document.createElement("button");
								return u.type = "button", u.className = "lu-time__confirm", u.textContent = o.confirm, u.addEventListener("click", i), s.append(c, u), s;
							},
							columns(e, t) {
								let n = cn(e, t), i = r ? {
									name: "h",
									label: n.hour,
									values: U(1, 12),
									read: (e) => e.H % 12 || 12,
									write: (e, t) => {
										e.H = t % 12 + (e.H < 12 ? 0 : 12);
									},
									text: H
								} : {
									name: "H",
									label: n.hour,
									values: U(0, 23),
									read: (e) => e.H,
									write: (e, t) => {
										e.H = t;
									},
									text: H
								}, o = {
									name: "m",
									label: n.minute,
									values: U(0, 59, a),
									read: (e) => e.m - e.m % a,
									write: (e, t) => {
										e.m = t, e.s = 0;
									},
									text: H
								};
								return r ? [
									i,
									o,
									{
										name: "a",
										label: n.half,
										values: [0, 1],
										read: (e) => e.H < 12 ? 0 : 1,
										write: (e, t) => {
											e.H = e.H % 12 + t * 12;
										},
										text: (e) => e ? "PM" : "AM"
									}
								] : [i, o];
							},
							move(e, t, r, o) {
								if (!i(e.slice(0, 10)) || e.length === 10) return "";
								let s = h(t, n), c = 0, l = n.findIndex((e, t) => (c += s[t].length + e.after.length, r < c));
								return function(e, t, n, r) {
									let [i, a, o, s, c, l] = e.split(/\D/).map(Number), u = (e) => t === e ? n : 0, d = /* @__PURE__ */ new Date(0);
									d.setUTCFullYear(i + u("y"), a - 1 + u("M"), 1);
									let f = new Date(d);
									return f.setUTCMonth(f.getUTCMonth() + 1, 0), d.setUTCDate(Math.min(o, f.getUTCDate())), d.setUTCDate(d.getUTCDate() + u("d")), d.setUTCHours(s + u("H") + u("h") + u("a") * 12, c + u("m") * r, l + u("s")), d.toISOString().slice(0, 19);
								}(e, n[l < 0 ? n.length - 1 : l].kind, o, a);
							}
						};
					}(t.zone, t.step || 0, n),
					check: (e) => function(e, t) {
						if (e.length === 10) {
							let n = E(t.min, t.zone), r = E(t.max, t.zone);
							return n && e < n ? "before-min" : r && e > r ? "after-max" : t.unavailableWeekdays?.includes(new Date(e).getUTCDay()) ? "unavailable" : null;
						}
						let [n, r, i, a, o, s] = e.split(/\D/).map(Number), c = x({
							year: n,
							month: r,
							day: i,
							hour: a,
							minute: o,
							second: s
						}, t.zone);
						return c.length ? oe(c[+(c.length > 1 && t.repeatedTime === "second")], t, !1).reason : "impossible";
					}(e, t),
					onOpen: () => {
						e.props.onOpen && e.props.onOpen();
					},
					onClose: () => {
						e.state.handleCommit(), e.props.onClose && e.props.onClose();
					}
				};
				L(e.state.pickerLink, e.props.picker, e._container, e._field, r), nn(e.state.addonsLink, e.props.addons, e._container, e._field, r);
			},
			take(t, n, r) {
				let i = S(e.state.pattern, e.props.resolveYear), o = r === null ? ce(n, i, e.state.rules) : le(r, e.state.rules), s = o.reason, c = null;
				try {
					c = D(o.moment, e.props.outputFormat, e.props.outputZone);
				} catch (t) {
					s = "failed", e.props.onError && e.props.onError(t);
				}
				let l = s || o.moment === null ? "" : new Date(o.moment).toISOString();
				F(t, s || "", e.props.messages, e.props.locale);
				let f = o.moment === null ? function(e, t, n) {
					let r = h(e, t), i = { s: 0 };
					if (t.forEach(({ kind: e, size: t }, a) => {
						if (r[a].length < t) return;
						let o = +r[a];
						i[e] = e === "y" && t === 2 ? n(o) : o, e === "a" && (i.a = r[a] === "PM" ? 12 : 0);
					}), !$(i.y, i.M, i.d)) return "";
					let o = `${a(i.y, 4)}-${H(i.M)}-${H(i.d)}`, s = i.h === void 0 ? i.H : i.h % 12 + i.a;
					return s < 24 && i.m < 60 ? `${o}T${H(s)}:${H(i.m)}:${H(i.s)}` : o;
				}(n, i, e.props.resolveYear) : C(o.moment, e.state.screenZone);
				k(e.state.link, f, n), e.state.text = n, e.update(), e.state.reason = s || "", e.update(), e.state.submitted = u(c, l && D(o.moment)), e.update(), e.state.known = l, e.update(), e.state.sent = d(c), e.update(), e.state.typing = !0, e.update();
				let p = {
					value: c,
					reason: s,
					text: n,
					zone: de(e.state.screenZone),
					ambiguous: o.ambiguous
				};
				A(e.state.link, p), e.props.onValueChange && e.props.onValueChange(p);
			},
			handleInput(t) {
				let n = t.target, r = S(e.state.pattern, e.props.resolveYear), a = n.selectionStart || 0, o = /(Z|[+-]\d\d:?\d\d)\s*$/.test(n.value) ? w(n.value, e.state.screenZone) : null, s = ((e) => (t, n) => {
					let r = i(t);
					if (r) {
						let e = n.slice(0, 3).map((e, t) => ({
							...e,
							after: t < 2 ? e.after : ""
						}));
						return g({
							d: r.day,
							M: r.month,
							y: r.year
						}, e);
					}
					let a = w(t, e);
					return a === null ? void 0 : re(C(a, e), n);
				})(e.state.screenZone), c = rt(e.state.text, n.value, a, r, ut(t), s), l = c.text !== e.state.text;
				n.value = c.text, n.setSelectionRange(c.caret, c.caret), l && (e.state.take(n, c.text, o), lt(t, n) && e.state.handleCommit(), e.state.refreshPicker());
			},
			handleFocus(t) {
				e.state.focused || (t.target.value = e.state.text), e.state.focused = !0, e.update(), j(e.state.link, !0) && e.props.onFocus && e.props.onFocus(P(t));
			},
			handleCommit() {
				let t = st(e.state.link);
				t && e.props.onChange && e.props.onChange(t);
			},
			handleKey(t) {
				t.key === "Enter" && e.state.handleCommit();
			},
			handleBlur(t) {
				M(e._container, t.relatedTarget) && j(e.state.link, !1) && (e.state.typing = !1, e.update(), e.state.focused = !1, e.update(), e.state.handleCommit(), e.props.onBlur && e.props.onBlur(P(t)));
			}
		}, this.props ||= {}, this.componentProps = /* @__PURE__ */ "value.valueFormat.valueZone.messages.locale.rootStyle.fieldStyle.fieldRef.autoFocus.onError.resolveYear.outputFormat.outputZone.displayZone.format.min.max.step.unavailableWeekdays.picker.addons.disabled.readOnly.isUnavailable.repeatedTime.showZone.required.invalid.rootClass.fieldClass.displayFormat.onOpen.onClose.onValueChange.onFocus.onChange.onBlur.size.inputId.placeholder.describedBy.name".split("."), this.updateDeps = [
			[
				this.props.value,
				this.props.valueZone,
				this.props.outputZone,
				this.props.displayZone,
				this.props.format,
				this.props.locale,
				this.props.min,
				this.props.max,
				this.props.step,
				this.props.unavailableWeekdays,
				this.props.messages
			],
			[this.props.rootStyle, this.props.fieldStyle],
			[
				this.state.known,
				this.state.reason,
				this.state.text,
				this.props.picker,
				this.props.addons,
				this.props.format,
				this.props.locale,
				this.props.min,
				this.props.max,
				this.props.step,
				this.props.disabled,
				this.props.readOnly,
				this.props.isUnavailable,
				this.props.unavailableWeekdays
			]
		], this.nodesToDestroy = [], this.pendingUpdate = !1, this.onInputDateTimeInput1Input = (e) => {
			this.state.handleInput(e);
		}, this.onInputDateTimeInput1Keydown = (e) => {
			this.state.handleKey(e);
		}, this.onInputDateTimeInput1Focus = (e) => {
			this.state.handleFocus(e);
		}, this.onInputDateTimeInput1Blur = (e) => {
			this.state.handleBlur(e);
		};
	}
	disconnectedCallback() {
		this.props.fieldRef && this.props.fieldRef(null), rn(this.state.addonsLink), I(this.state.pickerLink), en(this.state.link), this.destroyAnyNodes();
	}
	destroyAnyNodes() {
		this.nodesToDestroy.forEach((e) => e.remove()), this.nodesToDestroy = [];
	}
	connectedCallback() {
		rr(this, this.componentProps), this._root.innerHTML = "\n      <div data-el=\"div-date-time-input-1\" data-ref=\"DateTimeInput-container\">\n        <input\n          type=\"text\"\n          autocomplete=\"off\"\n          data-el=\"input-date-time-input-1\"\n          data-dom-state=\"DateTimeInput-input-date-time-input-1\"\n          data-ref=\"DateTimeInput-field\"\n        />\n        <template data-el=\"show-date-time-input\">\n          <span class=\"lu-date-input__zone\">\n            <template data-el=\"div-date-time-input-2\">\n              <!-- state.zoneShown -->\n            </template>\n          </span>\n        </template>\n        <input\n          type=\"hidden\"\n          data-el=\"input-date-time-input-2\"\n          data-dom-state=\"DateTimeInput-input-date-time-input-2\"\n        />\n      </div>", this.pendingUpdate = !0, this.render(), this.onMount(), this.pendingUpdate = !1, this.update();
	}
	showContent(e) {
		let t = e.content.cloneNode(!0);
		Array.from(t.childNodes).forEach((t) => {
			e?.scope && (t.scope = e.scope), e?.context && (t.context = e.context), this.nodesToDestroy.push(t);
		}), e.after(t);
	}
	onMount() {
		let e = this, t = "";
		try {
			t = ue(this.props.value, this.props.valueFormat, this.props.valueZone);
		} catch {}
		dt(this.state.link, e._field, t === "?" ? "" : t), F(e._field, this.state.reason, this.props.messages, this.props.locale), V(e._container, this.props.rootStyle), V(e._field, this.props.fieldStyle), ct(e._container, e._field), this.state.refreshPicker(), this.props.fieldRef && this.props.fieldRef(e._field), N(this.props.autoFocus) && setTimeout(() => e._field?.focus());
	}
	onUpdate() {
		let e = this;
		{
			let t = e.updateDeps[0], n = [
				e.props.value,
				e.props.valueZone,
				e.props.outputZone,
				e.props.displayZone,
				e.props.format,
				e.props.locale,
				e.props.min,
				e.props.max,
				e.props.step,
				e.props.unavailableWeekdays,
				e.props.messages
			];
			if (t.some((e, t) => e !== n[t])) {
				let t = "";
				try {
					t = e.state.sent && d(e.props.value) === e.state.sent ? e.state.known : ue(e.props.value, e.props.valueFormat, e.props.valueZone);
				} catch (n) {
					t = "?", e.props.onError && e.props.onError(n);
				}
				let r = t !== e.state.received && t !== e.state.known, i = r ? t : e.state.known, a = S(e.state.pattern, e.props.resolveYear);
				if (r || i) {
					let t = i && i !== "?" ? Date.parse(i) : null, n = t === null ? null : le(t, e.state.rules), r = i === "?" ? "unreadable" : n?.reason || null, o = null;
					try {
						o = D(r ? null : t, e.props.outputFormat, e.props.outputZone);
					} catch (t) {
						r = "failed", e.props.onError && e.props.onError(t);
					}
					let s = t === null ? "" : C(t, e.state.screenZone), c = s ? re(s, a) : "";
					e.state.text = c, k(e.state.link, s, c), e.state.reason = r || "", e.state.submitted = u(o, r || t === null ? "" : D(t)), F(e._field, r || "", e.props.messages, e.props.locale);
				} else F(e._field, e.state.reason, e.props.messages, e.props.locale);
				e.state.received = t, e.state.known = i, r ? (e.state.sent = "", A(e.state.link, void 0)) : !i && an(e.state.reason) && e._field && ce(e.state.text, a, e.state.rules).reason !== e.state.reason && (e.state.take(e._field, e.state.text, null), e.state.handleCommit()), e.state.refreshPicker(), e.updateDeps[0] = n;
			}
		}
		{
			let t = e.updateDeps[1], n = [e.props.rootStyle, e.props.fieldStyle];
			t.some((e, t) => e !== n[t]) && (V(e._container, e.props.rootStyle), V(e._field, e.props.fieldStyle), e.updateDeps[1] = n);
		}
		{
			let t = e.updateDeps[2], n = [
				e.state.known,
				e.state.reason,
				e.state.text,
				e.props.picker,
				e.props.addons,
				e.props.format,
				e.props.locale,
				e.props.min,
				e.props.max,
				e.props.step,
				e.props.disabled,
				e.props.readOnly,
				e.props.isUnavailable,
				e.props.unavailableWeekdays
			];
			t.some((e, t) => e !== n[t]) && (e.state.refreshPicker(), e.updateDeps[2] = n);
		}
	}
	update() {
		this.pendingUpdate !== !0 && (this.pendingUpdate = !0, this.render(), this.onUpdate(), this.render(), this.pendingUpdate = !1);
	}
	render() {
		this.destroyAnyNodes(), this.updateBindings();
	}
	updateBindings() {
		this._root.querySelectorAll("[data-el='div-date-time-input-1']").forEach((e) => {
			e.className = this.state.rootClasses, Q(e, "data-size", this.props.size || "medium"), Q(e, "data-invalid", this.state.isWrong ? "" : void 0), Q(e, "data-disabled", this.state.isDisabled ? "" : void 0), Q(e, "data-readonly", this.state.isReadOnly ? "" : void 0);
		}), this._root.querySelectorAll("[data-el='input-date-time-input-1']").forEach((e) => {
			e.className = this.state.fieldClasses, Q(e, "inputMode", this.state.keyboard), Q(e, "id", this.props.inputId), e.value = this.state.shown, Q(e, "placeholder", this.props.placeholder || this.state.pattern), Q(e, "disabled", this.state.isDisabled), Q(e, "readOnly", this.state.isReadOnly), Q(e, "required", this.state.isRequired), Q(e, "aria-invalid", this.state.isWrong ? "true" : void 0), Q(e, "aria-describedby", this.props.describedBy), e.removeEventListener("input", this.onInputDateTimeInput1Input), e.addEventListener("input", this.onInputDateTimeInput1Input), e.removeEventListener("keydown", this.onInputDateTimeInput1Keydown), e.addEventListener("keydown", this.onInputDateTimeInput1Keydown), e.removeEventListener("focus", this.onInputDateTimeInput1Focus), e.addEventListener("focus", this.onInputDateTimeInput1Focus), e.removeEventListener("blur", this.onInputDateTimeInput1Blur), e.addEventListener("blur", this.onInputDateTimeInput1Blur);
		}), this._root.querySelectorAll("[data-el='show-date-time-input']").forEach((e) => {
			this.state.isZoneVisible && this.showContent(e);
		}), this._root.querySelectorAll("[data-el='div-date-time-input-2']").forEach((e) => {
			this.renderTextNode(e, this.state.zoneShown);
		}), this._root.querySelectorAll("[data-el='input-date-time-input-2']").forEach((e) => {
			Q(e, "name", this.props.name), e.value = this.state.submitted, Q(e, "disabled", this.state.isDisabled);
		});
	}
	renderTextNode(e, t) {
		let n = document.createTextNode(t);
		e?.scope && (n.scope = e.scope), e?.context && (n.context = e.context), e.after(n), this.nodesToDestroy.push(e.nextSibling);
	}
}, /* @__PURE__ */ "value.valueFormat.valueZone.messages.locale.rootStyle.fieldStyle.fieldRef.autoFocus.onError.resolveYear.outputFormat.outputZone.displayZone.format.min.max.step.unavailableWeekdays.picker.addons.disabled.readOnly.isUnavailable.repeatedTime.showZone.required.invalid.rootClass.fieldClass.displayFormat.onOpen.onClose.onValueChange.onFocus.onChange.onBlur.size.inputId.placeholder.describedBy.name".split(".")), e("lu-date-input", class extends HTMLElement {
	get _container() {
		return this._root.querySelector("[data-ref='DateInput-container']");
	}
	get _field() {
		return this._root.querySelector("[data-ref='DateInput-field']");
	}
	get _root() {
		return this.shadowRoot || this;
	}
	constructor() {
		super();
		let e = this;
		this.state = {
			text: "",
			reason: "",
			submitted: "",
			received: "",
			known: "",
			typing: !1,
			sent: "",
			link: {},
			pickerLink: {},
			addonsLink: {},
			focused: !1,
			get pattern() {
				return e.props.format || m(e.props.locale);
			},
			get rules() {
				return {
					min: e.props.min,
					max: e.props.max,
					isUnavailable: e.props.isUnavailable,
					unavailableWeekdays: e.props.unavailableWeekdays,
					resolveYear: e.props.resolveYear
				};
			},
			get isDisabled() {
				return N(e.props.disabled);
			},
			get isReadOnly() {
				return N(e.props.readOnly);
			},
			get isRequired() {
				return N(e.props.required);
			},
			get isWrong() {
				let t = e.state.typing && e.state.reason === "incomplete";
				return N(e.props.invalid) || !!e.state.reason && !t;
			},
			get rootClasses() {
				return B("lu-date-input", e.props.rootClass);
			},
			get fieldClasses() {
				return B("lu-date-input__field", e.props.fieldClass);
			},
			get shown() {
				let t = !e.state.focused && !e.state.reason && i(e.state.known);
				if (!t || !e.props.displayFormat) return e.state.text;
				try {
					return tn(t, e.props.displayFormat, e.props.locale);
				} catch (t) {
					return e.props.onError && e.props.onError(t), e.state.text;
				}
			},
			refreshPicker() {
				let t = e.state.rules, n = {
					value: at(e.state.link),
					filled: ot(e.state.link),
					format: e.state.pattern,
					locale: e.props.locale,
					disabled: e.state.isDisabled,
					readOnly: e.state.isReadOnly,
					min: e.props.min,
					max: e.props.max,
					check: (e) => z(e, t).reason,
					onOpen: () => {
						e.props.onOpen && e.props.onOpen();
					},
					onClose: () => {
						e.props.onClose && e.props.onClose();
					}
				};
				L(e.state.pickerLink, e.props.picker, e._container, e._field, n), nn(e.state.addonsLink, e.props.addons, e._container, e._field, n);
			},
			take(t, n) {
				let r = on(n, p(e.state.pattern, e.props.resolveYear), e.state.rules), i = r.reason, a = null;
				try {
					a = l(r.value || "", e.props.outputFormat, e.props.outputZone);
				} catch (t) {
					i = "failed", e.props.onError && e.props.onError(t);
				}
				let o = i ? "" : r.value || "";
				F(t, i || "", e.props.messages, e.props.locale), k(e.state.link, o, n), e.state.text = n, e.update(), e.state.reason = i || "", e.update(), e.state.submitted = u(a, o), e.update(), e.state.known = o, e.update(), e.state.sent = d(a), e.update(), e.state.typing = !0, e.update();
				let s = {
					value: a,
					reason: i,
					text: n
				};
				A(e.state.link, s), e.props.onValueChange && e.props.onValueChange(s);
			},
			handleInput(t) {
				let n = t.target, r = p(e.state.pattern, e.props.resolveYear), i = n.selectionStart || 0, a = rt(e.state.text, n.value, i, r, ut(t)), o = a.text !== e.state.text;
				n.value = a.text, n.setSelectionRange(a.caret, a.caret), o && (e.state.take(n, a.text), lt(t, n) && e.state.handleCommit(), e.state.refreshPicker());
			},
			handleFocus(t) {
				e.state.focused || (t.target.value = e.state.text), e.state.focused = !0, e.update(), j(e.state.link, !0) && e.props.onFocus && e.props.onFocus(P(t));
			},
			handleCommit() {
				let t = st(e.state.link);
				t && e.props.onChange && e.props.onChange(t);
			},
			handleKey(t) {
				t.key === "Enter" && e.state.handleCommit();
			},
			handleBlur(t) {
				M(e._container, t.relatedTarget) && j(e.state.link, !1) && (e.state.typing = !1, e.update(), e.state.focused = !1, e.update(), e.state.handleCommit(), e.props.onBlur && e.props.onBlur(P(t)));
			}
		}, this.props ||= {}, this.componentProps = /* @__PURE__ */ "value.valueFormat.valueZone.messages.locale.rootStyle.fieldStyle.fieldRef.autoFocus.onError.resolveYear.outputFormat.outputZone.format.min.max.unavailableWeekdays.picker.addons.disabled.readOnly.isUnavailable.required.invalid.rootClass.fieldClass.displayFormat.onOpen.onClose.onValueChange.onFocus.onChange.onBlur.size.inputId.placeholder.describedBy.name".split("."), this.updateDeps = [
			[
				this.props.value,
				this.props.valueZone,
				this.props.outputZone,
				this.props.format,
				this.props.locale,
				this.props.min,
				this.props.max,
				this.props.unavailableWeekdays,
				this.props.messages
			],
			[this.props.rootStyle, this.props.fieldStyle],
			[
				this.state.known,
				this.state.reason,
				this.state.text,
				this.props.picker,
				this.props.addons,
				this.props.format,
				this.props.locale,
				this.props.min,
				this.props.max,
				this.props.disabled,
				this.props.readOnly,
				this.props.isUnavailable,
				this.props.unavailableWeekdays
			]
		], this.nodesToDestroy = [], this.pendingUpdate = !1, this.onInputDateInput1Input = (e) => {
			this.state.handleInput(e);
		}, this.onInputDateInput1Keydown = (e) => {
			this.state.handleKey(e);
		}, this.onInputDateInput1Focus = (e) => {
			this.state.handleFocus(e);
		}, this.onInputDateInput1Blur = (e) => {
			this.state.handleBlur(e);
		};
	}
	disconnectedCallback() {
		this.props.fieldRef && this.props.fieldRef(null), rn(this.state.addonsLink), en(this.state.link), I(this.state.pickerLink), this.destroyAnyNodes();
	}
	destroyAnyNodes() {
		this.nodesToDestroy.forEach((e) => e.remove()), this.nodesToDestroy = [];
	}
	connectedCallback() {
		rr(this, this.componentProps), this._root.innerHTML = "\n      <div data-el=\"div-date-input-1\" data-ref=\"DateInput-container\">\n        <input\n          type=\"text\"\n          inputmode=\"numeric\"\n          autocomplete=\"off\"\n          data-el=\"input-date-input-1\"\n          data-dom-state=\"DateInput-input-date-input-1\"\n          data-ref=\"DateInput-field\"\n        />\n        <input\n          type=\"hidden\"\n          data-el=\"input-date-input-2\"\n          data-dom-state=\"DateInput-input-date-input-2\"\n        />\n      </div>", this.pendingUpdate = !0, this.render(), this.onMount(), this.pendingUpdate = !1, this.update();
	}
	onMount() {
		let e = this, t = "";
		try {
			t = c(this.props.value, this.props.valueFormat, this.props.valueZone);
		} catch {}
		dt(this.state.link, e._field, i(t) ? t : ""), F(e._field, this.state.reason, this.props.messages, this.props.locale), V(e._container, this.props.rootStyle), V(e._field, this.props.fieldStyle), ct(e._container, e._field), this.state.refreshPicker(), this.props.fieldRef && this.props.fieldRef(e._field), N(this.props.autoFocus) && setTimeout(() => e._field?.focus());
	}
	onUpdate() {
		let e = this;
		{
			let t = e.updateDeps[0], n = [
				e.props.value,
				e.props.valueZone,
				e.props.outputZone,
				e.props.format,
				e.props.locale,
				e.props.min,
				e.props.max,
				e.props.unavailableWeekdays,
				e.props.messages
			];
			if (t.some((e, t) => e !== n[t])) {
				let t = "";
				try {
					t = e.state.sent && d(e.props.value) === e.state.sent ? e.state.known : c(e.props.value, e.props.valueFormat, e.props.valueZone);
				} catch (n) {
					t = "?", e.props.onError && e.props.onError(n);
				}
				let r = t !== e.state.received && t !== e.state.known, a = r ? t : e.state.known, o = p(e.state.pattern, e.props.resolveYear);
				if (r || a) {
					let t = i(a), n = function(e, t) {
						return e ? i(e) ? z(e, t) : R("unreadable") : {
							value: null,
							reason: null
						};
					}(a, e.state.rules), r = n.reason, s = null;
					try {
						s = l(n.value || "", e.props.outputFormat, e.props.outputZone);
					} catch (t) {
						r = "failed", e.props.onError && e.props.onError(t);
					}
					let c = t ? _(t, o) : "";
					e.state.text = c, e.state.reason = r || "", e.state.submitted = u(s, r ? "" : n.value || ""), k(e.state.link, r ? "" : n.value || "", c), F(e._field, r || "", e.props.messages, e.props.locale);
				} else F(e._field, e.state.reason, e.props.messages, e.props.locale);
				e.state.received = t, e.state.known = a, r ? (e.state.sent = "", A(e.state.link, void 0)) : !a && an(e.state.reason) && e._field && on(e.state.text, o, e.state.rules).reason !== e.state.reason && (e.state.take(e._field, e.state.text), e.state.handleCommit()), e.state.refreshPicker(), e.updateDeps[0] = n;
			}
		}
		{
			let t = e.updateDeps[1], n = [e.props.rootStyle, e.props.fieldStyle];
			t.some((e, t) => e !== n[t]) && (V(e._container, e.props.rootStyle), V(e._field, e.props.fieldStyle), e.updateDeps[1] = n);
		}
		{
			let t = e.updateDeps[2], n = [
				e.state.known,
				e.state.reason,
				e.state.text,
				e.props.picker,
				e.props.addons,
				e.props.format,
				e.props.locale,
				e.props.min,
				e.props.max,
				e.props.disabled,
				e.props.readOnly,
				e.props.isUnavailable,
				e.props.unavailableWeekdays
			];
			t.some((e, t) => e !== n[t]) && (e.state.refreshPicker(), e.updateDeps[2] = n);
		}
	}
	update() {
		this.pendingUpdate !== !0 && (this.pendingUpdate = !0, this.render(), this.onUpdate(), this.render(), this.pendingUpdate = !1);
	}
	render() {
		this.destroyAnyNodes(), this.updateBindings();
	}
	updateBindings() {
		this._root.querySelectorAll("[data-el='div-date-input-1']").forEach((e) => {
			e.className = this.state.rootClasses, Q(e, "data-size", this.props.size || "medium"), Q(e, "data-invalid", this.state.isWrong ? "" : void 0), Q(e, "data-disabled", this.state.isDisabled ? "" : void 0), Q(e, "data-readonly", this.state.isReadOnly ? "" : void 0);
		}), this._root.querySelectorAll("[data-el='input-date-input-1']").forEach((e) => {
			e.className = this.state.fieldClasses, Q(e, "id", this.props.inputId), e.value = this.state.shown, Q(e, "placeholder", this.props.placeholder || this.state.pattern), Q(e, "disabled", this.state.isDisabled), Q(e, "readOnly", this.state.isReadOnly), Q(e, "required", this.state.isRequired), Q(e, "aria-invalid", this.state.isWrong ? "true" : void 0), Q(e, "aria-describedby", this.props.describedBy), e.removeEventListener("input", this.onInputDateInput1Input), e.addEventListener("input", this.onInputDateInput1Input), e.removeEventListener("keydown", this.onInputDateInput1Keydown), e.addEventListener("keydown", this.onInputDateInput1Keydown), e.removeEventListener("focus", this.onInputDateInput1Focus), e.addEventListener("focus", this.onInputDateInput1Focus), e.removeEventListener("blur", this.onInputDateInput1Blur), e.addEventListener("blur", this.onInputDateInput1Blur);
		}), this._root.querySelectorAll("[data-el='input-date-input-2']").forEach((e) => {
			Q(e, "name", this.props.name), e.value = this.state.submitted, Q(e, "disabled", this.state.isDisabled);
		});
	}
	renderTextNode(e, t) {
		let n = document.createTextNode(t);
		e?.scope && (n.scope = e.scope), e?.context && (n.context = e.context), e.after(n), this.nodesToDestroy.push(e.nextSibling);
	}
}, /* @__PURE__ */ "value.valueFormat.valueZone.messages.locale.rootStyle.fieldStyle.fieldRef.autoFocus.onError.resolveYear.outputFormat.outputZone.format.min.max.unavailableWeekdays.picker.addons.disabled.readOnly.isUnavailable.required.invalid.rootClass.fieldClass.displayFormat.onOpen.onClose.onValueChange.onFocus.onChange.onBlur.size.inputId.placeholder.describedBy.name".split("."));
// packages/webcomponent/dist/pickers/dom.js
function W(e, t = {}, ...n) {
	let r = document.createElement(e);
	for (let [e, n] of Object.entries(t)) r.setAttribute(e, String(n));
	return r.append(...n), r;
}
var G = (e, t, ...n) => W("button", {
	type: "button",
	class: e,
	"aria-label": t
}, ...n);
function K(e, t, n) {
	let r = /* @__PURE__ */ new Date(0);
	return r.setUTCFullYear(e, t - 1, n), r;
}
var ln = (e) => `${a(e.getUTCFullYear(), 4)}-${a(e.getUTCMonth() + 1, 2)}-${a(e.getUTCDate(), 2)}`;
function un(e, t, n) {
	let r = t ? +t.slice(0, 4) : Math.min(1800, e - 20), i = n ? +n.slice(0, 4) : Math.max((/* @__PURE__ */ new Date()).getFullYear() + 100, e + 20);
	return [Math.max(1, Math.min(r, e)), Math.min(9999, Math.max(i, e))];
}
function dn(e) {
	return new Intl.DateTimeFormat("sv-SE", { timeZone: e === "local" ? void 0 : e }).format(/* @__PURE__ */ new Date());
}
var q = (e, t) => {
	let n = new Intl.DateTimeFormat(e, {
		calendar: "gregory",
		timeZone: "UTC",
		...t
	});
	return (e) => n.format(e);
}, 
// packages/webcomponent/dist/pickers/texts.js
er = {
	en: {
		open: "Choose a date",
		previous: "Previous month",
		next: "Next month",
		month: "Month",
		year: "Year",
		day: "Day",
		today: "Today",
		unavailable: "Unavailable",
		cancel: "Cancel",
		confirm: "Confirm",
		days: (e) => `+${e} days`
	},
	pt: {
		open: "Escolher data",
		previous: "Mês anterior",
		next: "Próximo mês",
		month: "Mês",
		year: "Ano",
		day: "Dia",
		today: "Hoje",
		unavailable: "Indisponível",
		cancel: "Cancelar",
		confirm: "Confirmar",
		days: (e) => `+${e} dias`
	},
	es: {
		open: "Elegir fecha",
		previous: "Mes anterior",
		next: "Mes siguiente",
		month: "Mes",
		year: "Año",
		day: "Día",
		today: "Hoy",
		unavailable: "No disponible",
		cancel: "Cancelar",
		confirm: "Confirmar",
		days: (e) => `+${e} días`
	}
}, J = (e, t) => ({
	...er[O(e)],
	...t
});
// packages/webcomponent/dist/pickers/dialog.js
function tr({ container: e, field: t }, n, r) {
	let i = G("lu-date-input__button", "", W("span", {
		class: "lu-date-input__icon",
		"aria-hidden": "true"
	}));
	i.setAttribute("aria-haspopup", "dialog");
	let a = W("dialog", { class: `lu-picker lu-${n}` });
	e.append(i, a);
	let o = t.inputMode, s = !0, c = !1, l, u = () => {
		let e = t.getBoundingClientRect(), n = a.offsetHeight, r = e.bottom + 4, i = r + n > innerHeight && e.top - n - 4 >= 0 ? e.top - n - 4 : r, o = Math.max(4, Math.min(e.left, innerWidth - a.offsetWidth - 4));
		a.style.setProperty("--lu-picker-top", `${Math.max(4, Math.min(i, innerHeight - n - 4))}px`), a.style.setProperty("--lu-picker-left", `${o}px`);
	}, d = () => {
		c || a.open || (a.showModal(), r(a), u(), l.onOpen?.());
	}, f = () => a.close(), p = (e) => {
		!s && e.cancelable && e.preventDefault();
	}, m = () => {
		s || d();
	}, h = (e) => {
		e.key === "ArrowDown" && (e.altKey || !s) && (e.preventDefault(), d());
	};
	return i.addEventListener("mousedown", (e) => e.preventDefault()), i.addEventListener("click", d), t.addEventListener("beforeinput", p), t.addEventListener("click", m), t.addEventListener("keydown", h), a.addEventListener("click", (e) => {
		e.target === a && f();
	}), a.addEventListener("close", () => {
		t.focus(), l.onClose?.();
	}), {
		box: a,
		close: f,
		update(e, n) {
			l = e, s = n.typing !== !1, c = e.disabled || e.readOnly, i.disabled = c, i.setAttribute("aria-label", J(e.locale, n.texts).open), t.inputMode = s ? o : "none", c && a.open && f();
		},
		destroy() {
			t.removeEventListener("beforeinput", p), t.removeEventListener("click", m), t.removeEventListener("keydown", h), t.inputMode = o, i.remove(), a.remove();
		}
	};
}
// packages/webcomponent/dist/pickers/calendar.js
function nr(e) {
	let t = new Intl.Locale(e), n = t.getWeekInfo ? t.getWeekInfo() : t.weekInfo;
	return n ? n.firstDay % 7 : +!/-(US|BR|CA|MX|JP|IL|IN|ZA)\b/.test(e);
}
var Y = (e, t) => {
	let n = K(e.getUTCFullYear(), e.getUTCMonth() + 1 + t, 1), r = K(n.getUTCFullYear(), n.getUTCMonth() + 2, 0).getUTCDate();
	return n.setUTCDate(Math.min(e.getUTCDate(), r)), n;
}, X = (e, t) => new Date(e.getTime() + t * 864e5);
function t(e = {}) {
	return {
		type: "calendar",
		config: e,
		attach(t) {
			let n, r = e, i = /* @__PURE__ */ new Date(0), a, o = "", s = () => n.value.slice(0, 10), c = () => n.value.slice(11) || o, l = () => dn(r.zone || n.time?.zone), u = tr(t, "calendar", () => {
				i = new Date(s() || l()), o = "", d.replaceChildren(), g(!0), (a = n.time?.row({
					time: c(),
					locale: n.locale,
					custom: r.texts,
					chosen(e) {
						o = e, s() && t.select(`${s()}T${e}`, !0);
					},
					done: u.close
				})) && d.append(a);
			}), { box: d } = u, f = (e) => {
				if (!n.check(e)) {
					if (n.time) {
						let n = c();
						t.select(n ? `${e}T${n}` : e, !0), r.closeOnSelect && n ? u.close() : p(e, !0);
					} else t.select(e), r.closeOnSelect === !1 ? (n.value = e, p(e, !0)) : u.close();
				}
			}, p = (e, t = !1) => {
				let n = new Date(e);
				n.getUTCFullYear() < 1 || n.getUTCFullYear() > 9999 || (i = n, g(t));
			}, m = () => ({
				value: n.value,
				locale: n.locale,
				check: n.check,
				select: f,
				show: (e) => p(e, !0),
				close: u.close
			});
			function h(e) {
				let t = r.firstDay ?? nr(n.locale || navigator.language), a = q(n.locale, { weekday: "short" }), o = q(n.locale, { weekday: "long" }), c = q(n.locale, { dateStyle: "full" }), u = q(n.locale, {
					month: "long",
					year: "numeric"
				})(e), d = l(), p = W("tr");
				for (let e = 0; e < 7; e++) {
					let n = K(2e3, 1, 2 + t + e);
					p.append(W("th", {
						scope: "col",
						abbr: o(n)
					}, a(n)));
				}
				let m = W("tbody"), h = (e.getUTCDay() - t + 7) % 7, g = X(Y(e, 1), -1).getUTCDate();
				for (let t = 0; t < h + g; t += 7) {
					let a = W("tr");
					for (let o = 0; o < 7; o++) {
						let l = t + o - h + 1;
						if (l < 1 || l > g) {
							a.append(W("td"));
							continue;
						}
						let u = X(e, l - 1), p = ln(u), m = n.check(p), _ = {
							date: p,
							day: l,
							selected: p === s(),
							today: p === d,
							reason: m
						}, v = r.renderDay?.(_), y = [c(u), typeof v == "string" ? v : v?.textContent];
						m && y.push(J(n.locale, r.texts).unavailable);
						let b = G("lu-calendar__day", y.filter(Boolean).join(", "), String(l));
						v && b.append(W("span", { class: "lu-calendar__extra" }, v)), b.tabIndex = p === ln(i) ? 0 : -1, b.dataset.date = p, m && b.setAttribute("aria-disabled", "true"), _.today && b.setAttribute("aria-current", "date"), b.addEventListener("click", () => f(p)), a.append(W("td", { "aria-selected": String(_.selected) }, b));
					}
					m.append(a);
				}
				return W("table", {
					class: "lu-calendar__grid",
					role: "grid"
				}, W("caption", {}, u), W("thead", {}, p), m);
			}
			function g(e) {
				let t = W("div", { class: "lu-picker__content" }), a = J(n.locale, r.texts);
				d.setAttribute("aria-label", a.open), r.renderHeader && t.append(r.renderHeader(m())), t.append(function() {
					let e = J(n.locale, r.texts), t = G("lu-calendar__previous", e.previous, "‹"), a = G("lu-calendar__next", e.next, "›");
					t.addEventListener("click", () => {
						p(Y(i, -1)), d.querySelector(".lu-calendar__previous").focus();
					}), a.addEventListener("click", () => {
						p(Y(i, 1)), d.querySelector(".lu-calendar__next").focus();
					});
					let o = q(n.locale, { month: "long" }), s = W("select", {
						class: "lu-calendar__month",
						"aria-label": e.month
					});
					for (let e = 1; e <= 12; e++) s.append(new Option(o(K(2e3, e, 1)), String(e)));
					s.value = String(i.getUTCMonth() + 1);
					let c = i.getUTCFullYear(), l = W("select", {
						class: "lu-calendar__year",
						"aria-label": e.year
					}), [u, f] = un(c, n.min, n.max);
					for (let e = u; e <= f; e++) l.append(new Option(String(e)));
					l.value = String(c);
					for (let [e, t] of [[s, "month"], [l, "year"]]) e.addEventListener("change", () => {
						p(Y(i, (+l.value - c) * 12 + +s.value - i.getUTCMonth() - 1)), d.querySelector(`.lu-calendar__${t}`).focus();
					});
					return W("div", { class: "lu-calendar__header" }, t, s, l, a);
				}());
				let o = W("div", { class: "lu-calendar__months" }), s = K(i.getUTCFullYear(), i.getUTCMonth() + 1, 1);
				for (let e = 0; e < (r.months || 1); e++) o.append(h(Y(s, e)));
				if (t.append(o), r.renderFooter) t.append(r.renderFooter(m()));
				else {
					let e = G("lu-calendar__today", a.today, a.today);
					e.addEventListener("click", () => p(l(), !0)), t.append(W("div", { class: "lu-calendar__footer" }, e));
				}
				let c = !!d.querySelector(".lu-calendar__day:focus"), u = d.querySelector(".lu-picker__content");
				u ? u.replaceWith(t) : d.prepend(t), (e || c) && d.querySelector(".lu-calendar__day[tabindex=\"0\"]").focus();
			}
			return d.addEventListener("keydown", (e) => {
				if (!e.target.classList.contains("lu-calendar__day")) return;
				let t = r.firstDay ?? nr(n.locale || navigator.language), a = (i.getUTCDay() - t + 7) % 7, o = {
					ArrowLeft: () => X(i, -1),
					ArrowRight: () => X(i, 1),
					ArrowUp: () => X(i, -7),
					ArrowDown: () => X(i, 7),
					Home: () => X(i, -a),
					End: () => X(i, 6 - a),
					PageUp: () => Y(i, e.shiftKey ? -12 : -1),
					PageDown: () => Y(i, e.shiftKey ? 12 : 1)
				}[e.key];
				o && (e.preventDefault(), p(o(), !0));
			}), {
				update(e, t) {
					if (n = e, r = t, u.update(n, r), d.open) {
						g(!1);
						let e = a?.querySelector("input"), t = n.value.slice(11, 16);
						e && t && e !== document.activeElement && (e.value = t);
					}
				},
				destroy: u.destroy
			};
		}
	};
}
// packages/webcomponent/dist/pickers/wheels.js
var ir = 44, Z = (e, t) => Array.from({ length: t - e + 1 }, (t, n) => e + n);
function n(e = {}) {
	return {
		type: "wheels",
		config: e,
		attach(t) {
			let n, r = e, a = {}, s = {}, c, l = {}, u = tr(t, "wheels", (e) => {
				let t = i(n.value.slice(0, 10)) || i(dn(r.zone || n.time?.zone)), [o, c, u] = n.value.slice(11).split(":").map(Number);
				a = {
					d: t.day,
					M: t.month,
					y: t.year,
					H: o,
					m: c,
					s: u
				}, n.time && !n.value.slice(11) && Object.assign(a, n.time.now()), Object.keys(l).forEach(v), e.replaceChildren(x()), b(), s[h()[0].name].focus();
			}), { box: d } = u, f = (e) => o({
				year: e.y,
				month: e.M,
				day: e.d
			}), p = (e) => n.time ? `${f(e)}T${n.time.write(e)}` : f(e);
			function h() {
				let e = J(n.locale, r.texts), t = q(n.locale, { month: n.time ? "short" : "long" }), i = (e, n, r) => ({
					name: e,
					label: n,
					values: r,
					read: (t) => t[e],
					write: (t, n) => {
						t[e] = n;
					},
					text: (n) => e === "M" ? t(K(2e3, n, 1)) : String(n)
				}), [o, s] = un(a.y, n.min, n.max), c = K(a.y, a.M + 1, 0).getUTCDate(), l = {
					d: () => i("d", e.day, Z(1, c)),
					M: () => i("M", e.month, Z(1, 12)),
					y: () => i("y", e.year, Z(o, s))
				}, u = m(n.locale).match(/d+|M+|y+/g), d = n.time?.columns(n.locale, r.texts) || [];
				return [...u.map((e) => l[e[0]]()), ...d];
			}
			let g = (e) => h().find((t) => t.name === e), _ = ({ name: e, values: t }) => t[Math.max(0, Math.min(t.length - 1, Math.round(s[e].scrollTop / ir)))];
			function v(e) {
				clearTimeout(l[e]), delete l[e];
			}
			function y(e, t) {
				for (v(e.name), e.write(a, t); !$(a.y, a.M, a.d);) a.d--;
				b();
			}
			function b() {
				for (let e of h()) {
					let { name: t, values: r } = e, i = s[t], o = `${r[0]}:${r.length}`, c = i.dataset.values !== o;
					if (c) {
						i.dataset.values = o, i.replaceChildren();
						for (let t of r) {
							let n = W("div", {
								role: "option",
								id: `${i.id}-${t}`,
								class: "lu-wheels__item"
							}, e.text(t));
							n.addEventListener("click", () => y(e, t)), i.append(n);
						}
					}
					let l = e.read(a);
					Array.from(i.children).forEach((i, o) => {
						let s = { ...a };
						e.write(s, r[o]);
						let c = "dMy".includes(t) ? f(s) : p(s), u = $(s.y, s.M, s.d) && !!n.check(c);
						i.setAttribute("aria-selected", String(r[o] === l)), i.setAttribute("aria-disabled", String(u));
					}), i.setAttribute("aria-activedescendant", `${i.id}-${l}`), (c || i.dataset.at !== String(l)) && (i.dataset.at = String(l), i.scrollTop = r.indexOf(l) * ir);
				}
				c.disabled = !!n.check(p(a));
			}
			function ee({ name: e, label: t }) {
				let n = `lu-wheel-${e}-${Math.random().toString(36).slice(2, 8)}`, r = W("div", {
					class: `lu-wheels__wheel lu-wheels__wheel--${e}`,
					role: "listbox",
					tabindex: 0,
					"aria-label": t,
					id: n
				});
				return r.addEventListener("keydown", (t) => {
					let n = {
						ArrowUp: -1,
						ArrowDown: 1,
						PageUp: -5,
						PageDown: 5
					};
					if (!(t.key in n)) return;
					t.preventDefault();
					let r = g(e), i = r.values.indexOf(r.read(a)) + n[t.key];
					y(r, r.values[Math.max(0, Math.min(r.values.length - 1, i))]);
				}), r.addEventListener("scroll", () => {
					v(e), l[e] = setTimeout(() => {
						delete l[e], r.isConnected && d.open && y(g(e), _(g(e)));
					}, 120);
				}), s[e] = r;
			}
			function x() {
				let e = J(n.locale, r.texts);
				d.setAttribute("aria-label", e.open);
				let i = G("lu-wheels__cancel", e.cancel, e.cancel);
				return c = G("lu-wheels__confirm", e.confirm, e.confirm), i.addEventListener("click", u.close), c.addEventListener("click", () => {
					for (let e of Object.keys(l)) y(g(e), _(g(e)));
					n.check(p(a)) || (t.select(p(a)), u.close());
				}), W("div", { class: "lu-picker__content" }, W("div", { class: "lu-wheels__header" }, i, c), W("div", { class: "lu-wheels__columns" }, ...h().map(ee)));
			}
			return {
				update(e, t) {
					n = e, r = t, u.update(n, r), d.open && b();
				},
				destroy() {
					Object.keys(l).forEach(v), u.destroy();
				}
			};
		}
	};
}
// packages/webcomponent/dist/pickers/index.js
function r(e, t, n = "(pointer: coarse) and (max-width: 599px)") {
	return matchMedia(n).matches ? e : t;
}
// packages/webcomponent/dist/addons/index.js
var ar = {
	en: "Clear date",
	pt: "Limpar data",
	es: "Borrar fecha"
};
function or(e = {}) {
	return {
		type: "clear",
		config: e,
		attach({ field: e, select: t }) {
			let n = G("lu-date-input__clear", "", W("span", {
				class: "lu-date-input__cross",
				"aria-hidden": "true"
			}, "×"));
			return n.addEventListener("mousedown", (e) => e.preventDefault()), n.addEventListener("click", () => {
				t(""), e.focus();
			}), e.after(n), {
				update(e, t) {
					let { label: r } = t;
					n.setAttribute("aria-label", r || ar[O(e.locale)]), n.hidden = !e.filled || e.disabled || e.readOnly;
				},
				destroy: () => n.remove()
			};
		}
	};
}
export { r as byDevice, t as calendar, or as clearButton, n as wheels };
