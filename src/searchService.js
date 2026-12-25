export async function searchWeb(query) {
  const q = encodeURIComponent(query.trim());
  const results = [];

  try {
    const wikiRes = await fetch(
      `https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&utf8=&format=json&origin=*&srlimit=4`
    );
    if (wikiRes.ok) {
      const wikiData = await wikiRes.json();
      const pages = wikiData?.query?.search || [];
      for (const p of pages) {
        results.push({
          title: p.title,
          snippet: p.snippet.replace(/<[^>]+>/g, ''),
          url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
          source: 'Wikipedia'
        });
      }
    }
  } catch (_) {}

  try {
    const ddgRes = await fetch(
      `https://api.duckduckgo.com/?q=${q}&format=json&no_html=1&skip_disambig=1`
    );
    if (ddgRes.ok) {
      const ddg = await ddgRes.json();
      if (ddg.AbstractText) {
        results.unshift({
          title: ddg.Heading || query,
          snippet: ddg.AbstractText,
          url: ddg.AbstractURL || `https://www.google.com/search?q=${q}`,
          source: 'Resumo Rapido'
        });
      }
      if (Array.isArray(ddg.RelatedTopics)) {
        for (const item of ddg.RelatedTopics.slice(0, 4)) {
          if (item?.Text && item?.FirstURL) {
            results.push({
              title: item.Text.split(' - ')[0],
              snippet: item.Text,
              url: item.FirstURL,
              source: 'Web'
            });
          }
        }
      }
    }
  } catch (_) {}

  const googleUrl = `https://www.google.com/search?q=${q}`;

  return {
    query,
    googleUrl,
    results
  };
}
