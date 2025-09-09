// Import all design images
import EL001 from '@assets/EL001_1757404528961.jpg';
import EL002 from '@assets/EL002_1757404528958.jpg';
import EL003 from '@assets/EL003_1757404528957.jpg';
import EL004 from '@assets/EL004_1757404528956.jpg';
import EL005 from '@assets/EL005_1757404528954.jpg';
import EL006 from '@assets/EL006_1757404528964.jpg';
import EL007 from '@assets/EL007_1757404528963.jpg';
import EL008 from '@assets/EL008_1757404528962.jpg';
import EL009 from '@assets/EL009_1757404528962.jpg';
import EL010 from '@assets/EL0010_1757404528961.jpg';
import EL011 from '@assets/EL0011_1757404528960.jpg';
import EL012 from '@assets/EL0012_1757404528960.jpg';
import EL013 from '@assets/EL0013_1757404528959.jpg';
import EL014 from '@assets/EL0014_1757404528958.jpg';

// Export design images mapping
export const designImages = {
  EL001,
  EL002,
  EL003,
  EL004,
  EL005,
  EL006,
  EL007,
  EL008,
  EL009,
  EL010,
  EL011,
  EL012,
  EL013,
  EL014,
} as const;

export type DesignId = keyof typeof designImages;