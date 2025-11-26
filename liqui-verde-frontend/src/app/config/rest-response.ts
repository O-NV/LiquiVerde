import { HttpResponse } from '@angular/common/http';
import { keyMsgRespHeader200x } from './config';

export class RestResponse<T> {
  public message?: string | null;
  public ok?: boolean;
  public code?: number;
  public body?: T | null;

  static generateResponse<T>(httpResponse: HttpResponse<T>): RestResponse<T> {
    const response = new RestResponse<T>();
    const code = httpResponse.status;

    response.ok = true;
    response.body = httpResponse.body;
    response.code = 200;
    response.message = undefined;

    if (code !== 200) {
      response.ok = httpResponse.ok;
      response.code = code;
      response.message = httpResponse.headers.get(keyMsgRespHeader200x);
    }

    return response;
  }
}
