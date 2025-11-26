// item usado por el algoritmo de mochila 0/1
// Cada unidad de producto se representa como un ítem independiente:
//  - weight: costo en enteros (precio * 100)
//  - value: "valor" combinado de ahorro + sostenibilidad

export interface InternalUnitItem {
  originalIndex: number;
  weight: number; // precio unitario en enteros
  value: number; // valor (impacto solo o impacto+ahorro)
}
