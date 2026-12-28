import { decodeEntities, fetchWithRetry, makeStableId, normalizeUrl, parseDateSafe, stripHtml } from './utils.mjs';

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? m[1] : '';
}

function parsePpomppuRss(xml, source) {
  const items = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

  for (const block of itemMatches.slice(0, source.limit || 30)) {
    const title = stripHtml(extractTag(block, 'title'));
    const rawLink = stripHtml(extractTag(block, 'link'));
    if (!title || !rawLink) continue;

    const url = normalizeUrl(rawLink);
    const description = stripHtml(extractTag(block, 'description')).slice(0, 180);
    const author = stripHtml(extractTag(block, 'author'));
    const pubDateRaw = stripHtml(extractTag(block, 'pubDate'));
    const hitsRaw = stripHtml(extractTag(block, 'hits'));

    // <hits> [comments|views|likes|dislikes]
    let comments = 0;
    let views = 0;
    let likes = 0;
    const hitMatch = hitsRaw.match(/\[(\d+)\|(\d+)\|(\d+)\|(\d+)\]/);
    if (hitMatch) {
      comments = Number(hitMatch[1]) || 0;
      views = Number(hitMatch[2]) || 0;
      likes = Number(hitMatch[3]) || 0;
    }

    items.push({
      id: makeStableId(source.id, url),
      sourceId: source.id,
      sourceName: source.name,
      sourceShort: source.shortName,
      sourceColor: source.color,
      title,
      url,
      snippet: description,
      author,
      thumbnail: '',
      boardCategory: '',
      publishedAt: parseDateSafe(pubDateRaw),
      comments,
      likes,
      views,
    });
  }
  return items;
}

function parseRuliwebRss(xml, source) {
  const items = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

  for (const block of itemMatches.slice(0, source.limit || 30)) {
    const title = stripHtml(extractTag(block, 'title'));
    const rawLink = stripHtml(extractTag(block, 'link'));
    if (!title || !rawLink) continue;

    const url = normalizeUrl(rawLink);
    const descRaw = decodeEntities(extractTag(block, 'description'));
    const imgMatch = descRaw.match(/<img[^>]+src=["']([^"']+)["']/i);
    const thumbnail = imgMatch ? normalizeUrl(imgMatch[1]) : '';
    const snippet = stripHtml(descRaw).slice(0, 160);
    const boardCategory = stripHtml(extractTag(block, 'category'));
    const author = stripHtml(extractTag(block, 'author'));
    const pubDateRaw = stripHtml(extractTag(block, 'pubDate'));

    items.push({
      id: makeStableId(source.id, url),
      sourceId: source.id,
      sourceName: source.name,
      sourceShort: source.shortName,
      sourceColor: source.color,
      title,
      url,
      snippet,
      author,
      thumbnail,
      boardCategory,
      publishedAt: parseDateSafe(pubDateRaw),
      comments: 0,
      likes: 0,
      views: 0,
    });
  }
  return items;
}

function parseClienHtml(html, source) {
  const items = [];
  const chunks = html.split(/<div class="list_item\s+/i).slice(1);

  for (const chunk of chunks) {
    if (items.length >= (source.limit || 30)) break;
    // Skip notices / ads
    if (/^notice\b/i.test(chunk) || /data-role="list-row"/i.test(chunk) === false && !chunk.includes('jirum')) {
      if (/^notice\b/i.test(chunk)) continue;
    }

    const subjMatch = chunk.match(
      /<span class="list_subject"[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i
    );
    if (!subjMatch) continue;

    const href = subjMatch[1];
    if (!href.includes('/service/board/jirum/')) continue;

    // Prefer title attribute if anchor text is truncated
    const titleAttrMatch = chunk.match(/<span class="list_subject"[^>]*title="([^"]+)"/i);
    const title = stripHtml(titleAttrMatch ? titleAttrMatch[1] : subjMatch[2]);
    if (!title) continue;

    // Skip sold-out / ended posts marked by Clien
    const isEnded = /icon_soldout|품절|종료됨/i.test(chunk.slice(0, 900));

    const url = href.startsWith('http') ? href : `https://www.clien.net${href.split('?')[0]}`;
    const catMatch = chunk.match(/<span class="icon_keyword[^"]*">([\s\S]*?)<\/span>/i);
    const boardCategory = catMatch ? stripHtml(catMatch[1]) : '';

    const thumbMatch = chunk.match(/class="list_thumbnail"[\s\S]*?<img[^>]+src="([^"]+)"/i);
    let thumbnail = thumbMatch ? normalizeUrl(thumbMatch[1]) : '';
    if (thumbnail.includes('noimage')) thumbnail = '';

    const previewMatch = chunk.match(/<div class="list_preview"><pre>([\s\S]*?)<\/pre>/i);
    const snippet = previewMatch ? stripHtml(previewMatch[1]).slice(0, 160) : '';

    const replyMatch = chunk.match(/<span class="rSymph05">(\d+)<\/span>/i);
    const comments = replyMatch ? Number(replyMatch[1]) || 0 : 0;

    const likeMatch = chunk.match(/<div class="list_symph[^"]*">[\s\S]*?<span>(\d+)<\/span>/i);
    const likes = likeMatch ? Number(likeMatch[1]) || 0 : 0;

    const tsMatch = chunk.match(/<span class="timestamp">([\d:\-\s]+)<\/span>/i);
    const publishedAt = parseDateSafe(tsMatch ? tsMatch[1] : '');

    items.push({
      id: makeStableId(source.id, url),
      sourceId: source.id,
      sourceName: source.name,
      sourceShort: source.shortName,
      sourceColor: source.color,
      title: isEnded ? `[종료] ${title}` : title,
      url,
      snippet,
      author: '',
      thumbnail,
      boardCategory,
      publishedAt,
      comments,
      likes,
      views: 0,
      isEnded,
    });
  }

  return items;
}

function parseDealbadaHtml(html, source) {
  const items = [];
  const rows = html.match(/<tr class="">[\s\S]*?<\/tr>/gi) || [];

  for (const row of rows) {
    if (items.length >= (source.limit || 25)) break;
    if (/bo_notice|공지/.test(row.slice(0, 400))) continue;

    const subjTd = row.match(/<td class="td_subject"[^>]*>([\s\S]*?)<\/td>/i);
    if (!subjTd) continue;

    const aMatch = subjTd[1].match(/<a[^>]+href="([^"]+wr_id=\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!aMatch) continue;

    const url = normalizeUrl(aMatch[1]).replace(/&page=\d+/i, '');
    const anchorInner = aMatch[2];
    const cmtMatch = anchorInner.match(/<span class="cnt_cmt">(\d+)<\/span>/i);
    const comments = cmtMatch ? Number(cmtMatch[1]) || 0 : 0;
    const title = stripHtml(anchorInner.replace(/<span class="sound_only">[\s\S]*?<\/span>/gi, '').replace(/<span class="cnt_cmt">[\s\S]*?<\/span>/gi, ''));
    if (!title) continue;

    const catMatch = row.match(/<a[^>]+class="bo_cate_link"[^>]*>([\s\S]*?)<\/a>/i);
    const boardCategory = catMatch ? stripHtml(catMatch[1]) : '';

    const imgMatch = row.match(/<td class="td_img">[\s\S]*?<img[^>]+src=['"]([^'"]+)['"]/i);
    let thumbnail = imgMatch ? normalizeUrl(imgMatch[1]) : '';
    if (thumbnail.includes('noimage') || thumbnail.includes('hLD9hzI')) thumbnail = '';

    const dateMatch = row.match(/<td class="td_date"[^>]*>([\s\S]*?)<\/td>/i);
    const publishedAt = parseDateSafe(dateMatch ? stripHtml(dateMatch[1]) : '');

    const likeMatch = row.match(/<td class="td_num_g"[^>]*>[\s\S]*?<span[^>]*>(\d+)<\/span>/i);
    const likes = likeMatch ? Number(likeMatch[1]) || 0 : 0;

    const isEnded = /line-through|종료|품절/i.test(subjTd[1]);

    items.push({
      id: makeStableId(source.id, url),
      sourceId: source.id,
      sourceName: source.name,
      sourceShort: source.shortName,
      sourceColor: source.color,
      title,
      url,
      snippet: '',
      author: '',
      thumbnail,
      boardCategory,
      publishedAt,
      comments,
      likes,
      views: 0,
      isEnded,
    });
  }

  return items;
}

export async function fetchSourceItems(source) {
  const text = await fetchWithRetry(source.url, { encoding: source.encoding || 'utf-8' });
  switch (source.type) {
    case 'ppomppu-rss':
      return parsePpomppuRss(text, source);
    case 'ruliweb-rss':
      return parseRuliwebRss(text, source);
    case 'clien-html':
      return parseClienHtml(text, source);
    case 'dealbada-html':
      return parseDealbadaHtml(text, source);
    default:
      throw new Error(`Unsupported source type: ${source.type}`);
  }
}
