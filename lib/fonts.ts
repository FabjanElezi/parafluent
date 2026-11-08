import { Comfortaa, Manrope } from 'next/font/google';

export const comfortaa = Comfortaa({ subsets: ['latin', 'cyrillic'], weight: ['500', '700'], variable: '--font-comfortaa', display: 'swap' });
export const manrope = Manrope({ subsets: ['latin', 'cyrillic'], weight: ['400', '500', '600', '700'], variable: '--font-manrope', display: 'swap' });
export const fontVars = `${comfortaa.variable} ${manrope.variable}`;
