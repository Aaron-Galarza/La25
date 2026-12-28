import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const socialSize = { width: 1200, height: 630 };

export async function socialImage() {
  const png = await readFile(join(process.cwd(), 'public/logo.png'), 'base64');
  return new ImageResponse(
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#080808',
    }}>
      <div style={{
        width: 440, height: 440,
        backgroundImage: 'url(data:image/png;base64,' + png + ')',
        backgroundSize: 'contain',
      }} />
    </div>,
    socialSize,
  );
}
