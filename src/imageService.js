import { searchWeb } from './searchService';

async function fetchCommonsImage(query) {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      query
    )}&gsrlimit=1&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    const imgUrl = pages[0]?.imageinfo?.[0]?.url || null;
    if (imgUrl && /\.(jpe?g|png|webp)$/i.test(imgUrl)) {
      return imgUrl;
    }
    return null;
  } catch (_) {
    return null;
  }
}

export async function buildSmartPanels(prompt, panelCount = 4, style = 'cinematografico') {
  const cleanPrompt = prompt.trim();
  const webData = await searchWeb(cleanPrompt).catch(() => ({ results: [] }));
  const contextSnippet =
    webData.results?.[0]?.snippet ||
    'Composicao limpa, iluminacao marcante e foco no assunto principal.';

  const roles = [
    'Plano geral / abertura',
    'Detalhe / acao principal',
    'Angulo alternativo / contexto',
    'Fechamento / impacto visual',
    'Comparativo / prova',
    'Resumo final'
  ];

  const panels = [];
  for (let idx = 0; idx < panelCount; idx++) {
    const role = roles[idx] || `Quadro ${idx + 1}`;
    const smartPrompt = `${cleanPrompt} — ${role}, estilo ${style}, alta nitidez. Ref: ${contextSnippet.slice(0, 110)}`;
    const imageUrl = await fetchCommonsImage(`${cleanPrompt} ${role}`);

    panels.push({
      id: idx + 1,
      title: `Quadro ${idx + 1} · ${role}`,
      caption: cleanPrompt,
      smartPrompt,
      imageUrl,
      uploadedDataUrl: null
    });
  }

  return {
    contextSnippet,
    sources: webData.results?.slice(0, 3) || [],
    panels
  };
}
