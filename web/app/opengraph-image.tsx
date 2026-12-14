import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Gecko Learn, the Solana Token Professor: know if a Solana token is healthy, with your rules';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The 4 chameleon states of the brand: round face, word and colour. */
const ESTADOS = [
  { archivo: 'face-green.png', palabra: 'OK', color: '#22C55E' },
  { archivo: 'face-yellow.png', palabra: 'Watch', color: '#EAB308' },
  { archivo: 'face-red.png', palabra: 'Exit', color: '#EF4444' },
  { archivo: 'face-grey.png', palabra: 'No data', color: '#94A3B8' },
];

/** A brand PNG from web/public/brand as a data URL; null if it is missing, so the card still renders. */
async function marca(archivo: string): Promise<string | null> {
  try {
    const datos = await readFile(join(process.cwd(), 'public', 'brand', archivo));
    return `data:image/png;base64,${datos.toString('base64')}`;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [logo, profesor, ...caras] = await Promise.all([
    marca('logo-face.png'),
    marca('pose-professor.png'),
    ...ESTADOS.map((e) => marca(e.archivo)),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#0D1217',
          color: '#DFE5EC',
          fontFamily: 'sans-serif',
          padding: '64px 64px 64px 76px',
        }}
      >
        {profesor ? (
          <div
            style={{
              position: 'absolute',
              right: 40,
              top: 70,
              width: 470,
              height: 470,
              borderRadius: 999,
              background: 'radial-gradient(closest-side, rgba(75, 204, 0, 0.24), rgba(153, 69, 255, 0.1) 70%, rgba(13, 18, 23, 0) 100%)',
            }}
          />
        ) : null}
        {profesor ? (
          // The PNG ends flat under the book, with ~18 px of empty margin: it sits on the bottom edge of the card,
          // so the cut becomes the frame.
          <img
            src={profesor}
            width={420}
            height={450}
            alt=""
            style={{ position: 'absolute', right: 66, bottom: -16, objectFit: 'contain' }}
          />
        ) : null}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30, width: 680 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {logo ? (
              <img src={logo} width={92} height={92} alt="" style={{ objectFit: 'contain' }} />
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  background: '#080B0F',
                  border: '1px solid #384A61',
                  borderRadius: 14,
                  padding: 10,
                }}
              >
                <div style={{ width: 14, height: 14, borderRadius: 999, background: '#EF4444', opacity: 0.5 }} />
                <div style={{ width: 14, height: 14, borderRadius: 999, background: '#EAB308' }} />
                <div style={{ width: 14, height: 14, borderRadius: 999, background: '#22C55E', opacity: 0.5 }} />
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>Gecko Learn</div>
              <div style={{ fontSize: 28, color: '#4BCC00', marginTop: 8 }}>The Solana Token Professor</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', fontSize: 44, lineHeight: 1.15, color: '#BECBDA' }}>
            Know if a Solana token is healthy, with your own rules.
          </div>

          <div style={{ display: 'flex', gap: 26, marginTop: 4 }}>
            {ESTADOS.map((e, i) => (
              <div key={e.archivo} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {caras[i] ? (
                  <img src={caras[i] as string} width={56} height={56} alt="" style={{ objectFit: 'contain' }} />
                ) : (
                  <div style={{ width: 28, height: 28, borderRadius: 999, background: e.color }} />
                )}
                <div style={{ fontSize: 26, fontWeight: 700, color: e.color }}>{e.palabra}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: 22, color: '#8EA3BE' }}>Powered by Coingecko API · Solana Mobile · Jupiter</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
