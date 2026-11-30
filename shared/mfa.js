/*
  MDCEO Portal - Two-step verification (TOTP / Google Authenticator)
  -------------------------------------------------------------------
  Uses Supabase Auth MFA (TOTP). Shared by index.html (login step),
  auth-guard.js (every protected page) and settings.html (enable / disable).

  Who must use it:  admin, super_admin and engineers (is_engineer).
  Everyone else (limited, no_files, contractor) can switch it on from Settings.
  Change REQUIRED_FOR below to widen / narrow that rule - it is the only place.

  Prerequisite: MFA (TOTP) must be enabled for the Supabase project
  (Dashboard > Authentication > Sign In / Providers > Multi-Factor).

  Public API (window.MDCEO_MFA):
    isRequired(profile, role)             -> boolean
    gate(client, profile, role)           -> 'ok' | 'verify' | 'enroll'
    renderChallenge(el, opts)             -> asks for the 6-digit code
    renderEnroll(el, opts)                -> QR code + first-code confirmation
    renderSettings(el, ctx)               -> status card with enable / disable
    t(key)                                -> UI string in the current language
*/
(function () {
    const REQUIRED_FOR = function (profile, role) {
        return role === 'admin' || role === 'super_admin' || !!(profile && profile.is_engineer);
    };

    const TEXT = {
        en: {
            challengeTitle: 'Two-step verification',
            challengeText: 'Enter the 6-digit code from your authenticator app.',
            enrollTitle: 'Set up two-step verification',
            enrollText: 'Scan this QR code with Google Authenticator (or any authenticator app), then enter the 6-digit code it shows.',
            enrollRequired: 'Two-step verification is required for your account.',
            secretLabel: "Can't scan? Enter this key manually:",
            codeLabel: '6-digit code',
            verify: 'Verify',
            verifying: 'Verifying...',
            signOut: 'Sign out',
            cancel: 'Cancel',
            badCode: 'Invalid or expired code. Check your phone and try again.',
            enrollFail: 'Could not start the setup. Please try again.',
            noFactor: 'No authenticator is registered for this account. Contact your administrator.',
            settingsTitle: 'Two-step verification',
            settingsIntro: 'Add a second layer of protection with an authenticator app.',
            statusOn: 'Enabled',
            statusOff: 'Not enabled',
            enable: 'Enable',
            disable: 'Disable',
            requiredNote: 'Required for your role - it cannot be turned off.',
            disableConfirm: 'Turn off two-step verification for this account?',
            disableFail: 'Could not turn it off. Please try again.',
            enabledOk: 'Two-step verification is now enabled.'
        },
        ar: {
            challengeTitle: 'التحقق بخطوتين',
            challengeText: 'أدخل الكود المكوّن من 6 أرقام من تطبيق المصادقة.',
            enrollTitle: 'إعداد التحقق بخطوتين',
            enrollText: 'امسح رمز QR هذا بتطبيق Google Authenticator (أو أي تطبيق مصادقة)، ثم أدخل الكود المكوّن من 6 أرقام الذي يظهر فيه.',
            enrollRequired: 'التحقق بخطوتين مطلوب لحسابك.',
            secretLabel: 'لا يمكنك المسح؟ أدخل هذا المفتاح يدويًا:',
            codeLabel: 'الكود (6 أرقام)',
            verify: 'تحقق',
            verifying: 'جاري التحقق...',
            signOut: 'تسجيل الخروج',
            cancel: 'إلغاء',
            badCode: 'الكود غير صحيح أو منتهي. راجع هاتفك وحاول مرة أخرى.',
            enrollFail: 'تعذر بدء الإعداد. حاول مرة أخرى.',
            noFactor: 'لا يوجد تطبيق مصادقة مسجل لهذا الحساب. تواصل مع الأدمن.',
            settingsTitle: 'التحقق بخطوتين',
            settingsIntro: 'أضف طبقة حماية ثانية باستخدام تطبيق المصادقة.',
            statusOn: 'مفعّل',
            statusOff: 'غير مفعّل',
            enable: 'تفعيل',
            disable: 'إيقاف',
            requiredNote: 'مطلوب لصلاحيتك - لا يمكن إيقافه.',
            disableConfirm: 'هل تريد إيقاف التحقق بخطوتين لهذا الحساب؟',
            disableFail: 'تعذر الإيقاف. حاول مرة أخرى.',
            enabledOk: 'تم تفعيل التحقق بخطوتين.'
        }
    };

    const keyFor = key => 'mfa.' + key;
    window.registerDictionary(Object.fromEntries(Object.entries(TEXT).map(([lang, entries]) =>
        [lang, Object.fromEntries(Object.entries(entries).map(([key, value]) => [keyFor(key), value]))])));
    function t(key) { return window.T(keyFor(key)); }

    function injectStyle() {
        if (document.getElementById('mfa-style')) return;
        const s = document.createElement('style');
        s.id = 'mfa-style';
        s.textContent =
            '.mfa-box{font-family:inherit;color:#0f172a}' +
            '.mfa-box p{margin:0 0 14px;line-height:1.7;color:#475569;font-size:14px}' +
            '.mfa-box .mfa-qr{display:block;margin:6px auto 12px;width:180px;height:180px;border:1px solid #e2e8f0;border-radius:10px;padding:6px;background:#fff}' +
            '.mfa-box .mfa-secret{display:block;direction:ltr;text-align:center;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:13px;background:#f1f5f9;border-radius:8px;padding:8px;margin:4px 0 14px;word-break:break-all;user-select:all}' +
            '.mfa-box label{display:block;font-weight:700;font-size:14px;margin-bottom:6px}' +
            '.mfa-box input.mfa-code{width:100%;box-sizing:border-box;direction:ltr;text-align:center;letter-spacing:.5em;font-size:22px;font-weight:700;padding:12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;outline:none}' +
            '.mfa-box input.mfa-code:focus{border-color:#1e40af;background:#fff;box-shadow:0 0 0 3px rgba(30,64,175,.15)}' +
            '.mfa-box .mfa-err{color:#dc2626;font-size:13px;font-weight:600;min-height:1.4em;margin:8px 0}' +
            '.mfa-box .mfa-ok{color:#15803d;font-size:13px;font-weight:600;margin:8px 0}' +
            '.mfa-box .mfa-row{display:flex;gap:10px;margin-top:6px}' +
            '.mfa-box button{flex:1;font:inherit;font-weight:700;padding:11px;border-radius:8px;cursor:pointer;border:1px solid #cbd5e1;background:#fff;color:#0f172a}' +
            '.mfa-box button.mfa-primary{background:#1e40af;border-color:#1e40af;color:#fff}' +
            '.mfa-box button:disabled{opacity:.6;cursor:not-allowed}' +
            '.mfa-box .mfa-status{display:inline-block;padding:3px 12px;border-radius:999px;font-weight:700;font-size:13px;margin-bottom:12px}' +
            '.mfa-box .mfa-status.on{background:#d1fae5;color:#065f46}.mfa-box .mfa-status.off{background:#fee2e2;color:#991b1b}';
        document.head.appendChild(s);
    }

    function h(tag, props, kids) {
        const el = document.createElement(tag);
        Object.keys(props || {}).forEach(function (k) {
            if (k === 'text') el.textContent = props[k];
            else if (k.startsWith('data-')) el.setAttribute(k, props[k]);
            else if (k === 'class') el.className = props[k];
            else el[k] = props[k];
        });
        (kids || []).forEach(function (c) { if (c) el.appendChild(c); });
        return el;
    }

    // ------------------------------------------------------------------
    // Decide what the user must do right now.
    //   'ok'     - nothing (already aal2, or MFA not needed / not set up)
    //   'verify' - has a verified authenticator, this session is still aal1
    //   'enroll' - MFA is required for this role but not set up yet
    // ------------------------------------------------------------------
    async function gate(client, profile, role) {
        try {
            const res = await client.auth.mfa.getAuthenticatorAssuranceLevel();
            const aal = res && res.data;
            if (!aal) throw (res && res.error) || new Error('no AAL data');
            if (aal.currentLevel === 'aal2') return 'ok';
            if (aal.nextLevel === 'aal2') return 'verify';
            return REQUIRED_FOR(profile, role) ? 'enroll' : 'ok';
        } catch (e) {
            console.warn('MDCEO_MFA: could not read assurance level, not blocking', e);
            return 'ok';
        }
    }

    async function verifiedFactors(client) {
        const { data, error } = await client.auth.mfa.listFactors();
        if (error) throw error;
        return (data && data.totp) || [];
    }

    function codeForm(el, opts) {
        const input = h('input', { type: 'text', class: 'mfa-code', inputMode: 'numeric', dir: 'ltr', maxLength: 6, autocomplete: 'one-time-code', placeholder: '000000' });
        input.setAttribute('pattern', '[0-9]*');
        const err = h('div', { class: 'mfa-err', role: 'alert' });
        const submit = h('button', { type: 'submit', class: 'mfa-primary', text: t('verify'), 'data-i18n': keyFor('verify') });
        const row = h('div', { class: 'mfa-row' }, [submit]);
        if (opts.cancelLabel) {
            const c = h('button', { type: 'button', text: opts.cancelLabel });
            if (opts.cancelKey) c.setAttribute('data-i18n', keyFor(opts.cancelKey));
            c.addEventListener('click', function () { if (opts.onCancel) opts.onCancel(); });
            row.appendChild(c);
        }
        const form = h('form', {}, [h('label', { text: t('codeLabel'), 'data-i18n': keyFor('codeLabel') }), input, err, row]);
        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            const code = input.value.replace(/\D/g, '');
            err.removeAttribute('data-i18n'); err.textContent = '';
            if (code.length !== 6) { err.setAttribute('data-i18n', keyFor('badCode')); err.textContent = t('badCode'); input.focus(); return; }
            submit.disabled = true; submit.setAttribute('data-i18n', keyFor('verifying')); submit.textContent = t('verifying');
            try {
                const ok = await opts.verify(code);
                if (!ok) { err.setAttribute('data-i18n', keyFor('badCode')); err.textContent = t('badCode'); input.value = ''; input.focus(); }
            } catch (x) {
                err.setAttribute('data-i18n', keyFor('badCode')); err.textContent = t('badCode');
            } finally {
                submit.disabled = false; submit.setAttribute('data-i18n', keyFor('verify')); submit.textContent = t('verify');
            }
        });
        input.addEventListener('input', function () { input.value = input.value.replace(/\D/g, '').slice(0, 6); });
        return { form: form, input: input };
    }

    async function renderChallenge(el, opts) {
        injectStyle();
        el.textContent = '';
        const box = h('div', { class: 'mfa-box' });
        el.appendChild(box);
        let factor;
        try { factor = (await verifiedFactors(opts.client))[0]; } catch (e) { factor = null; }
        if (!factor) {
            box.appendChild(h('div', { class: 'mfa-err', text: t('noFactor'), 'data-i18n': keyFor('noFactor') }));
            if (opts.onCancel) {
                const b = h('button', { type: 'button', text: opts.cancelLabel || t('signOut') });
                if (!opts.cancelLabel) b.setAttribute('data-i18n', keyFor(opts.cancelKey || 'signOut'));
                b.addEventListener('click', opts.onCancel);
                box.appendChild(b);
            }
            return;
        }
        box.appendChild(h('p', { text: t('challengeText'), 'data-i18n': keyFor('challengeText') }));
        const f = codeForm(box, {
            cancelKey: opts.cancelLabel ? null : opts.cancelKey || 'signOut',
            cancelLabel: opts.onCancel ? (opts.cancelLabel || t(opts.cancelKey || 'signOut')) : null,
            onCancel: opts.onCancel,
            verify: async function (code) {
                const { error } = await opts.client.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code });
                if (error) return false;
                if (opts.onSuccess) await opts.onSuccess();
                return true;
            }
        });
        box.appendChild(f.form);
        f.input.focus();
    }

    async function renderEnroll(el, opts) {
        injectStyle();
        el.textContent = '';
        const box = h('div', { class: 'mfa-box' });
        el.appendChild(box);
        const client = opts.client;
        try {
            // A half-finished earlier attempt blocks a new enrollment - clear it first.
            const list = await client.auth.mfa.listFactors();
            const all = (list.data && list.data.all) || [];
            for (const f of all) {
                if (f.factor_type === 'totp' && f.status === 'unverified') await client.auth.mfa.unenroll({ factorId: f.id });
            }
            const { data, error } = await client.auth.mfa.enroll({
                factorType: 'totp',
                friendlyName: 'MDCEO-' + Math.random().toString(36).slice(2, 8)
            });
            if (error || !data) throw error || new Error('enroll failed');

            if (opts.required) box.appendChild(h('p', { text: t('enrollRequired'), 'data-i18n': keyFor('enrollRequired') }));
            box.appendChild(h('p', { text: t('enrollText'), 'data-i18n': keyFor('enrollText') }));
            const img = h('img', { class: 'mfa-qr', alt: 'QR' });
            img.src = data.totp.qr_code;
            box.appendChild(img);
            box.appendChild(h('p', { text: t('secretLabel'), 'data-i18n': keyFor('secretLabel') }));
            box.appendChild(h('code', { class: 'mfa-secret', text: data.totp.secret }));

            const factorId = data.id;
            const f = codeForm(box, {
                cancelKey: opts.cancelLabel ? null : opts.cancelKey || 'cancel',
            cancelLabel: opts.onCancel ? (opts.cancelLabel || t(opts.cancelKey || 'cancel')) : null,
                onCancel: async function () {
                    try { await client.auth.mfa.unenroll({ factorId: factorId }); } catch (e) { /* factor stays unverified, cleaned next time */ }
                    if (opts.onCancel) opts.onCancel();
                },
                verify: async function (code) {
                    const res = await client.auth.mfa.challengeAndVerify({ factorId: factorId, code: code });
                    if (res.error) return false;
                    if (opts.onSuccess) await opts.onSuccess();
                    return true;
                }
            });
            box.appendChild(f.form);
            f.input.focus();
        } catch (e) {
            console.error('MDCEO_MFA enroll failed', e);
            box.appendChild(h('div', { class: 'mfa-err', text: t('enrollFail'), 'data-i18n': keyFor('enrollFail') }));
            if (opts.onCancel) {
                const b = h('button', { type: 'button', text: opts.cancelLabel || t('cancel') });
                if (!opts.cancelLabel) b.setAttribute('data-i18n', keyFor(opts.cancelKey || 'cancel'));
                b.addEventListener('click', opts.onCancel);
                box.appendChild(b);
            }
        }
    }

    // Settings card: status + enable / disable.
    async function renderSettings(el, ctx) {
        injectStyle();
        const client = ctx.client;
        const required = REQUIRED_FOR(ctx.profile, ctx.role);
        async function draw(message) {
            el.textContent = '';
            let enrolled = false;
            try { enrolled = (await verifiedFactors(client)).length > 0; } catch (e) { /* show as not enabled */ }
            const box = h('div', { class: 'mfa-box' });
            box.appendChild(h('h2', { text: t('settingsTitle'), 'data-i18n': keyFor('settingsTitle') }));
            box.appendChild(h('p', { text: t('settingsIntro'), 'data-i18n': keyFor('settingsIntro') }));
            box.appendChild(h('span', { class: 'mfa-status ' + (enrolled ? 'on' : 'off'), text: enrolled ? t('statusOn') : t('statusOff'), 'data-i18n': keyFor(enrolled ? 'statusOn' : 'statusOff') }));
            if (message) box.appendChild(h('div', { class: 'mfa-ok', text: t(message), 'data-i18n': keyFor(message) }));
            const mount = h('div');
            if (!enrolled) {
                const b = h('button', { type: 'button', class: 'mfa-primary', text: t('enable'), 'data-i18n': keyFor('enable') });
                b.style.maxWidth = '220px';
                b.addEventListener('click', function () {
                    b.remove();
                    renderEnroll(mount, {
                        client: client, required: false,
                        onSuccess: function () { return draw('enabledOk'); },
                        onCancel: function () { draw(); }
                    });
                });
                box.appendChild(b);
            } else if (required) {
                box.appendChild(h('p', { text: t('requiredNote'), 'data-i18n': keyFor('requiredNote') }));
            } else {
                const b = h('button', { type: 'button', text: t('disable'), 'data-i18n': keyFor('disable') });
                b.style.maxWidth = '220px';
                b.addEventListener('click', async function () {
                    if (!window.confirm(t('disableConfirm'))) return;
                    try {
                        const factors = await verifiedFactors(client);
                        for (const f of factors) {
                            const { error } = await client.auth.mfa.unenroll({ factorId: f.id });
                            if (error) throw error;
                        }
                        draw();
                    } catch (e) {
                        console.error('MDCEO_MFA disable failed', e);
                        box.appendChild(h('div', { class: 'mfa-err', text: t('disableFail'), 'data-i18n': keyFor('disableFail') }));
                    }
                });
                box.appendChild(b);
            }
            box.appendChild(mount);
            el.appendChild(box);
        }
        await draw();
        // Re-draw when the portal language is switched.
        document.addEventListener('portal:languagechange', function () {
            window.applyTranslations(el);
        });
    }

    window.MDCEO_MFA = {
        isRequired: function (profile, role) { return REQUIRED_FOR(profile, role); },
        gate: gate,
        renderChallenge: renderChallenge,
        renderEnroll: renderEnroll,
        renderSettings: renderSettings,
        t: t
    };
})();
