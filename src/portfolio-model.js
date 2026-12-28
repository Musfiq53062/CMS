/** Public-safe content selection, independent of DOM and privileged API. */
export function safeHttps(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url.href : '';
  } catch { return ''; }
}
export const isApproved = row => row?.published === true && row?.portfolio_verified === true;
export const isApprovedSection = row => row?.published === true && row?.verified === true;
export function publicModel(items = [], sections = []) {
  const sorted = items.filter(isApproved).sort((a,b) => (a.portfolio_meta?.sort_order ?? 1000) - (b.portfolio_meta?.sort_order ?? 1000));
  const entries = sections.filter(isApprovedSection).sort((a,b) => (a.sort_order ?? 1000) - (b.sort_order ?? 1000));
  const papers = sorted.filter(x => x.kind === 'publications' && ['Accepted','Published'].includes(x.portfolio_meta?.status));
  const datasets = sorted.filter(x => x.portfolio_meta?.category === 'Dataset' && x.portfolio_meta?.status === 'Published');
  const projects = sorted.filter(x => x.kind === 'projects' && x.portfolio_meta?.category !== 'Dataset');
  return { items: [...papers, ...datasets, ...projects], sections: entries, papers, datasets, projects, stats: { accepted:papers.filter(x=>x.portfolio_meta.status==='Accepted').length, published:papers.filter(x=>x.portfolio_meta.status==='Published').length, datasets:datasets.length } };
}
