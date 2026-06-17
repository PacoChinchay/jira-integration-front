import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateRequestPayload, RequestModel } from './request.model';

export interface RequestRepositoryPort {
  create(payload: CreateRequestPayload): Observable<RequestModel>;
  findById(id: string): Observable<RequestModel>;
  findAll(): Observable<RequestModel[]>;
}

export const REQUEST_REPOSITORY_PORT = new InjectionToken<RequestRepositoryPort>(
  'REQUEST_REPOSITORY_PORT',
);
