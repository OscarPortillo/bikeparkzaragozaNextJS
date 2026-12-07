import * as migration_20261206_215116_inicial from './20261206_215116_inicial'
import * as migration_20261206_215906_colecciones_y_globals from './20261206_215906_colecciones_y_globals'

export const migrations = [
  {
    up: migration_20261206_215116_inicial.up,
    down: migration_20261206_215116_inicial.down,
    name: '20261206_215116_inicial',
  },
  {
    up: migration_20261206_215906_colecciones_y_globals.up,
    down: migration_20261206_215906_colecciones_y_globals.down,
    name: '20261206_215906_colecciones_y_globals',
  },
]
