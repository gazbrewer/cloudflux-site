/* Wires the missed-call calculator. Calculation lives in site.js. Figures stay in the browser. */
(function () {
  var cf = window.Cloudflux;
  var form = document.getElementById('missed-call-calc');
  if (!cf || !form) return;

  var TRADE_EXAMPLES = {
    plumber: 250,
    electrician: 200,
    locksmith: 150,
    windows: 180,
    roofer: 400,
    builder: 500
  };

  var pairs = [
    {range: 'missed-calls-range', number: 'missed-calls', out: 'missed-calls-out', suffix: '', max: 40},
    {range: 'genuine-range', number: 'genuine-jobs', out: 'genuine-out', suffix: '%', max: 100},
    {range: 'elsewhere-range', number: 'ring-elsewhere', out: 'elsewhere-out', suffix: '%', max: 100},
    {range: 'job-value-range', number: 'job-value', out: 'job-value-out', suffix: '', money: true, max: 2000}
  ];

  var trade = document.getElementById('trade');
  var jobValue = document.getElementById('job-value');
  var jobValueRange = document.getElementById('job-value-range');

  function syncPair(pair, source) {
    var range = document.getElementById(pair.range);
    var number = document.getElementById(pair.number);
    var out = document.getElementById(pair.out);
    var raw = source === 'range' ? range.value : number.value;
    var n = cf.readNumber(raw, pair.suffix === '%' ? 100 : null);
    if (source === 'range') number.value = String(n);
    if (source === 'number') {
      if (pair.suffix === '%' && number.value !== '' && cf.readNumber(number.value) > 100) number.value = '100';
      range.value = String(Math.min(n, pair.max));
    }
    if (pair.money) out.textContent = cf.formatGbp(n);
    else out.textContent = cf.formatCount(n) + pair.suffix;
    range.setAttribute('aria-valuetext', pair.money ? cf.formatGbp(n) : cf.formatCount(n) + pair.suffix);
  }

  function readInput() {
    return {
      missedCallsPerWeek: document.getElementById('missed-calls').value,
      genuineJobPercent: document.getElementById('genuine-jobs').value,
      ringSomeoneElsePercent: document.getElementById('ring-elsewhere').value,
      jobValue: jobValue.value
    };
  }

  function render() {
    pairs.forEach(function (pair) { syncPair(pair); });
    var est = cf.missedCallCostEstimate(readInput());
    document.getElementById('jobs-month').textContent = cf.formatCount(est.jobsPerMonth);
    document.getElementById('lost-month').textContent = cf.formatGbp(est.lostPerMonth);
    document.getElementById('lost-year').textContent = cf.formatGbp(est.lostPerYear);
    document.getElementById('payback').textContent = cf.starterPaybackText(est);
    document.getElementById('starter-compare').textContent = 'Starter is £39 a month + VAT (' + cf.formatGbp(est.starterMonthlyIncVat) + ' including VAT). There is no setup fee.';
    document.getElementById('dock-jobs').textContent = cf.formatCount(est.jobsPerMonth);
    document.getElementById('dock-month').textContent = cf.formatGbp(est.lostPerMonth);
    document.getElementById('dock-year').textContent = cf.formatGbp(est.lostPerYear);
    var list = document.getElementById('assumptions');
    list.textContent = '';
    cf.missedCallAssumptionLines(est).forEach(function (line) {
      var li = document.createElement('li');
      li.textContent = line;
      list.appendChild(li);
    });
  }

  function onField(e) {
    var id = e.target && e.target.id;
    pairs.forEach(function (pair) {
      if (id === pair.range) syncPair(pair, 'range');
      if (id === pair.number) syncPair(pair, 'number');
    });
    if ((id === 'job-value' || id === 'job-value-range') && trade.value) {
      var current = cf.readNumber(jobValue.value);
      if (TRADE_EXAMPLES[trade.value] !== current) trade.value = '';
    }
    render();
  }

  trade.addEventListener('change', function () {
    if (trade.value && TRADE_EXAMPLES[trade.value] != null) {
      jobValue.value = String(TRADE_EXAMPLES[trade.value]);
      jobValueRange.value = String(Math.min(TRADE_EXAMPLES[trade.value], 2000));
    }
    render();
  });

  form.addEventListener('input', onField);
  form.addEventListener('change', onField);
  form.addEventListener('submit', function (e) { e.preventDefault(); render(); });

  if ('IntersectionObserver' in window) {
    var resultCard = document.getElementById('result');
    var dockWatch = new IntersectionObserver(function (entries) {
      document.body.classList.toggle('result-visible', entries[0].isIntersecting);
    }, {threshold: 0.45});
    dockWatch.observe(resultCard);
  }

  render();
})();
