// Import all front view design images
import EL001_Front from './EL001.png';
import EL002_Front from './EL002 - Front.png';
import EL003_Front from './EL003 - Front.png';
import EL004_Front from './EL004 - Front.png';
import EL005_Front from './EL005 - Front.png';
import EL006_Front from './EL006 - Front.png';
import EL007_Front from './EL007 - Front.png';
import EL008_Front from './EL008 - Front.png';
import EL009_Front from './EL009 - Front.png';
import EL010_Front from './EL010 - Front.png';
import EL011_Front from './EL011 - Front.png';
import EL012_Front from './EL012 - Front.png';
import EL013_Front from './EL013 - Front.png';
import EL014_Front from './EL014 - Front.png';
import EL015_Front from './EL015 - Front.png';
import EL016_Front from './EL016 - Front.png';
import EL017_Front from './EL017 - Front.png';
import EL018_Front from './EL018 - Front.png';
import EL019_Front from './EL019 - Front.png';
import EL020_Front from './EL020 - Front.png';
import EL021_Front from './EL021 - Front.png';

// Import all 3D view design images
import EL001_3D from './EL001 - 3D.png';
import EL002_3D from './EL002 - 3D.png';
import EL003_3D from './EL003 - 3D.png';
import EL004_3D from './EL004 - 3D.png';
import EL005_3D from './EL005 - 3D.png';
import EL006_3D from './EL006 - 3D.png';
import EL007_3D from './EL007 - 3D.png';
import EL008_3D from './EL008 - 3D.png';
import EL009_3D from './EL009 - 3D.png';
import EL010_3D from './EL010 - 3D.png';
import EL011_3D from './EL011 - 3D.png';
import EL012_3D from './EL012 - 3D.png';
import EL013_3D from './EL013 - 3D.png';
import EL014_3D from './EL014 - 3D.png';
import EL015_3D from './EL015 - 3D.png';
import EL016_3D from './EL016 - 3D.png';
import EL017_3D from './EL017 - 3D.png';
import EL018_3D from './EL018 - 3D.png';
import EL019_3D from './EL019 - 3D.png';
import EL020_3D from './EL020 - 3D.png';
import EL021_3D from './EL021 - 3D.png';

// Export front view images mapping
export const frontImages = {
  EL001: EL001_Front,
  EL002: EL002_Front,
  EL003: EL003_Front,
  EL004: EL004_Front,
  EL005: EL005_Front,
  EL006: EL006_Front,
  EL007: EL007_Front,
  EL008: EL008_Front,
  EL009: EL009_Front,
  EL010: EL010_Front,
  EL011: EL011_Front,
  EL012: EL012_Front,
  EL013: EL013_Front,
  EL014: EL014_Front,
  EL015: EL015_Front,
  EL016: EL016_Front,
  EL017: EL017_Front,
  EL018: EL018_Front,
  EL019: EL019_Front,
  EL020: EL020_Front,
  EL021: EL021_Front,
} as const;

// Export 3D view images mapping
export const threeDImages = {
  EL001: EL001_3D,
  EL002: EL002_3D,
  EL003: EL003_3D,
  EL004: EL004_3D,
  EL005: EL005_3D,
  EL006: EL006_3D,
  EL007: EL007_3D,
  EL008: EL008_3D,
  EL009: EL009_3D,
  EL010: EL010_3D,
  EL011: EL011_3D,
  EL012: EL012_3D,
  EL013: EL013_3D,
  EL014: EL014_3D,
  EL015: EL015_3D,
  EL016: EL016_3D,
  EL017: EL017_3D,
  EL018: EL018_3D,
  EL019: EL019_3D,
  EL020: EL020_3D,
  EL021: EL021_3D,
} as const;

export type DesignId = keyof typeof frontImages;