/* P4S button tracker: counts clicks on important buttons in GoatCounter (as events, no personal data). */
(function () {
  var host = location.pathname.indexOf('/pacebeeper') === 0 ? 'pb' : 'site';
  // Pace Beeper buttons by id -> event name
  var IDS = {
    startBtn: 'pb-start-workout', tGo: 'pb-free-workout-start', uGo: 'pb-use-code', offerBtn: 'pb-unlock-offer-bar',
    saveW: 'pb-save-workout', shareW: 'pb-share-workout', xOpen: 'pb-other-devices', xCopy: 'pb-copy-link',
    doneShare: 'pb-share-to-story', doneDl: 'pb-save-image', mMix: 'pb-mixed-ladder', testBtn: 'pb-test-sound',
    gnew: 'pb-coach-new-group', gjoin: 'pb-coach-join-group', gall: 'pb-coach-start-everyone', gsend: 'pb-coach-send-workout'
  };
  // Never count these (close, cancel, pause and similar)
  var SKIP = /^(uClose|xClose|doneX|saveNo|pauseBtn|skipBtn|stopBtn|lsNo|mixAdd|saveOk|gready)$/;
  function slug(s) {
    return (s || '').toLowerCase().replace(/\$/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  }
  function nameFor(el) {
    if (el.id && IDS[el.id]) return IDS[el.id];
    if (el.id && SKIP.test(el.id)) return null;
    var href = el.getAttribute('href') || '';
    var page = location.pathname.split('/').pop().replace('.html', '') || 'home';
    // Guide table-of-contents jumps are not important buttons
    if (page === 'guide' && href.charAt(0) === '#' && href !== '#faq') return null;
    if (/buy\.stripe\.com/.test(href)) return host + '-buy-' + page;
    if (/forms\.gle|docs\.google\.com\/forms/.test(href)) return host + '-form-' + slug(el.innerText || el.textContent);
    if (/ig\.me|instagram\.com/.test(href)) return host + '-instagram-dm';
    if (/\/pacebeeper\/?$|^\.\/$/.test(href)) return host + '-open-pace-beeper-' + page;
    // On the Pace Beeper app itself, only the buttons named above and real page links count
    if (host === 'pb' && (page === 'home' || page === 'index') && (el.tagName === 'BUTTON' || href.charAt(0) === '#' || !href)) return null;
    var t = slug(el.innerText || el.textContent || el.getAttribute('aria-label') || el.id);
    if (!t) return null;
    return host + '-' + (page === 'home' || page === 'index' ? '' : page + '-') + t;
  }
  var queue = [];
  function send(n) {
    var g = window.goatcounter;
    if (g && g.count) g.count({ path: n, title: n, event: true });
    else queue.push(n);
  }
  setInterval(function () {
    if (queue.length && window.goatcounter && window.goatcounter.count) {
      var q = queue.splice(0); for (var i = 0; i < q.length; i++) send(q[i]);
    }
  }, 1000);
  document.addEventListener('click', function (e) {
    try {
      var el = e.target.closest ? e.target.closest('a,button') : null;
      if (!el || el.hasAttribute('data-goatcounter-click')) return; // already counted by GoatCounter itself
      var n = nameFor(el);
      if (n) send(n);
    } catch (err) {}
  }, true);
})();
