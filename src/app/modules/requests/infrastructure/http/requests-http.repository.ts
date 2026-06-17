import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { CreateRequestPayload, RequestModel } from '../../domain/request.model';
import { RequestRepositoryPort } from '../../domain/request.repository.port';

@Injectable()
export class RequestsHttpRepository implements RequestRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly createUrl = `${environment.apiUrl}/jira/requests`;
  private readonly readUrl   = `${environment.apiUrl}/requests`;

  create(payload: CreateRequestPayload): Observable<RequestModel> {
    return this.http.post<RequestModel>(this.createUrl, payload);
  }

  findById(id: string): Observable<RequestModel> {
    return this.http.get<RequestModel>(`${this.readUrl}/${id}`);
  }

  findAll(): Observable<RequestModel[]> {
    return this.http.get<RequestModel[]>(this.readUrl);
  }
}
