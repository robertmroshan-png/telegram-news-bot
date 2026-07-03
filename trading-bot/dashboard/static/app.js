async function loadStatus() {
  const res = await fetch('/status');
  const data = await res.json();
  document.getElementById('modeValue').textContent = data.mode || '--';
  const telegram = document.getElementById('telegramValue');
  telegram.textContent = data.telegram_enabled ? 'Enabled' : 'Disabled';
  const market = document.getElementById('marketValue');
  market.textContent = data.market_open ? 'Open' : 'Closed';
  document.getElementById('mode').textContent = `Mode: ${data.mode || '--'}`;
}

async function loadSignals() {
  const tbody = document.querySelector('#signalsTable tbody');
  tbody.innerHTML = '<tr><td colspan="7">Loading...</td></tr>';
  const res = await fetch('/signals');
  const data = await res.json();
  const rows = (data.signals || []).map(s => {
    const time = s.created_at || '';
    const reasons = Array.isArray(s.reasons) ? s.reasons.join(', ') : '';
    return `<tr>
      <td>${time}</td>
      <td>${s.symbol || ''}</td>
      <td>${s.signal_type || s.action || '--'}</td>
      <td>${s.confidence ?? '--'}</td>
      <td>${s.entry ?? '--'}</td>
      <td>${s.stop_loss ?? '--'}</td>
      <td>${s.target ?? '--'}</td>
    </tr>`;
  }).join('');
  tbody.innerHTML = rows || '<tr><td colspan="7">No signals</td></tr>';
}

document.getElementById('refreshStatus').addEventListener('click', loadStatus);
document.getElementById('testTelegram').addEventListener('click', async () => {
  const res = await fetch('/telegram/test', {method: 'POST'});
  const data = await res.json();
  alert('Telegram enabled=' + data.enabled + ' sent=' + data.sent + (data.error ? ' error=' + data.error : ''));
});
document.getElementById('refreshSignals').addEventListener('click', loadSignals);

loadStatus();
loadSignals();
