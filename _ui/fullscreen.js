// GitHub Pages の ゲームページに 全画面ボタンを 出す（tools/pages-deploy.ps1 が _pages/_ui/fullscreen.js に 置き、
// 各ゲームの index.html に <script src="../_ui/fullscreen.js?v=…" data-orient="landscape"> を 入れる）。
//
// パソコン: 右下に 全画面ボタン。マウスを うごかすと 出て、2.5秒 うごかさないと 消える。
// スマホ:   さいしょに「タップして はじめる」を 出し、タップで 全画面＋横むき固定。
//           全画面を ぬけたら 右下の ボタンで もどれる。
// iPhone の Safari は ページの 全画面が できない（Apple の 制限）ので なにも 出さない。
(function () {
	'use strict';
	var me = document.currentScript;
	var orient = (me && me.getAttribute('data-orient')) || '';
	var root = document.documentElement;
	var request = root.requestFullscreen || root.webkitRequestFullscreen;
	var enabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
	if (!request || !enabled) return;

	var touch = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;

	function isFull() {
		return !!(document.fullscreenElement || document.webkitFullscreenElement);
	}
	function focusGame() {
		var c = document.getElementById('canvas');
		if (c) c.focus();
	}
	function enter() {
		var p;
		try { p = request.call(root, { navigationUI: 'hide' }); } catch (e) { p = null; }
		if (orient && touch && screen.orientation && screen.orientation.lock) {
			Promise.resolve(p).then(function () {
				return screen.orientation.lock(orient);
			}).catch(function () {});
		}
		focusGame();
	}
	function exit() {
		var f = document.exitFullscreen || document.webkitExitFullscreen;
		if (f) f.call(document);
		focusGame();
	}

	var css = document.createElement('style');
	css.textContent =
		'#fs-btn{position:fixed;right:10px;bottom:10px;z-index:1000;width:44px;height:44px;padding:0;border:0;' +
		'border-radius:10px;background:rgba(0,0,0,.55);color:#fff;cursor:pointer;display:flex;align-items:center;' +
		'justify-content:center;opacity:.85;transition:opacity .3s;-webkit-tap-highlight-color:transparent}' +
		'#fs-btn:hover{opacity:1;background:rgba(0,0,0,.75)}' +
		'#fs-btn.fs-hide{opacity:0;pointer-events:none}' +
		'#fs-btn svg{width:26px;height:26px}' +
		'#fs-tap{position:fixed;inset:0;z-index:1001;background:rgba(0,0,0,.6);color:#fff;display:flex;' +
		'flex-direction:column;align-items:center;justify-content:center;gap:12px;' +
		'font-family:"Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif;-webkit-user-select:none;user-select:none}' +
		'#fs-tap b{font-size:min(28px,6vw);white-space:nowrap;padding:14px 32px;border:3px solid #fff;border-radius:40px;background:rgba(255,255,255,.12)}' +
		'#fs-tap span{font-size:15px;opacity:.85}';
	document.head.appendChild(css);

	var ICON_IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' +
		'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
	var ICON_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' +
		'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';

	var btn = document.createElement('button');
	btn.id = 'fs-btn';
	btn.type = 'button';
	// ボタンが フォーカスを うばうと ゲームに キー入力が いかなくなる
	btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
	btn.addEventListener('click', function (e) {
		e.stopPropagation();
		if (isFull()) exit(); else enter();
	});

	var hideTimer = 0;
	function poke() {
		btn.classList.remove('fs-hide');
		clearTimeout(hideTimer);
		if (!touch) hideTimer = setTimeout(function () { btn.classList.add('fs-hide'); }, 2500);
	}
	function update() {
		var full = isFull();
		btn.innerHTML = full ? ICON_OUT : ICON_IN;
		btn.title = btn.ariaLabel = full ? '全画面を やめる (Esc)' : '全画面';
		// スマホの 全画面中は ボタンを 出さない（もどるのは OS の 操作で）
		if (touch && full) { clearTimeout(hideTimer); btn.classList.add('fs-hide'); } else poke();
	}
	document.addEventListener('fullscreenchange', update);
	document.addEventListener('webkitfullscreenchange', update);
	if (!touch) document.addEventListener('mousemove', poke, { passive: true });

	function start() {
		document.body.appendChild(btn);
		update();
		if (!touch || isFull()) return;
		var tap = document.createElement('div');
		tap.id = 'fs-tap';
		tap.innerHTML = '<b>▶ タップして はじめる</b><span>ぜんがめんに なります</span>';
		btn.classList.add('fs-hide');
		tap.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation();
			tap.remove();
			enter();
			update();
		});
		document.body.appendChild(tap);
	}
	if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
}());
