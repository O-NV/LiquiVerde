import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { OptimizationRequest, OptimizationResultDto } from '../_models/optimization.model';
import { RestResponse } from '../app/config/rest-response';
import { pathUri } from '../app/config/config';
import { ProductAggregatedDto } from '../_models/product.model';

@Injectable({
  providedIn: 'root',
})
export class LiquiVerdeService {
  constructor(private readonly http: HttpClient) {}

  /** GET /products/:barcode */
  getProductByBarcode(barcode: string): Observable<RestResponse<ProductAggregatedDto>> {
    return this.http
      .get<ProductAggregatedDto>(`${pathUri}/products/${barcode}`, {
        observe: 'response',
      })
      .pipe(map((resp) => RestResponse.generateResponse<ProductAggregatedDto>(resp)));
  }

  /** POST /optimization */

  optimizeList(dto: OptimizationRequest): Observable<RestResponse<OptimizationResultDto>> {
    return this.http
      .post<OptimizationResultDto>(`${pathUri}/optimization`, dto, {
        observe: 'response',
      })
      .pipe(
        map((resp) => RestResponse.generateResponse<OptimizationResultDto>(resp))
      );
  }
}
