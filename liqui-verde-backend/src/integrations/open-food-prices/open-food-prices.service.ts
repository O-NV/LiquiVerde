import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import type { AxiosResponse } from 'axios';
import {
  OpenfoodPricesApiResponse,
  OpenFoodPricesItem,
} from './types/open-food-prices-api-response.interface';

@Injectable()
export class OpenFoodPricesService {
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>('OPENFOODPRICES_BASE_URL')!;

    if (!this.baseUrl) {
      throw new Error(
        'OPENFOODPRICES_BASE_URL is not defined in environment variables',
      );
    }
  }

  async getPricesByBarcode(barcode: string): Promise<OpenFoodPricesItem[]> {
    const url = `${this.baseUrl}/api/v1/prices?product_code=${barcode}`;

    try {
      const request$ = this.httpService.get<OpenfoodPricesApiResponse>(url);

      const response: AxiosResponse<OpenfoodPricesApiResponse> =
        await firstValueFrom(request$);

      return response.data?.items ?? [];
    } catch (error) {
      throw new InternalServerErrorException(
        'Error al consultar Open Prices API',
        error instanceof Error ? error.message : String(error),
      );
    }
  }
}
