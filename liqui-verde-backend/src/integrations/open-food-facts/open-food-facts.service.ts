import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { AxiosResponse } from 'axios';
import { OpenFoodFactsApiResponse } from './types/open-food-facts-api-response.interface';

@Injectable()
export class OpenFoodFactsService {
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>('OPENFOODFACTS_BASE_URL')!;

    if (!this.baseUrl) {
      throw new Error(
        'OPENFOODFACTS_BASE_URL is not defined in environment variables',
      );
    }
  }

  async getProductByBarcode(barcode: string): Promise<any> {
    const url = `${this.baseUrl}/api/v0/product/${barcode}.json`;

    try {
      const response: AxiosResponse<OpenFoodFactsApiResponse> =
        await firstValueFrom(
          this.httpService.get<OpenFoodFactsApiResponse>(url),
        );

      if (response.data.status !== 1) {
        return null;
      }

      return response.data.product ?? null;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';

      throw new InternalServerErrorException(
        `Error al consultar Open Food Facts: ${message}`,
      );
    }
  }
}
