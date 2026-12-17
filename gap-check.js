(function () {
  var AREAS = {
    gov: 'Governance and risk',
    protect: 'Protective measures',
    detect: 'Detection',
    respond: 'Response and recovery',
    comply: 'Compliance and assurance',
    people: 'People and awareness'
  };

  var QUESTIONS = [
    { area: 'gov', q: 'Is a named executive accountable for cyber security risk in your organisation?' },
    { area: 'gov', q: 'Is cyber risk recorded in your risk register and reviewed by leadership at least once a year?' },
    { area: 'protect', q: 'Do you know which systems and information matter most to your organisation, and how each is protected?' },
    { area: 'protect', q: 'Are basic controls such as multifactor authentication, patching and backups in place and checked regularly?' },
    { area: 'detect', q: 'Would you know within a day if someone had gained unauthorised access to your systems?' },
    { area: 'respond', q: 'Do you have an incident response plan that has been tested in the last 12 months?' },
    { area: 'respond', q: 'Could you restore your critical systems from backup, and have you proven it recently?' },
    { area: 'comply', q: 'Do you know which cyber security obligations apply to you, such as privacy law, contracts or industry rules, and whether you meet them?' },
    { area: 'people', q: 'Do staff receive regular cyber security awareness training, including how to spot phishing emails?' },
    { area: 'gov', q: 'Could your board describe your organisation\u2019s three biggest cyber security gaps today?' }
  ];

  var OPTIONS = [
    { label: 'Yes, confidently and with evidence', score: 3 },
    { label: 'Partly, or not in a consistent way', score: 1.5 },
    { label: 'No', score: 0 },
    { label: 'Not sure', score: 0, unsure: true }
  ];

  var BOARD_QUESTIONS = {
    gov: 'Who is accountable for cyber risk, and how often does the board see a report on it?',
    protect: 'Which of our systems and information matter most, and how do we know they are protected?',
    detect: 'How quickly would we know if we had been breached, and who would tell us?',
    respond: 'When did we last test our incident response plan and our ability to restore from backup?',
    comply: 'Which cyber security obligations apply to us, and where do we fall short today?',
    people: 'How do we know our people would recognise and report a phishing attempt?'
  };

  var answers = new Array(QUESTIONS.length).fill(null);
  var current = 0;

  var el = function (id) { return document.getElementById(id); };
  var quiz = el('gc-quiz'), results = el('gc-results');
  var optionsBox = el('gc-options'), nextBtn = el('gc-next'), backBtn = el('gc-back');

  function render() {
    var item = QUESTIONS[current];
    el('gc-count').textContent = 'Question ' + (current + 1) + ' of ' + QUESTIONS.length;
    el('gc-area').textContent = AREAS[item.area];
    el('gc-bar').style.width = ((current) / QUESTIONS.length * 100) + '%';
    el('gc-question').textContent = item.q;
    optionsBox.innerHTML = '';
    OPTIONS.forEach(function (opt, i) {
      var id = 'gc-opt-' + i;
      var label = document.createElement('label');
      label.className = 'gc-option' + (answers[current] === i ? ' selected' : '');
      label.setAttribute('for', id);
      var input = document.createElement('input');
      input.type = 'radio'; input.name = 'gc-answer'; input.id = id; input.value = i;
      input.checked = answers[current] === i;
      input.addEventListener('change', function () {
        answers[current] = i;
        optionsBox.querySelectorAll('.gc-option').forEach(function (l) { l.classList.remove('selected'); });
        label.classList.add('selected');
        nextBtn.disabled = false;
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(opt.label));
      optionsBox.appendChild(label);
    });
    nextBtn.disabled = answers[current] === null;
    nextBtn.firstChild.textContent = current === QUESTIONS.length - 1 ? 'See my snapshot ' : 'Next question ';
    backBtn.style.visibility = current === 0 ? 'hidden' : 'visible';
  }

  function band(pct) {
    if (pct >= 75) return { name: 'Established', cls: 'good' };
    if (pct >= 45) return { name: 'Developing', cls: 'mid' };
    return { name: 'Gap', cls: 'gap' };
  }

  function showResults() {
    var totals = {}, counts = {}, unsure = 0, sum = 0;
    Object.keys(AREAS).forEach(function (k) { totals[k] = 0; counts[k] = 0; });
    QUESTIONS.forEach(function (item, i) {
      var opt = OPTIONS[answers[i]];
      totals[item.area] += opt.score; counts[item.area] += 1; sum += opt.score;
      if (opt.unsure) unsure += 1;
    });
    var overall = Math.round(sum / (QUESTIONS.length * 3) * 100);
    el('gc-score').textContent = overall + '%';
    el('gc-band').textContent = band(overall).name === 'Gap' ? 'Significant gaps' : band(overall).name;

    var unsureEl = el('gc-unsure');
    if (unsure > 0) {
      unsureEl.hidden = false;
      unsureEl.textContent = 'You answered \u201cnot sure\u201d to ' + unsure + (unsure === 1 ? ' question' : ' questions') + '. Not knowing is a visibility gap in itself, and it is often the first thing a board needs fixed.';
    } else { unsureEl.hidden = true; }

    var areaScores = Object.keys(AREAS).map(function (k) {
      return { key: k, name: AREAS[k], pct: Math.round(totals[k] / (counts[k] * 3) * 100) };
    });

    var areasBox = el('gc-areas'); areasBox.innerHTML = '';
    areaScores.forEach(function (a) {
      var b = band(a.pct);
      var row = document.createElement('div'); row.className = 'gc-area-row';
      row.innerHTML = '<div class="gc-area-head"><span></span><b class="gc-tag ' + b.cls + '"></b></div><div class="gc-meter"><i></i></div>';
      row.querySelector('span').textContent = a.name;
      row.querySelector('b').textContent = b.name;
      row.querySelector('i').style.width = Math.max(a.pct, 3) + '%';
      row.querySelector('i').className = b.cls;
      areasBox.appendChild(row);
    });

    var sorted = areaScores.slice().sort(function (a, b) { return a.pct - b.pct; });
    var focus = el('gc-focus'); focus.innerHTML = '';
    sorted.slice(0, 3).forEach(function (a) {
      var li = document.createElement('li');
      li.innerHTML = '<strong></strong><span></span>';
      li.querySelector('strong').textContent = a.name;
      li.querySelector('span').textContent = a.pct >= 75 ? 'Relatively strong, but still your lowest scoring areas.' : 'Your answers suggest this area needs attention.';
      focus.appendChild(li);
    });

    var board = el('gc-board'); board.innerHTML = '';
    sorted.slice(0, 3).forEach(function (a) {
      var li = document.createElement('li'); li.textContent = BOARD_QUESTIONS[a.key]; board.appendChild(li);
    });

    var body = 'Hi C3 team,\n\nI completed the 5 minute gap check and would like to book a board briefing.\n\nIndicative readiness: ' + overall + '%\n' +
      areaScores.map(function (a) { return a.name + ': ' + a.pct + '%'; }).join('\n') +
      '\n\nOrganisation:\nBest time to talk:\n';
    el('gc-email').href = 'mailto:hello@c3cyber.com.au?subject=' + encodeURIComponent('Book a C3 board briefing') + '&body=' + encodeURIComponent(body);

    quiz.hidden = true; results.hidden = false;
    el('gc-results-title').focus();
    window.scrollTo({ top: results.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
  }

  nextBtn.addEventListener('click', function () {
    if (answers[current] === null) return;
    if (current < QUESTIONS.length - 1) { current += 1; render(); el('gc-question').focus && optionsBox.querySelector('input').focus(); }
    else { showResults(); }
  });
  backBtn.addEventListener('click', function () { if (current > 0) { current -= 1; render(); } });
  el('gc-print').addEventListener('click', function () { window.print(); });
  el('gc-restart').addEventListener('click', function () {
    answers.fill(null); current = 0; results.hidden = true; quiz.hidden = false; render();
    window.scrollTo({ top: quiz.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
  });

  render();
})();
