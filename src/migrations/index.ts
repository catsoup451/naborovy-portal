import * as migration_20261206_171657 from './20261206_171657';
import * as migration_20261206_171927 from './20261206_171927';
import * as migration_20261206_172229 from './20261206_172229';
import * as migration_20261206_172940 from './20261206_172940';
import * as migration_20261206_173217 from './20261206_173217';
import * as migration_20261206_175150 from './20261206_175150';

export const migrations = [
  {
    up: migration_20261206_171657.up,
    down: migration_20261206_171657.down,
    name: '20261206_171657',
  },
  {
    up: migration_20261206_171927.up,
    down: migration_20261206_171927.down,
    name: '20261206_171927',
  },
  {
    up: migration_20261206_172229.up,
    down: migration_20261206_172229.down,
    name: '20261206_172229',
  },
  {
    up: migration_20261206_172940.up,
    down: migration_20261206_172940.down,
    name: '20261206_172940',
  },
  {
    up: migration_20261206_173217.up,
    down: migration_20261206_173217.down,
    name: '20261206_173217',
  },
  {
    up: migration_20261206_175150.up,
    down: migration_20261206_175150.down,
    name: '20261206_175150'
  },
];
