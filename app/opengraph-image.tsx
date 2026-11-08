import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import { join } from 'path';

export const alt = 'ParaFluent – English with Viktoriia';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OgImage() {
  const [avatar, hero] = await Promise.all([
    readFile(join(process.cwd(), 'public', 'avatar.jpg')),
    readFile(join(process.cwd(), 'public', 'hero-nyc-sunset.jpg')),
  ]);
  const avatarSrc = `data:image/jpeg;base64,${avatar.toString('base64')}`;
  const heroSrc = `data:image/jpeg;base64,${hero.toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'sans-serif' }}>
        <img src={heroSrc} alt="" width={1200} height={630} style={{ position: 'absolute', inset: 0, width: 1200, height: 630, objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', background: 'linear-gradient(90deg, rgba(10,18,40,0.78) 0%, rgba(10,18,40,0.5) 60%, rgba(10,18,40,0.25) 100%)' }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 60, padding: '0 80px', width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 2, color: '#A9CBFF', textTransform: 'uppercase' }}>English with Viktoriia</div>
            <div style={{ fontSize: 92, fontWeight: 800, color: '#FFFFFF', display: 'flex' }}>
              Para<span style={{ color: '#A9CBFF' }}>Fluent</span>
            </div>
            <div style={{ fontSize: 38, color: '#E1E9F4' }}>Your safe space for English</div>
            <div style={{ fontSize: 26, color: '#C9D6E6', marginTop: 10 }}>Free trial lesson · Translation EN · UA · ES</div>
          </div>
            <img src={avatarSrc} alt="" width={340} height={340} style={{ width: 340, height: 340, borderRadius: 999, border: '10px solid #FFFFFF', objectFit: 'cover' }} />
        </div>
      </div>
    ),
    size,
  );
}
