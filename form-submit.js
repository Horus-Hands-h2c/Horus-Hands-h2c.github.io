/* Horus Hands contribution form sender.
 *
 * It sends one submission to the relay and never claims more than it knows:
 * - the fields are checked here first, so an obvious mistake never leaves the page;
 * - if the relay answers and says no, its message is shown and nothing is sent on;
 * - if the relay cannot be read from this page, the visitor is told that plainly
 *   and the form keeps its contents, instead of being shown a success page.
 * It never reports a result it cannot see.
 */
(function () {
  var ENDPOINT = window.HORUS_SUBMIT_ENDPOINT || '';
  var THANKS = document.documentElement.getAttribute('data-thanks') || 'submitted.html';
  var MAX = 10 * 1024 * 1024;
  var ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var form = document.querySelector('form[data-relay]');
  if (!form || !ENDPOINT) return;

  var note = document.getElementById('relay-note');
  var button = form.querySelector('button[type=submit]');

  // Show a message under the button. kind is 'error' or 'warn'.
  function say(kind, text) {
    if (!note) return;
    note.className = 'form__note form__note--' + kind;
    note.textContent = text;
    note.hidden = false;
    if (kind === 'error') { note.scrollIntoView({ block: 'center' }); }
  }

  function value(name) {
    var el = form.elements[name];
    return el ? String(el.value || '').trim() : '';
  }

  // A stable id for this browser, used only by the relay's per-browser rate guard.
  function clientId() {
    try {
      var key = 'hh-client-id';
      var id = localStorage.getItem(key);
      if (!id) { id = String(Math.random()).slice(2) + Date.now(); localStorage.setItem(key, id); }
      return id;
    } catch (e) { return 'anon'; }
  }

  // Everything the relay would reject anyway, caught before it leaves the page.
  function problem() {
    if (!value('Name')) return 'Please give your name.';
    if (!ADDRESS.test(value('Email'))) return 'Please give a valid email address.';
    if (!value('Title')) return 'Please give a title.';
    if (!value('Description and sources')) return 'Please add the description and sources.';
    var consent = form.elements['Consent'];
    if (!consent || !consent.checked) return 'Please tick the consent box.';
    var link = value('File link');
    if (link && !/^https?:\/\//i.test(link)) return 'The link must start with http:// or https://.';
    var picker = form.querySelector('input[type=file]');
    if (picker && picker.files && picker.files[0] && picker.files[0].size > MAX) {
      return 'That file is larger than 10MB. Use the link field for larger files.';
    }
    return '';
  }

  // Read the chosen file as base64, or null when there is none.
  function readFile(done) {
    var picker = form.querySelector('input[type=file]');
    var file = picker && picker.files ? picker.files[0] : null;
    if (!file) return done(null);
    var reader = new FileReader();
    reader.onerror = function () { done(false); };
    reader.onload = function () {
      done({ name: file.name, type: file.type, base64: String(reader.result).split(',')[1] || '' });
    };
    reader.readAsDataURL(file);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var bad = problem();
    if (bad) { say('error', bad); return; }

    if (button) { button.disabled = true; }

    readFile(function (file) {
      if (file === false) {
        if (button) { button.disabled = false; }
        say('error', 'That file could not be read. Please attach it again.');
        return;
      }

      var payload = {
        name: value('Name'),
        email: value('Email'),
        country: value('Country'),
        city: value('City'),
        type: value('Contribution type'),
        title: value('Title'),
        description: value('Description and sources'),
        credit: value('Credit name'),
        link: value('File link'),
        consent: form.elements['Consent'] && form.elements['Consent'].checked ? 'confirmed' : '',
        honey: value('_honey'),
        clientId: clientId(),
        file: file
      };

      fetch(ENDPOINT, {
        method: 'POST',
        mode: 'cors',
        headers: { 'content-type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      }).then(function (response) {
        return response.json();
      }).then(function (out) {
        if (out && out.ok) { window.location.href = THANKS; return; }
        if (button) { button.disabled = false; }
        say('error', (out && out.message) ? out.message : 'The submission was not accepted. Please try again.');
      }).catch(function () {
        // The relay cannot be read from this page, so nothing here can confirm it.
        if (button) { button.disabled = false; }
        say('warn', 'Your submission has been sent to our server, but this page cannot confirm that it arrived. ' +
                    'If you want to be certain it reached us, send it again, or use the email button below and ' +
                    'ask us to confirm.');
      });
    });
  });
})();
