import { Injectable } from '@nestjs/common';
import {
  SUSTAINABILITY_DECIMALS,
  SUSTAINABILITY_ECOSCORE_WEIGHT,
  SUSTAINABILITY_GRADE_SCORE_MAP,
  SUSTAINABILITY_NOVA_FALLBACK_SCORE,
  SUSTAINABILITY_NOVA_SCORE_MAP,
  SUSTAINABILITY_SCORE_MAX,
  SUSTAINABILITY_SCORE_MIN,
} from './sustainability.config';
import {
  SustainabilityScoringInput,
  SustainabilityScoringResult,
} from './dto/sustainability-scores.dto';

//  Servicio para calcular un puntaje de sostenibilidad
//  combinando:
//  - ecoScore (impacto ambiental global)
//  - nutriScore (calidad nutricional)
//  - NOVA (grado de procesamiento).
@Injectable()
export class SustainabilityService {
  calculate(input: SustainabilityScoringInput): SustainabilityScoringResult {
    const score = this.computeEnvironmentalScore(
      input.ecoScore ?? null,
      input.nutriScore ?? null,
      input.novaGroup ?? null,
    );

    return { score };
  }

  // Combina ecoScore, nutriScore y NOVA en un único score 0–1.
  //
  // Pasos:
  //  Se mapean las letras ecoScore/nutriScore ('a'..'e') a un valor numérico 0–1
  //     usando SUSTAINABILITY_GRADE_SCORE_MAP.
  //  Se mapea NOVA (1..4) a 0–1 usando SUSTAINABILITY_NOVA_SCORE_MAP.
  //  Se arma un arreglo "scores" con:
  //       - ecoScore repetido "SUSTAINABILITY_ECOSCORE_WEIGHT" veces (para darle más peso)
  //       - nutriScore (si existe)
  //       - novaScore (si existe)
  //  Se calcula el promedio simple de todos los valores en scores
  //  Se aplica clamp a [SUSTAINABILITY_SCORE_MIN, SUSTAINABILITY_SCORE_MAX]
  //  Se redondea a SUSTAINABILITY_DECIMALS decimales
  private computeEnvironmentalScore(
    ecoScore: string | null,
    nutriScore: string | null,
    novaGroup: number | null,
  ): number | null {
    const eco = this.mapGradeToScore(ecoScore);
    const nutri = this.mapGradeToScore(nutriScore);
    const nova = this.mapNovaToScore(novaGroup);

    const scores: number[] = [];

    if (eco !== null) {
      for (let i = 0; i < SUSTAINABILITY_ECOSCORE_WEIGHT; i++) {
        scores.push(eco);
      }
    }

    if (nutri !== null) scores.push(nutri);
    if (nova !== null) scores.push(nova);

    if (scores.length === 0) return null;

    const avg = scores.reduce((acc, v) => acc + v, 0) / scores.length;

    return this.roundTo(this.clamp(avg), SUSTAINABILITY_DECIMALS);
  }

  private mapGradeToScore(grade: string | null): number | null {
    if (!grade) return null;

    const normalized = grade.toLowerCase();
    return SUSTAINABILITY_GRADE_SCORE_MAP[normalized] ?? null;
  }

  private mapNovaToScore(nova: number | null): number | null {
    if (!nova || nova <= 0) return null;

    if (nova in SUSTAINABILITY_NOVA_SCORE_MAP) {
      return SUSTAINABILITY_NOVA_SCORE_MAP[nova];
    }

    return SUSTAINABILITY_NOVA_FALLBACK_SCORE;
  }

  private clamp(value: number): number {
    return Math.min(
      SUSTAINABILITY_SCORE_MAX,
      Math.max(SUSTAINABILITY_SCORE_MIN, value),
    );
  }

  private roundTo(value: number, decimals: number): number {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }
}
