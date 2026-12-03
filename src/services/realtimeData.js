import { getConnectorConfig } from './aiHub';

export async function fetchLiveTrends(region = 'GB') {
  const cfg = await getConnectorConfig();
  const workerUrl = (cfg.workerUrl || '').replace(/\/$/, '');

  if (workerUrl) {
    try {
      const resp = await fetch(`${workerUrl}/api/realtime/trends?region=${encodeURIComponent(region)}`);
      if (resp.ok) {
        const data = await resp.json();
        return { live: true, source: 'Live Worker RSS (BBC UK/World)', fetchedAt: data.fetchedAt, items: data.items || [] };
      }
    } catch {
      // fall through
    }
  }

  try {
    const today = new Date();
    today.setDate(today.getDate() - 1);
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const resp = await fetch(`https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/${y}/${m}/${d}`);
    if (resp.ok) {
      const json = await resp.json();
      const articles = (json.items?.[0]?.articles || [])
        .filter((a) => !['Main_Page', 'Special:Search'].includes(a.article) && !a.article.startsWith('Special:'))
        .slice(0, 10)
        .map((a) => ({
          title: a.article.replace(/_/g, ' '),
          meta: `${Number(a.views).toLocaleString()} daily searches`,
          link: `https://en.wikipedia.org/wiki/${encodeURIComponent(a.article)}`,
          source: 'Live Wikimedia Top Searches'
        }));
      if (articles.length) {
        return { live: true, source: 'Live Global Trending Searches (Direct)', fetchedAt: new Date().toISOString(), items: articles };
      }
    }
  } catch {
    // offline fallback
  }

  return {
    live: false,
    source: 'Evergreen UK Creator Ideas (Connect Worker for BBC UK Live RSS)',
    fetchedAt: new Date().toISOString(),
    items: [
      { title: 'Best halal breakfast spots in London & Luton under £10', meta: 'Evergreen UK Food SEO', source: 'UK Evergreen' },
      { title: 'UK weekend hidden road trips within 2 hours of Bedfordshire', meta: 'Evergreen UK Travel', source: 'UK Evergreen' },
      { title: 'Honest budget vs luxury restaurant comparisons (EN + Urdu)', meta: 'High-Save Format', source: 'UK Evergreen' }
    ]
  };
}

export async function fetchLiveFX() {
  const cfg = await getConnectorConfig();
  const workerUrl = (cfg.workerUrl || '').replace(/\/$/, '');
  try {
    const endpoint = workerUrl ? `${workerUrl}/api/realtime/fx` : 'https://open.er-api.com/v6/latest/USD';
    const resp = await fetch(endpoint);
    if (resp.ok) {
      const data = await resp.json();
      if (data.usdToGbp) return { live: true, ...data };
      if (data.rates?.GBP) {
        return { live: true, fetchedAt: new Date().toISOString(), usdToGbp: data.rates.GBP, usdToPkr: data.rates.PKR || 278, usdToEur: data.rates.EUR || 0.92 };
      }
    }
  } catch {
    // fallback
  }
  return { live: false, fetchedAt: new Date().toISOString(), usdToGbp: 0.79, usdToPkr: 278.0, usdToEur: 0.92 };
}