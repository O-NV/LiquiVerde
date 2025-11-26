// Configuración centralizada del sistema de scoring de sostenibilidad

export const SUSTAINABILITY_SCORE_MIN = 0; //Límite inferior del score final.
export const SUSTAINABILITY_SCORE_MAX = 1; //Límite superior del score final.

//Cantidad de decimales a usar al redondear el score final
export const SUSTAINABILITY_DECIMALS = Number(
  process.env.SUSTAINABILITY_DECIMALS ?? 3,
);

// Peso relativo del ecoScore dentro del promedio final
// En lugar de usar ecoScore, nutriScore y NOVA 1 vez cada uno,
// ecoScore se repetirá N veces en la lista de scores antes de promediar
export const SUSTAINABILITY_ECOSCORE_WEIGHT = Number(
  process.env.SUSTAINABILITY_ECOSCORE_WEIGHT ?? 2,
);

// Mapeo de letras ecoScore/nutriScore ('a'..'e') a scores 0–1
// ('a' = más sostenible, 'e' = peor)
// Este mapeo es arbitrario
export const SUSTAINABILITY_GRADE_SCORE_MAP: Record<string, number> = {
  a: 1,
  b: 0.8,
  c: 0.6,
  d: 0.4,
  e: 0.2,
};

// Mapeo NOVA (1..4) a 0–1
// 1 = mínimamente procesado (más sostenible)
// 4 = ultra procesado (menos sostenible)
export const SUSTAINABILITY_NOVA_SCORE_MAP: Record<number, number> = {
  1: 1,
  2: 0.75,
  3: 0.5,
  4: 0.25,
};

// Puntaje por defecto si viene un NOVA fuera del rango esperado
// Por defecto = 0.1 (valor bajo para indicar incertidumbre).
export const SUSTAINABILITY_NOVA_FALLBACK_SCORE = Number(
  process.env.SUSTAINABILITY_NOVA_FALLBACK_SCORE ?? 0.1,
);
