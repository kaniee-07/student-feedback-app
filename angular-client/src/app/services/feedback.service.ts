import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Feedback {
  _id: string;
  studentName: string;
  course: string;
  rating: number;
  comment: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class FeedbackService {
  private getBaseUrl() {
    return window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
  }
  private apiUrl = this.getBaseUrl() + '/api/feedback';

  constructor(private http: HttpClient) { }

  getFeedbacks(): Observable<Feedback[]> {
    console.log('Fetching feedback from:', this.apiUrl);
    return this.http.get<Feedback[]>(this.apiUrl);
  }

  getAnalytics(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/analytics`);
  }

  submitFeedback(feedback: Partial<Feedback>): Observable<Feedback> {
    return this.http.post<Feedback>(this.apiUrl, feedback);
  }

  deleteFeedback(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
