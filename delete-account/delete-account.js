// Delete the Pirate Pals: Sea Of Merge account linked to a Google account (T-25): Google sign-in, a confirm
// step, then POST /api/v1/auth/account/deleteByIdentity. The ID token stays in memory only.
'use strict';

(function () {
  // The Web OAuth client of the Pirate Pals: Sea Of Merge Google Cloud project; its authorised JavaScript
  // origins must include https://juice-gaming.com.
  var CLIENT_ID = '659187668136-cfait4c2v7egkfli7png5ffg2edmfpa8.apps.googleusercontent.com';
  // The hosted backend: production (2026-12-02). It sleeps until the global launch, so before then a
  // request can fail to connect and the page shows its error with the in-game way.
  var API = 'https://merge-battles.juice-gaming.com/api/v1/auth/account/deleteByIdentity';
  var GSI = 'https://accounts.google.com/gsi/client';

  var signin = document.getElementById('step-signin');
  var confirmStep = document.getElementById('step-confirm');
  var buttonHost = document.getElementById('google-button');
  var who = document.getElementById('who');
  var confirmTitle = document.getElementById('confirm-title');
  var confirmButton = document.getElementById('confirm-delete');
  var cancelButton = document.getElementById('cancel-delete');
  var dialog = document.getElementById('confirm-dialog');
  var dialogConfirm = document.getElementById('dialog-confirm');
  var dialogCancel = document.getElementById('dialog-cancel');
  var dialogStatus = document.getElementById('dialog-status');
  var result = document.getElementById('web-result');
  var idToken = null;
  var sending = false;

  var IN_GAME = ' You can also delete in the game, as described below.';
  var MESSAGES = {
    scriptFailed: 'Google sign-in could not load here. It may be blocked by your browser or an extension.' + IN_GAME,
    unavailable: 'Sign in with Google is not available on this page at the moment. Try again later.' + IN_GAME,
    unauthorized: 'Google could not confirm this sign-in. Sign in again, then try once more.',
    tooMany: 'Too many requests from your network. Wait a minute, then try again.',
    notOffered: 'Deleting on this page is not available at the moment. Try again later.' + IN_GAME,
    failed: 'We could not reach our servers, so nothing was deleted. Try again later.' + IN_GAME
  };

  function show(step) {
    signin.hidden = step !== 'signin';
    confirmStep.hidden = step !== 'confirm';
  }

  function say(text, kind, focus) {
    result.textContent = '';
    if (text) {
      var p = document.createElement('p');

      p.className = 'box' + (kind === 'error' ? ' error' : '');
      p.textContent = text;
      result.appendChild(p);
      if (focus) result.focus();
    }
  }

  // d***@gmail.com, read from the token on this device only; the address is never sent anywhere.
  function maskedEmail(token) {
    try {
      var part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var bytes = Uint8Array.from(atob(part + '==='.slice((part.length + 3) % 4)), function (c) { return c.charCodeAt(0); });
      var claims = JSON.parse(new TextDecoder().decode(bytes));
      var at = String(claims.email || '').indexOf('@');

      return at > 0 ? claims.email.charAt(0) + '***' + claims.email.slice(at) : null;
    } catch (e) {
      return null;
    }
  }

  function onCredential(response) {
    idToken = response.credential;
    who.textContent = maskedEmail(idToken) || 'this Google account';
    say('');
    show('confirm');
    // Focus the question, not the destructive button.
    confirmTitle.focus();
  }

  function reset() {
    idToken = null;
    show('signin');
  }

  // aria-disabled rather than disabled, so focus stays inside the modal while the request runs.
  function setSending(on) {
    sending = on;
    dialogConfirm.setAttribute('aria-disabled', String(on));
    dialogCancel.setAttribute('aria-disabled', String(on));
    dialogStatus.textContent = on ? 'Sending your request…' : '';
  }

  function openDialog() {
    if (!idToken) return reset();
    setSending(false);
    dialog.showModal();
    dialogCancel.focus();
  }

  function cancelDialog() {
    if (sending) return;
    dialog.close();
    confirmButton.focus();
  }

  function submit() {
    if (sending) return;
    if (!idToken) {
      dialog.close();

      return reset();
    }
    setSending(true);

    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'google', idToken: idToken }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer'
    }).then(function (response) {
      return response.status;
    }, function () {
      return 0;
    }).then(function (status) {
      setSending(false);
      dialog.close();
      idToken = null;

      if (status === 202) {
        show(null);
        say('Your request is received. If a Pirate Pals: Sea Of Merge account is linked to this Google account, ' +
          'it is now closed and its data will be deleted within 30 days. If none is linked (for example ' +
          'if you play as a guest), nothing was changed: a guest account is deleted in the game, under ' +
          'Settings → Delete account.', 'ok', true);
        if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();

        return;
      }

      show('signin');
      if (status === 401) say(MESSAGES.unauthorized, 'error', true);
      else if (status === 429) say(MESSAGES.tooMany, 'error', true);
      else if (status === 404) say(MESSAGES.notOffered, 'error', true);
      else say(MESSAGES.failed, 'error', true);
    });
  }

  function start() {
    try {
      google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: onCredential,
        auto_select: false,
        cancel_on_tap_outside: true,
        ux_mode: 'popup',
        itp_support: true
      });
      google.accounts.id.renderButton(buttonHost, { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', locale: 'en' });
    } catch (e) {
      say(MESSAGES.unavailable, 'error');

      return;
    }

    // Google draws nothing when this origin is not authorised for the client, so say so.
    setTimeout(function () {
      var frame = buttonHost.querySelector('iframe');

      if (!frame || frame.offsetHeight === 0) say(MESSAGES.unavailable, 'error');
    }, 8000);
  }

  confirmButton.addEventListener('click', openDialog);
  cancelButton.addEventListener('click', function () {
    reset();
    say('Nothing was deleted.', 'ok', true);
  });
  dialogConfirm.addEventListener('click', submit);
  dialogCancel.addEventListener('click', cancelDialog);
  // Esc: the same as Cancel, and ignored while the request runs.
  dialog.addEventListener('cancel', function (event) {
    event.preventDefault();
    cancelDialog();
  });

  var script = document.createElement('script');

  script.src = GSI;
  script.async = true;
  script.onload = start;
  script.onerror = function () { say(MESSAGES.scriptFailed, 'error'); };
  document.head.appendChild(script);
})();
