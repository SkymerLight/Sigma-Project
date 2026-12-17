'use strict';

// Seletores do formulário de login do Sigma Project (poke.sigmaproject.online).
// A tela de login tem: e-mail, senha (autocomplete="current-password"), o widget
// Cloudflare Turnstile e o botão "Entrar no mundo".
const FORM_HELPERS = `
  var LOGIN_FORM = function () {
    var forms = Array.prototype.slice.call(document.querySelectorAll('form'));
    for (var i = 0; i < forms.length; i++) {
      var f = forms[i];
      if (f.querySelector('input[type="email"]') && f.querySelector('input[type="password"][autocomplete="current-password"]')) return f;
    }
    return null;
  };
  var visible = function (el) { return Boolean(el && el.offsetParent !== null && el.getClientRects().length); };
`;

function buildCredScript(cred) {
  const data = JSON.stringify({
    user: String(cred.user || ''),
    pass: String(cred.pass || ''),
    auto: cred.auto !== false
  });
  return `(function () {
  if (window.__LD_CRED_ATTEMPTED__) return;
  window.__LD_CRED_ATTEMPTED__ = true;
  var cred = ${data};
  if (!cred.user || !cred.pass) return;
  ${FORM_HELPERS}
  var sleep = function (ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); };
  var findForm = function () {
    var form = LOGIN_FORM();
    if (!form || !visible(form)) return null;
    return { form: form, user: form.querySelector('input[type="email"]'), pass: form.querySelector('input[type="password"][autocomplete="current-password"]') };
  };
  var setValue = function (input, value) {
    var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  var openLogin = function () {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('button[type="button"]'));
    var byText = buttons.filter(function (button) {
      return /já tenho( uma)? conta|fazer login|voltar (para o|ao) login|i already have an account|ya tengo( una)? cuenta/i.test(button.textContent || '');
    })[0];
    if (byText) { byText.click(); return true; }
    return false;
  };
  (async function () {
    var found = findForm();
    for (var i = 0; i < 50 && !found; i++) {
      if (i % 10 === 5) openLogin();
      await sleep(300);
      found = findForm();
    }
    if (!found || !found.user || !found.pass) return;
    setValue(found.user, cred.user);
    setValue(found.pass, cred.pass);
    if (!cred.auto) return;
    var submit = found.form.querySelector('button[type="submit"]');
    if (!submit) return;
    // Espera a verificação do Cloudflare Turnstile terminar (ela é feita pela própria página).
    var token = found.form.querySelector('input[name="cf-turnstile-response"]');
    for (var w = 0; token && !token.value && w < 120; w++) await sleep(500);
    if (token && !token.value) return;
    await sleep(400);
    if (!visible(found.form)) return;
    window.__LD_AUTO_SUBMIT__ = true;
    submit.click();
    setTimeout(function () { window.__LD_AUTO_SUBMIT__ = false; }, 3000);
  })();
})();`;
}

function buildCaptureScript() {
  return `(function () {
  if (window.__LD_CRED_WATCH__) return;
  window.__LD_CRED_WATCH__ = true;
  ${FORM_HELPERS}
  var lastSubmit = 0;
  var pending = null;
  var hidden = 0;
  var timer = null;
  var read = function (form) {
    var user = form && form.querySelector('input[type="email"]');
    var pass = form && form.querySelector('input[type="password"][autocomplete="current-password"]');
    return user && pass && user.value && pass.value ? { user: user.value, pass: pass.value } : null;
  };
  var watchResult = function () {
    var tries = 0;
    hidden = 0;
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      tries++;
      var form = LOGIN_FORM();
      if (visible(form)) hidden = 0; else hidden++;
      if (hidden >= 2) {
        clearInterval(timer); timer = null;
        if (pending) { window.__LD_CRED_CAPTURE__ = pending; pending = null; }
        return;
      }
      if (tries > 40) { clearInterval(timer); timer = null; pending = null; }
    }, 500);
  };
  var onSubmit = function (event) {
    if (window.__LD_AUTO_SUBMIT__) return;
    var now = Date.now();
    if (now - lastSubmit < 1200) return;
    lastSubmit = now;
    var form = (event && event.currentTarget && event.currentTarget.form) || (event && event.currentTarget) || LOGIN_FORM();
    var cred = read(form && form.tagName === 'FORM' ? form : LOGIN_FORM());
    if (!cred) return;
    pending = cred;
    watchResult();
  };
  var attach = function () {
    var form = LOGIN_FORM();
    if (!form || form.__ldWatch) return;
    form.__ldWatch = true;
    form.addEventListener('submit', onSubmit, true);
    var button = form.querySelector('button[type="submit"]');
    if (button) button.addEventListener('click', onSubmit, true);
  };
  setInterval(attach, 1000);
  attach();
})();`;
}

module.exports = { buildCredScript, buildCaptureScript };
