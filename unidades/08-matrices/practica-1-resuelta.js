/**
 * ============================================================================
 * PRÁCTICA INTEGRADORA DE MATRICES — Una resolución posible
 * Mantenimiento predictivo: vibración de motores
 * Programación en Computación — UTN FRRQ 2026
 * ============================================================================
 *
 * Enunciado: practica-1.pdf, en esta misma carpeta.
 *
 * No es la única forma correcta de resolverla: los nombres y la manera de
 * repartir el trabajo entre funciones pueden variar. Lo que no varía son las
 * reglas de la cátedra (bucles tradicionales, funciones con parámetros y
 * retorno, ninguna función modifica la matriz que recibe).
 *
 * Fijate en el inciso 4: ante un empate gana la ÚLTIMA medición, por eso la
 * comparación es >= y no >. Con la matriz fija hay un empate real.
 *
 * Para comparar con los ejemplos del enunciado, usá la matriz fija que está
 * comentada en el programa principal.
 */

const MOTORS = ['M-01', 'M-02', 'M-03', 'M-04', 'M-05', 'M-06']
const LIMIT = [4.5, 4.5, 4.5, 7.1, 7.1, 7.1] // mm/s
const DAYS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom']
const ALERT_FACTOR = 0.8
const MIN_ALARMS = 2

/**
 * Genera un número entero aleatorio en el rango [min, max].
 * @param {number} min - Valor mínimo del rango (inclusive)
 * @param {number} max - Valor máximo del rango (inclusive)
 * @returns {number} Entero aleatorio entre min y max
 */
const rndInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

// ----------------------------------------------------------------------------
// Inciso 1 — Generación de datos
// ----------------------------------------------------------------------------

/**
 * Genera la matriz de vibraciones: una fila por motor, una columna por día.
 * El tope de cada fila depende del límite de ese motor.
 * @param {number[]} limits - Límite de vibración de cada motor (mm/s)
 * @param {number} days - Cantidad de días
 * @returns {number[][]} Vibración de cada motor en cada día (mm/s, 1 decimal)
 */
const createVibrationMatrix = (limits, days) => {
  const matrix = new Array(limits.length)

  for (let i = 0; i < limits.length; i++) {
    matrix[i] = new Array(days)
    for (let j = 0; j < days; j++) {
      matrix[i][j] = rndInt(5, Math.round(16 * limits[i])) / 10
    }
  }

  return matrix
}

// ----------------------------------------------------------------------------
// Inciso 2 — Promedios
// ----------------------------------------------------------------------------

/**
 * Calcula el promedio de cada fila de una matriz.
 * @param {number[][]} matrix - Matriz de números
 * @returns {number[]} Promedio de cada fila, con 1 decimal
 */
const rowAverages = (matrix) => {
  const averages = new Array(matrix.length)
  let sum = 0

  for (let i = 0; i < matrix.length; i++) {
    sum = 0
    for (let j = 0; j < matrix[i].length; j++) {
      sum += matrix[i][j]
    }
    averages[i] = Number((sum / matrix[i].length).toFixed(1))
  }

  return averages.slice()
}

/**
 * Calcula el promedio de cada columna de una matriz.
 * @param {number[][]} matrix - Matriz de números
 * @returns {number[]} Promedio de cada columna, con 1 decimal
 */
const colAverages = (matrix) => {
  const averages = new Array(matrix[0].length)
  let sum = 0

  for (let j = 0; j < matrix[0].length; j++) {
    sum = 0
    for (let i = 0; i < matrix.length; i++) {
      sum += matrix[i][j]
    }
    averages[j] = Number((sum / matrix.length).toFixed(1))
  }

  return averages.slice()
}

// ----------------------------------------------------------------------------
// Inciso 3 — Estado de cada medición
// ----------------------------------------------------------------------------

/**
 * Clasifica una medición según el límite de su motor.
 * @param {number} value - Vibración medida (mm/s)
 * @param {number} limit - Límite del motor (mm/s)
 * @returns {string} 'OK', 'ALERTA' o 'ALARMA'
 */
const stateOf = (value, limit) => {
  if (value < ALERT_FACTOR * limit) {
    return 'OK'
  } else if (value <= limit) {
    return 'ALERTA'
  } else {
    return 'ALARMA'
  }
}

/**
 * Genera la matriz de estados de todas las mediciones.
 * @param {number[][]} matrix - Vibraciones (mm/s)
 * @param {number[]} limits - Límite de cada motor (mm/s)
 * @returns {string[][]} Estado de cada medición
 */
const getStateMatrix = (matrix, limits) => {
  const states = new Array(matrix.length)

  for (let i = 0; i < matrix.length; i++) {
    states[i] = new Array(matrix[i].length)
    for (let j = 0; j < matrix[i].length; j++) {
      states[i][j] = stateOf(matrix[i][j], limits[i])
    }
  }

  return states
}

/**
 * Cuenta, en cada fila de una matriz, cuántos elementos son iguales a un valor.
 * @param {string[][]} matrix - Matriz donde contar
 * @param {string} value - Valor a contar
 * @returns {number[]} Cantidad por fila
 */
const countPerRow = (matrix, value) => {
  const counts = new Array(matrix.length)

  for (let i = 0; i < matrix.length; i++) {
    counts[i] = 0
    for (let j = 0; j < matrix[i].length; j++) {
      if (matrix[i][j] === value) {
        counts[i]++
      }
    }
  }

  return counts.slice()
}

/**
 * Cuenta, en cada columna de una matriz, cuántos elementos son iguales a un valor.
 * @param {string[][]} matrix - Matriz donde contar
 * @param {string} value - Valor a contar
 * @returns {number[]} Cantidad por columna
 */
const countPerCol = (matrix, value) => {
  const counts = new Array(matrix[0].length)

  for (let j = 0; j < matrix[0].length; j++) {
    counts[j] = 0
    for (let i = 0; i < matrix.length; i++) {
      if (matrix[i][j] === value) {
        counts[j]++
      }
    }
  }

  return counts.slice()
}

/**
 * Suma todos los elementos de un vector.
 * @param {number[]} vector - Vector de números
 * @returns {number} Suma de los elementos
 */
const sumAll = (vector) => {
  let total = 0

  for (let i = 0; i < vector.length; i++) {
    total += vector[i]
  }

  return total
}

// ----------------------------------------------------------------------------
// Inciso 4 — Mayor vibración relativa
// ----------------------------------------------------------------------------

/**
 * Busca la medición más cercana (o más alejada por encima) de su límite:
 * el mayor VIB[i][j] / LIMIT[i]. Ante un empate, se queda con la ÚLTIMA.
 * @param {number[][]} matrix - Vibraciones (mm/s)
 * @param {number[]} limits - Límite de cada motor (mm/s)
 * @returns {number[]} [porcentaje del límite, fila, columna]
 */
const findMaxRelative = (matrix, limits) => {
  let max = matrix[0][0] / limits[0]
  let row = 0
  let col = 0
  let ratio = 0

  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j < matrix[i].length; j++) {
      ratio = matrix[i][j] / limits[i]
      if (ratio >= max) {
        max = ratio
        row = i
        col = j
      }
    }
  }

  return [Number((max * 100).toFixed(1)), row, col].slice()
}

// ----------------------------------------------------------------------------
// Inciso 5 — Reporte de mantenimiento
// ----------------------------------------------------------------------------

/**
 * Busca la posición del mayor valor de un vector (la primera, si hay empate).
 * @param {number[]} vector - Vector de números
 * @returns {number} Posición del máximo
 */
const maxPosition = (vector) => {
  let max = vector[0]
  let position = 0

  for (let i = 1; i < vector.length; i++) {
    if (vector[i] > max) {
      max = vector[i]
      position = i
    }
  }

  return position
}

/**
 * Devuelve los motores con minAlarms alarmas o más. Primero cuenta y después
 * copia.
 * @param {number[]} alarms - Alarmas de cada motor
 * @param {number} minAlarms - Mínimo de alarmas para intervenir un motor
 * @returns {number[]} Índice de cada motor a intervenir
 */
const getMotorsToRepair = (alarms, minAlarms) => {
  let count = 0

  for (let i = 0; i < alarms.length; i++) {
    if (alarms[i] >= minAlarms) {
      count++
    }
  }

  const motors = new Array(count)
  let k = 0

  for (let i = 0; i < alarms.length; i++) {
    if (alarms[i] >= minAlarms) {
      motors[k] = i
      k++
    }
  }

  return motors.slice()
}

// ----------------------------------------------------------------------------
// Mostrar: reciben datos ya calculados, los imprimen y no devuelven nada
// ----------------------------------------------------------------------------

/**
 * Muestra un valor por nombre (motor o día), con los decimales pedidos.
 * @param {string} title - Título del listado
 * @param {string[]} names - Nombre de cada elemento
 * @param {number[]} values - Un valor por nombre
 * @param {number} decimals - Cantidad de decimales
 */
const printByName = (title, names, values, decimals) => {
  console.log(title)
  for (let i = 0; i < names.length; i++) {
    console.log(`  ${names[i]}: ${values[i].toFixed(decimals)}`)
  }
}

/**
 * Muestra el promedio de cada motor junto a su límite.
 * @param {number[]} averages - Promedio de cada motor (mm/s)
 * @param {string[]} motors - Nombre de cada motor
 * @param {number[]} limits - Límite de cada motor (mm/s)
 */
const printMotorAverages = (averages, motors, limits) => {
  console.log('\nPromedio por motor (mm/s):')
  for (let i = 0; i < motors.length; i++) {
    console.log(`  ${motors[i]}: ${averages[i].toFixed(1)}  (límite ${limits[i]})`)
  }
}

/**
 * Muestra los motores a intervenir, o «Ninguno» si no hay.
 * @param {number[]} toRepair - Índice de cada motor a intervenir
 * @param {string[]} motors - Nombre de cada motor
 * @param {number[]} alarms - Alarmas de cada motor
 * @param {number[]} averages - Promedio de cada motor (mm/s)
 * @param {number} minAlarms - Mínimo de alarmas, para el título
 */
const printMotorsToRepair = (toRepair, motors, alarms, averages, minAlarms) => {
  let motor = 0

  console.log(`Motores a intervenir (${minAlarms} o más alarmas):`)
  if (toRepair.length === 0) {
    console.log('  Ninguno')
  }
  for (let k = 0; k < toRepair.length; k++) {
    motor = toRepair[k]
    console.log(`  ${motors[motor]}: ${alarms[motor]} alarmas, promedio ${averages[motor].toFixed(1)} mm/s`)
  }
}

// ----------------------------------------------------------------------------
// Programa principal
// ----------------------------------------------------------------------------

// Para comparar con los ejemplos del enunciado, usar la matriz fija:
// const VIB = [
//   [2.1, 2.4, 3.6, 4.5, 4.9, 5.3, 2.2],
//   [1.8, 1.9, 2.0, 2.2, 2.1, 1.9, 2.0],
//   [3.0, 4.7, 3.1, 2.9, 3.2, 3.0, 3.3],
//   [5.2, 5.5, 5.9, 6.3, 7.1, 7.6, 8.4],
//   [9.1, 4.0, 3.8, 4.2, 4.1, 3.9, 4.0],
//   [6.0, 6.2, 5.8, 9.1, 6.1, 5.9, 6.0]
// ]
const VIB = createVibrationMatrix(LIMIT, DAYS.length)

console.log('Vibración diaria por motor VIB (mm/s):')
console.table(VIB)

const AVG_MOTOR = rowAverages(VIB)
const AVG_DAY = colAverages(VIB)

printMotorAverages(AVG_MOTOR, MOTORS, LIMIT)
printByName('Promedio por día (mm/s):', DAYS, AVG_DAY, 1)

const STATE = getStateMatrix(VIB, LIMIT)
const ALARMS = countPerRow(STATE, 'ALARMA')

console.log('\nEstado de cada medición:')
console.table(STATE)
printByName('Alarmas por motor:', MOTORS, ALARMS, 0)
console.log(`Total de alarmas en la semana: ${sumAll(ALARMS)}`)

const worst = findMaxRelative(VIB, LIMIT)

console.log(`\nMayor vibración relativa: ${MOTORS[worst[1]]} el ${DAYS[worst[2]]}, ` +
  `${VIB[worst[1]][worst[2]]} mm/s (${worst[0]} % de su límite)`)

const ALARMS_DAY = countPerCol(STATE, 'ALARMA')
const worstDay = maxPosition(ALARMS_DAY)
const TO_REPAIR = getMotorsToRepair(ALARMS, MIN_ALARMS)

console.log('\n─── Reporte de mantenimiento ───')
printMotorsToRepair(TO_REPAIR, MOTORS, ALARMS, AVG_MOTOR, MIN_ALARMS)
console.log(`Día más crítico: ${DAYS[worstDay]} (${ALARMS_DAY[worstDay]} alarmas)`)
