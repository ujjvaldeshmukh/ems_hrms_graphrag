import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiGatewayUrl || 'http://localhost:8000/api/v1';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  // HR Endpoints (Proxied via API Gateway)
  getEmployees(): Observable<any> {
    return this.http.get(`${this.baseUrl}/hr/employees`, { headers: this.getHeaders() });
  }

  getProjects(): Observable<any> {
    return this.http.get(`${this.baseUrl}/hr/projects`, { headers: this.getHeaders() });
  }

  getLeaves(): Observable<any> {
    return this.http.get(`${this.baseUrl}/hr/leaves`, { headers: this.getHeaders() });
  }

  // AI Endpoints
  sendAiQuery(query: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/ai/chat`, { query }, { headers: this.getHeaders() });
  }
}
