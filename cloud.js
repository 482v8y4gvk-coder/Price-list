/* ربط البرنامج بحسابك على Firebase: تسجيل الدخول وقاعدة Firestore.
   ما في شي بدك تعدّله هون. إعدادات مشروعك بملف firebase-config.js */
(() => {
  const SDK = 'https://www.gstatic.com/firebasejs/12.12.0/';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const say = m => dispatchEvent(new CustomEvent('pl-error', { detail: m }));
  const KEYS = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];

  const parse = t => {
    const c = {};
    for (const k of KEYS) { const m = String(t).match(new RegExp(k + '["\']?\\s*:\\s*["\']([^"\']+)["\']')); if (m) c[k] = m[1]; }
    return c.apiKey && c.projectId ? c : null;
  };
  const config = () => {
    if (window.FIREBASE_CONFIG?.apiKey) return window.FIREBASE_CONFIG;
    try { return JSON.parse(localStorage.getItem('pl-config')); } catch { return null; }
  };

  const card = (view, html) => { view.innerHTML = `<div class="card" style="max-width:440px;width:100%;margin:24px auto">${html}</div>`; };

  /* إذا ملف الإعدادات لسا فاضي */
  const askConfig = view => new Promise(done => {
    card(view, `<h2>ربط Firebase</h2><p>الصق هون إعدادات مشروعك من Firebase (Project settings ثم Your apps). بتنحفظ على هالجهاز بس، ولكل الأجهزة حطها بملف firebase-config.js.</p>
      <textarea id="cfg" dir="ltr" aria-label="إعدادات Firebase" style="min-height:170px" placeholder="const firebaseConfig = { ... }"></textarea><p class="bad" id="cerr"></p><button class="pri" id="csave">متابعة</button>`);
    view.querySelector('#csave').onclick = () => {
      const c = parse(view.querySelector('#cfg').value);
      if (!c) { view.querySelector('#cerr').textContent = 'ما لقينا apiKey و projectId بالنص. انسخ الإعدادات كاملة.'; return; }
      try { localStorage.setItem('pl-config', JSON.stringify(c)); } catch {}
      done(c);
    };
  });

  const ERR = {
    'auth/invalid-credential': 'الإيميل أو كلمة المرور غلط.', 'auth/wrong-password': 'كلمة المرور غلط.', 'auth/user-not-found': 'ما في حساب بهالإيميل.',
    'auth/invalid-email': 'الإيميل مش مكتوب صح.', 'auth/email-already-in-use': 'الحساب موجود، اضغط دخول.', 'auth/weak-password': 'كلمة المرور لازم 6 أحرف أو أكتر.',
    'auth/network-request-failed': 'ما في اتصال بالإنترنت.', 'auth/too-many-requests': 'محاولات كتيرة، انتظر شوي وجرّب.',
    'auth/operation-not-allowed': 'فعّل Email/Password من Firebase، قسم Authentication.', 'auth/configuration-not-found': 'فعّل Authentication بمشروع Firebase أول.',
    'auth/admin-restricted-operation': 'إنشاء الحسابات مقفول بمشروع Firebase.', 'auth/missing-password': 'اكتب كلمة المرور.'
  };

  const login = (view, A, auth) => new Promise(done => {
    card(view, `<h2>تسجيل الدخول</h2><form id="lf" style="display:grid;gap:12px"><label class="f">الإيميل<input id="lm" type="email" name="email" autocomplete="username" dir="ltr" required></label>
      <label class="f">كلمة المرور<input id="lp" type="password" name="password" autocomplete="current-password" dir="ltr" required minlength="6"></label><p class="bad" id="lerr" role="alert"></p>
      <button class="pri">دخول</button><button type="button" class="btn" id="lnew" style="background:var(--bg)">أول مرة: إنشاء حساب المدير</button><button type="button" class="lnk" id="lfor">نسيت كلمة المرور</button></form>`);
    const q = s => view.querySelector(s), err = m => { q('#lerr').textContent = m; };
    const go = async f => {
      err('');
      try { await f(A, auth, q('#lm').value.trim(), q('#lp').value); } catch (e) { err(ERR[e.code] || 'تعذّر الدخول: ' + (e.code || e.message)); }
    };
    q('#lf').onsubmit = e => { e.preventDefault(); go((a, au, m, p) => a.signInWithEmailAndPassword(au, m, p).then(r => done(r.user))); };
    q('#lnew').onclick = () => { if (q('#lf').reportValidity()) go((a, au, m, p) => a.createUserWithEmailAndPassword(au, m, p).then(r => done(r.user))); };
    q('#lfor').onclick = () => { if (!q('#lm').value) return err('اكتب إيميلك أول.'); go((a, au, m) => a.sendPasswordResetEmail(au, m).then(() => err('بعتنالك رابط تغيير كلمة المرور على الإيميل.'))); };
  });

  /* خرائط فاضية بالدمج بتمسح الموجود بـ Firestore، فبنشيلها من التعديلات */
  const prune = o => {
    const r = {};
    for (const k in o) {
      const v = o[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) { const p = prune(v); if (Object.keys(p).length) r[k] = p; } else if (v !== undefined) r[k] = v;
    }
    return r;
  };

  window.plBackend = async view => {
    const cfg = config() || await askConfig(view);
    let B, A, F;
    try { [B, A, F] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(SDK + 'firebase-' + m + '.js'))); }
    catch { card(view, '<h2>ما في اتصال</h2><p>أول فتحة للبرنامج على الجهاز بدها إنترنت. بعدها بيفتح بدونه.</p><button class="pri" onclick="location.reload()">جرّب من جديد</button>'); return new Promise(() => {}); }

    const app = B.initializeApp(cfg), auth = A.getAuth(app);
    let fs;
    try { fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
    catch { fs = F.getFirestore(app); }
    window.plSignOut = async () => { await A.signOut(auth); location.reload(); };

    await auth.authStateReady();
    const user = auth.currentUser || await login(view, A, auth);
    card(view, '<p>جاري تحميل القوائم…</p>');

    /* أول حساب بيدخل بيصير المدير، وقواعد Firestore بتمنع أي حساب غيره */
    const gate = F.doc(fs, 'meta', 'access');
    try {
      const g = await F.getDoc(gate);
      if (!g.exists()) await F.setDoc(gate, { owner: user.uid, at: new Date().toISOString() });
      else if (g.data().owner !== user.uid) { card(view, `<h2>هالحساب ما إله صلاحية</h2><p>${esc(user.email)} مش حساب المدير.</p><button class="pri" onclick="plSignOut()">دخول بحساب ثاني</button>`); return new Promise(() => {}); }
    } catch (e) {
      if (e.code !== 'unavailable') { card(view, `<h2>قاعدة البيانات مقفولة</h2><p>انسخ محتوى firestore.rules إلى Firestore ثم Rules واضغط Publish.</p><small dir="ltr">${esc(e.code || e.message)}</small><button class="pri" onclick="location.reload()">جرّب من جديد</button>`); return new Promise(() => {}); }
    }
    window.plAccount = () => `<p>داخل بحساب <span dir="ltr">${esc(user.email)}</span></p><small>نفس الحساب بيفتح نفس البيانات على كل أجهزتك.</small><button class="bad" data-a="signout">تسجيل خروج من هالجهاز</button>`;

    /* الكتابة بتنحفظ على الجهاز فوراً وبتنرفع لوحدها لما يرجع النت */
    const write = p => { p.catch(e => { console.error(e); say(e.code === 'permission-denied' ? 'ما انحفظ: راجع قواعد Firestore' : 'ما انحفظ التغيير: ' + (e.code || e.message)); }); return Promise.resolve(); };
    return {
      doc: path => {
        const ref = F.doc(fs, ...path.split('/'));
        return {
          get: async () => ({ exists: (await F.getDoc(ref)).exists() }),
          set: d => write(F.setDoc(ref, d, { merge: true })),
          update: d => { const p = prune(d); return Object.keys(p).length ? write(F.setDoc(ref, p, { merge: true })) : Promise.resolve(); },
          delete: () => write(F.deleteDoc(ref))
        };
      },
      collection: name => ({
        onSnapshot: (next, error) => {
          let first = true, timer, last;
          const send = () => { clearTimeout(timer); first = false; next({ docs: last.docs.map(d => ({ id: d.id, exists: true, data: () => d.data() })), metadata: { fromCache: false } }); };
          return F.onSnapshot(F.collection(fs, name), { includeMetadataChanges: true }, s => {
            last = s;
            /* فاضي من ذاكرة الجهاز: استنى السيرفر شوي قبل ما نعتبره فاضي */
            if (first && s.empty && s.metadata.fromCache) { clearTimeout(timer); timer = setTimeout(send, navigator.onLine ? 6000 : 600); return; }
            if (first || s.docChanges().length) send();
          }, error);
        }
      })
    };
  };
})();
