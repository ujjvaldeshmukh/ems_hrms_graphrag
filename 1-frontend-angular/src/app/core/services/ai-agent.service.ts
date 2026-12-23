import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AiChatResponse {
  reply: string;
}

@Injectable({
  providedIn: 'root'
})
export class AiAgentService {
  private http = inject(HttpClient);
  private aiUrl = `${environment.apiGatewayUrl}/ai/hr-agent`;

  askHrCopilot(query: string): Observable<AiChatResponse> {
    return this.http.post<AiChatResponse>(this.aiUrl, { query });
  }
}