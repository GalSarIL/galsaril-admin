import { getJSON } from '../api.js';
import { renderSiteFilter } from '../site-filter.js';

const CDN_CHARTJS = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js';
let chart = null;

export async function renderOverview(el) {
  if (chart) { chart.destroy(); chart = null; }
  const data = await getJSON('/analytics/overview?days=30');

  const todayDelta = data.yesterday.pageViews > 0
    ? Math.round((data.today.pageViews - data.yesterday.pageViews) / data.yesterday.pageViews * 100)
    : null;
  const deltaClass = todayDelta === null ? '' : todayDelta >= 0 ? 'up' : 'down';
  const deltaText  = todayDelta === null ? '' : `${todayDelta >= 0 ? '+' : ''}${todayDelta}% vs yesterday`;

  const bySite = data.bySite || [];
  const siteMax = Math.max(...bySite.map(s => s.pageViews), 1);
  const bySitePanel = bySite.length > 1 ? `
    <div class="panel">
      <div class="panel-title">By site — last 30 days</div>
      ${bySite.map(s => `
        <div class="bar-row">
          <div class="bar-label">${s.label}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round(s.pageViews / siteMax * 100)}%"></div></div>
          <div class="bar-count">${fmt(s.pageViews)} pv · ${fmt(s.sessions)} ses</div>
        </div>
      `).join('')}
    </div>` : '';

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Overview</h1>
      <p class="page-subtitle">Last 30 days · <span class="live-badge"><span class="live-dot"></span>${data.activeNow} active now</span></p>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-card-label">Page Views Today</div>
        <div class="stat-card-value">${fmt(data.today.pageViews)}</div>
        <div class="stat-card-sub ${deltaClass}">${deltaText}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-label">Sessions Today</div>
        <div class="stat-card-value">${fmt(data.today.sessions)}</div>
        <div class="stat-card-sub">Yesterday: ${fmt(data.yesterday.sessions)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-label">All-time Views</div>
        <div class="stat-card-value">${fmt(data.totalAllTime)}</div>
        <div class="stat-card-sub">Since tracking started</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-label">Active Now</div>
        <div class="stat-card-value">${data.activeNow}</div>
        <div class="stat-card-sub">Last 5 minutes</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Traffic — last 30 days</div>
      <div class="chart-wrap"><canvas id="traffic-chart"></canvas></div>
    </div>
    ${bySitePanel}
  `;

  await renderSiteFilter(el.querySelector('.page-header'));

  await loadChartJS();

  const labels = data.daily.map(d => d.day.slice(5)); // MM-DD
  const pvData  = data.daily.map(d => d.pv);
  const sesData = data.daily.map(d => d.sessions);

  chart = new Chart(document.getElementById('traffic-chart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Page Views', data: pvData,  borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.08)', fill: true, tension: 0.4, pointRadius: 2 },
        { label: 'Sessions',   data: sesData, borderColor: '#7b2ff7', backgroundColor: 'rgba(123,47,247,0.08)', fill: true, tension: 0.4, pointRadius: 2 },
      ],
    },
    options: chartOptions(),
  });
}

function fmt(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

async function loadChartJS() {
  if (window.Chart) return;
  await new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = CDN_CHARTJS; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

function chartOptions() {
  return {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#7878a0', font: { family: 'Fira Code', size: 11 }, boxWidth: 12 } },
      tooltip: { backgroundColor: '#09091a', borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1 },
    },
    scales: {
      x: { ticks: { color: '#3c3c5a', font: { size: 10, family: 'Fira Code' }, maxTicksLimit: 10 }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y: { ticks: { color: '#3c3c5a', font: { size: 10, family: 'Fira Code' } }, grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true },
    },
  };
}
