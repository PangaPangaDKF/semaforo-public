import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { busquedasX, descripcionCorta, handleX, investigacion, temasParaAprender, trataDelToken } from './investigar.mjs';

const MINT = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';
// Shapes copied from the live answers of 2026-12-14 (GET /news?coin_id=jupiter-exchange-solana, type news and guides).
const NOTICIAS = [
  { title: 'Quant (QNT) Up 6.5%, Ethereum Classic (ETC) Up 5.8% as Altcoins Rebound', url: 'https://example.org/a', source_name: 'BSC News', posted_at: '2026-12-13T10:00:00Z', type: 'news' },
  { title: 'Phoenix Overtakes Jupiter in Solana Perps Open Interest', url: 'https://example.org/b', source_name: 'The Defiant', posted_at: '2026-12-12T10:00:00Z', type: 'news' },
  { title: 'Bad link', url: 'javascript:alert(1)', source_name: 'x', posted_at: '2026-12-11T10:00:00Z', type: 'news' },
];
const GUIAS = [{ title: 'What Is Jupiter (JUP)? Solana’s largest DeFi Superapp', url: 'https://www.coingecko.com/learn/what-is-jupiter-crypto-solana', source_name: 'CoinGecko', posted_at: '2025-11-07T00:00:00Z', type: 'guide' }];
const COIN = {
  id: 'jupiter-exchange-solana', name: 'Jupiter', symbol: 'jup',
  description: { en: '<p>Jupiter is the <a href="x">key</a> liquidity aggregator for Solana. It offers swaps &amp; perps. A third sentence.</p>' },
  categories: ['Decentralized Exchange (DEX)', 'Exchange-based Tokens', 'Decentralized Finance (DeFi)', 'Perpetuals', 'Extra'],
  genesis_date: null,
  market_data: { ath_date: { usd: '2024-01-31T07:02:47.000Z' }, ath_change_percentage: { usd: -88.456 } },
  watchlist_portfolio_users: 139046,
  sentiment_votes_up_percentage: 20,
  links: { twitter_screen_name: 'JupiterExchange' },
};

describe('Gecko research agent', () => {
  it('tells a headline ABOUT the token from a round-up that only tags it', () => {
    assert.equal(trataDelToken('Phoenix Overtakes Jupiter in Solana Perps', { nombre: 'Jupiter', simbolo: 'jup' }), true);
    assert.equal(trataDelToken('Why $JUP is moving', { nombre: 'Jupiter', simbolo: 'jup' }), true);
    assert.equal(trataDelToken('Quant (QNT) Up 6.5% as Altcoins Rebound', { nombre: 'Jupiter', simbolo: 'jup' }), false);
    assert.equal(trataDelToken('Jupiterian dreams', { nombre: 'Jupiter', simbolo: 'jup' }), false);
  });

  it('turns the HTML description into 2 plain sentences', () => {
    assert.equal(descripcionCorta(COIN.description.en), 'Jupiter is the key liquidity aggregator for Solana. It offers swaps & perps.');
    assert.equal(descripcionCorta(''), null);
    assert.equal(descripcionCorta(null), null);
  });

  it('builds live X searches without any X key, and only for safe handles and tickers', () => {
    const x = busquedasX({ simbolo: 'jup', mint: MINT, handle: 'JupiterExchange' }, 'en');
    assert.deepEqual(x.map((b) => b.id), ['cuenta', 'cashtag', 'mint']);
    assert.equal(x[0].url, 'https://x.com/JupiterExchange');
    assert.equal(x[1].url, 'https://x.com/search?q=%24JUP&f=live');
    assert.equal(x[2].url, `https://x.com/search?q=${MINT}&f=live`);
    const raro = busquedasX({ simbolo: 'a b', mint: MINT, handle: 'bad handle!' }, 'en');
    assert.deepEqual(raro.map((b) => b.id), ['mint']);
  });

  it('finds the official X account on the coin page or in the official links', () => {
    assert.equal(handleX({ coin: COIN }), 'JupiterExchange');
    assert.equal(handleX({ redes: [{ tipo: 'x', url: 'https://x.com/bonk_inu' }] }), 'bonk_inu');
    assert.equal(handleX({ redes: [{ tipo: 'web', url: 'https://bonk.com' }] }), null);
  });

  it('a full report: story, news about it first, guides, X, learning topics and tips', () => {
    const r = investigacion({
      mint: MINT, coin: COIN, noticias: NOTICIAS, guias: GUIAS, lang: 'en',
      informe: { areas: [{ id: 'mercado', color: 'amarillo' }, { id: 'creador', color: 'rojo' }, { id: 'reglas', color: 'verde' }] },
      alertaRug: null, historiaDetalle: { creadorVentas: 1, liquidezUsd: 5_000 },
    });
    assert.equal(r.historia.descripcion.startsWith('Jupiter is the key'), true);
    assert.equal(r.historia.categorias.length, 4);
    assert.equal(r.historia.maximoFecha, '2024-01-31');
    assert.equal(r.historia.desdeMaximoPct, -88.5);
    assert.equal(r.historia.seguidores, 139046);
    assert.equal(r.noticias.length, 2, 'the javascript: link is dropped');
    assert.equal(r.noticias[0].sobreEste, true);
    assert.equal(r.noticias[0].fuente, 'The Defiant');
    assert.equal(r.guias[0].tipo, 'guia');
    assert.deepEqual(r.aprender, ['area-creador', 'liquidez', 'que-mide']);
    assert.deepEqual(r.pasos.map((p) => [p.id, p.estado]), [['ficha', 'ok'], ['noticias', 'ok'], ['guias', 'ok'], ['x', 'ok'], ['aprender', 'ok']]);
    assert.match(r.pasos[1].texto, /2 found, 1 about this token/);
    assert.equal(r.consejos.length, 3);
    assert.match(r.consejos[0], /creator sold/);
  });

  it('a pump.fun token with no Coingecko page still gets X searches and learning topics', () => {
    const r = investigacion({ mint: MINT, simbolo: 'CAT', redes: [{ tipo: 'x', url: 'https://x.com/catcoin' }], alertaRug: { nivel: 'rojo' }, lang: 'es' });
    assert.equal(r.historia, null);
    assert.deepEqual(r.noticias, []);
    assert.deepEqual(r.pasos.map((p) => [p.id, p.estado]), [['ficha', 'vacio'], ['x', 'ok'], ['aprender', 'ok']]);
    assert.match(r.pasos[0].texto, /no tiene página/);
    assert.equal(r.x[0].url, 'https://x.com/catcoin');
    assert.equal(r.aprender[0], 'rugpull');
  });

  it('a failed call reads as a failure, never as «nothing found»', () => {
    const r = investigacion({ mint: MINT, coin: COIN, fallos: { noticias: true, guias: true }, lang: 'en' });
    assert.deepEqual(r.pasos.filter((p) => p.estado === 'fallo').map((p) => p.id), ['noticias', 'guias']);
    assert.ok(!r.consejos.some((c) => /Nobody writes/.test(c)), 'no «nobody writes» claim when the news call failed');
  });

  it('learning topics: rug first, then the worst areas, padded with the basics, max 3', () => {
    assert.deepEqual(temasParaAprender({}), ['que-mide', 'consejo']);
    assert.deepEqual(temasParaAprender({ alertaRug: { nivel: 'amarillo' }, informe: { areas: [{ id: 'duenos', color: 'amarillo' }, { id: 'vida', color: 'rojo' }] } }), ['rugpull', 'area-historia', 'area-duenos']);
  });

  it('never gives buy or sell advice and spells Coingecko', () => {
    for (const lang of ['en', 'es']) {
      const r = investigacion({ mint: MINT, coin: COIN, noticias: NOTICIAS, guias: GUIAS, alertaRug: { nivel: 'rojo' }, historiaDetalle: { creadorVentas: 2, liquidezUsd: 100 }, lang });
      const txt = JSON.stringify({ pasos: r.pasos, consejos: r.consejos, x: r.x });
      assert.doesNotMatch(txt, /\b(you should (buy|sell)|buy now|sell now|compra ya|vende ya)\b/i);
      assert.doesNotMatch(txt, /CoinGecko/);
    }
  });
});
