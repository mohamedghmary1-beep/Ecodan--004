// Shared assets use the release version in their URLs. HTML deploy checks
// still run in the background for an already-open page.
function checkPortalRelease() {
    var RELOAD_COOLDOWN_MS = 5 * 60 * 1000;  // at most one forced reload per 5 minutes for this page
    var CHECK_INTERVAL_MS = 60 * 1000;       // don't even run the check again within 1 minute of the last one

    var path = location.pathname;
    var VKEY = 'pageFingerprint::' + path;          // last CONFIRMED fingerprint
    var PKEY = 'pagePendingFingerprint::' + path;   // a new value seen once, awaiting confirmation
    var RKEY = 'pageLastForcedReload::' + path;      // sessionStorage: last time we forced a reload
    var CKEY = 'pageLastCheckedAt::' + path;         // sessionStorage: last time we ran a check at all

    // Throttle: don't even hit the server to check more than once a minute
    // per tab. This alone stops any "every couple seconds" behavior, since
    // fast successive page loads/navigations in the same tab will just skip
    // the check entirely until the interval has passed.
    try {
        var lastChecked = Number(sessionStorage.getItem(CKEY) || 0);
        if (Date.now() - lastChecked < CHECK_INTERVAL_MS) return;
        sessionStorage.setItem(CKEY, String(Date.now()));
    } catch { return; }

    // Strips old "_cb" / "_r" cache-busting params this script itself adds,
    // so they don't pile up in the address bar across repeated reloads.
    function stripCacheBustParams(search) {
        if (!search) return '';
        var kept = search
            .replace(/^\?/, '')
            .split('&')
            .filter(function (part) {
                return part && part.indexOf('_cb=') !== 0 && part.indexOf('_r=') !== 0;
            });
        return kept.length ? '?' + kept.join('&') : '';
    }

    // Normalizes an ETag/Last-Modified value so that harmless variance
    // (weak-validator prefix, quoting, gzip/br compression-variant suffixes
    // some CDNs append) doesn't get mistaken for a genuinely new deployment.
    function normalizeFingerprint(fp) {
        if (!fp) return fp;
        return fp
            .replace(/^W\//, '')
            .replace(/"/g, '')
            .replace(/-(gzip|br|deflate)$/i, '')
            .trim();
    }

    var cleanSearch = stripCacheBustParams(location.search);
    var bustParam = '_cb=' + Date.now();
    var checkUrl = path + cleanSearch + (cleanSearch ? '&' : '?') + bustParam;

    fetch(checkUrl, { method: 'HEAD', cache: 'no-store' })
        .then(function (res) {
            var rawFp = res.headers.get('etag') || res.headers.get('last-modified');
            if (!rawFp) return;
            var fp = normalizeFingerprint(rawFp);
            var prev = localStorage.getItem(VKEY);

            // First time ever checking this page on this device: just record
            // a baseline, never reload on a "first sight".
            if (!prev) {
                localStorage.setItem(VKEY, fp);
                return;
            }

            if (prev === fp) {
                // Confirmed stable — clear any leftover pending candidate.
                localStorage.removeItem(PKEY);
                return;
            }

            // fp differs from the last CONFIRMED value. Don't trust a single
            // mismatch on its own (CDN edge-node variance can produce a
            // one-off false positive) — only act once we see the SAME new
            // value on two separate checks in a row.
            var pending = localStorage.getItem(PKEY);
            if (pending !== fp) {
                localStorage.setItem(PKEY, fp);
                return;
            }

            // Seen this exact new value twice now — treat it as a real
            // deploy. Still respect the reload cooldown as a last safeguard.
            var lastReload = Number(sessionStorage.getItem(RKEY) || 0);
            if (Date.now() - lastReload < RELOAD_COOLDOWN_MS) return;

            localStorage.setItem(VKEY, fp);
            localStorage.removeItem(PKEY);
            sessionStorage.setItem(RKEY, String(Date.now()));
            location.replace(path + cleanSearch + (cleanSearch ? '&' : '?') + '_r=' + Date.now());
        })
        .catch(function () { /* network hiccup — ignore, don't block the page */ });
}

if (window === window.top) {
    window.setTimeout(() => {
        if (document.visibilityState === 'visible') checkPortalRelease();
    }, 2500);
}
