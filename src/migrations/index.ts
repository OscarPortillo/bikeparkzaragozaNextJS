import * as migration_20261206_215116_inicial from './20261206_215116_inicial'
import * as migration_20261206_215906_colecciones_y_globals from './20261206_215906_colecciones_y_globals'
import * as migration_20261207_104839_parque_aviso_y_bicis from './20261207_104839_parque_aviso_y_bicis'
import * as migration_20261207_110117_aparcamiento_rich_text from './20261207_110117_aparcamiento_rich_text'
import * as migration_20261207_111138_redes_cuenta from './20261207_111138_redes_cuenta'
import * as migration_20261207_111343_redes_perfil from './20261207_111343_redes_perfil'
import * as migration_20261207_124530_r2_campos_almacenamiento from './20261207_124530_r2_campos_almacenamiento'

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
  {
    up: migration_20261207_104839_parque_aviso_y_bicis.up,
    down: migration_20261207_104839_parque_aviso_y_bicis.down,
    name: '20261207_104839_parque_aviso_y_bicis',
  },
  {
    up: migration_20261207_110117_aparcamiento_rich_text.up,
    down: migration_20261207_110117_aparcamiento_rich_text.down,
    name: '20261207_110117_aparcamiento_rich_text',
  },
  {
    up: migration_20261207_111138_redes_cuenta.up,
    down: migration_20261207_111138_redes_cuenta.down,
    name: '20261207_111138_redes_cuenta',
  },
  {
    up: migration_20261207_111343_redes_perfil.up,
    down: migration_20261207_111343_redes_perfil.down,
    name: '20261207_111343_redes_perfil',
  },
  {
    up: migration_20261207_124530_r2_campos_almacenamiento.up,
    down: migration_20261207_124530_r2_campos_almacenamiento.down,
    name: '20261207_124530_r2_campos_almacenamiento',
  },
]
