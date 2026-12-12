import { PixelSprite } from '../pixel-sprite';

const cookieFrames = [
  [
    '...#####...',
    '.#CCCCCC#..',
    '#CC#CC#CC#.',
    '#CCCCCCCC#.',
    '#C##CCC#C#.',
    '#CCRRRRCC#.',
    '.#CCCCCC#..',
    '...#####...',
  ],
  [
    '...........',
    '...#####...',
    '.#CCCCCC#..',
    '#CC#CC#CC#.',
    '#CCCCCCCC#.',
    '#C##CCC#C#.',
    '#CCRRRRCC#.',
    '.########..',
  ],
];

const colors = {
  '#': 'var(--ms-color-border)',
  C: 'var(--ms-color-secondary)',
  R: 'var(--ms-color-primary)',
};

export default function PixelSpriteBasicExample() {
  return <PixelSprite frames={cookieFrames} colors={colors} pixelSize={6} fps={3} label="Masita saltando" />;
}
