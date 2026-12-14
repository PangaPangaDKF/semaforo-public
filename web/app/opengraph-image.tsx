import { ImageResponse } from 'next/og';

export const alt = 'Gecko Learn: know if a Solana token is healthy, with your rules';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const barras = [
  { ancho: 85, color: '#22C55E' },
  { ancho: 85, color: '#22C55E' },
  { ancho: 55, color: '#EAB308' },
  { ancho: 70, color: '#22C55E' },
  { ancho: 85, color: '#22C55E' },
  { ancho: 55, color: '#EAB308' },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 34,
          backgroundColor: '#0D1217',
          color: '#DFE5EC',
          fontFamily: 'sans-serif',
          padding: 76,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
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
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -3 }}>Gecko Learn</div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 46, lineHeight: 1.15, color: '#BECBDA' }}>
          Know if a Solana token is healthy <span style={{ color: '#4BCC00' }}>— with YOUR rules.</span>
        </div>

        <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
          {barras.map((b, i) => (
            <div key={i} style={{ display: 'flex', flex: 1, height: 16, borderRadius: 8, background: '#212D3B', overflow: 'hidden' }}>
              <div style={{ width: `${b.ancho}%`, height: '100%', background: b.color }} />
            </div>
          ))}
        </div>

        <div style={{ fontSize: 22, color: '#8EA3BE' }}>Powered by Coingecko API · Solana Mobile · Jupiter</div>
      </div>
    ),
    { ...size },
  );
}
