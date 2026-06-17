import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateRequestPayload, RequestModel } from '../domain/request.model';
import { REQUEST_REPOSITORY_PORT } from '../domain/request.repository.port';

@Injectable({ providedIn: 'root' })
export class RequestsService {
  private readonly repository = inject(REQUEST_REPOSITORY_PORT);

  submitRequest(payload: CreateRequestPayload): Observable<RequestModel> {
    return this.repository.create(payload);
  }

  getRequest(id: string): Observable<RequestModel> {
    return this.repository.findById(id);
  }

  getAllRequests(): Observable<RequestModel[]> {
    return this.repository.findAll();
  }
}
