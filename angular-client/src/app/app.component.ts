import { Component, OnInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { FeedbackService, Feedback } from './services/feedback.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  feedbacks: Feedback[] = [];
  filteredList: Feedback[] = [];
  
  searchQuery = '';
  selectedCourse = '';
  sortBy = 'date';
  
  totalCount = 0;
  averageRating = '0';
  isDark = false;
  apiError = '';
  isLoading = true;

  constructor(private api: FeedbackService, private zone: NgZone) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.apiError = '';
    
    this.api.getFeedbacks().subscribe({
      next: (res) => {
        this.zone.run(() => {
          this.feedbacks = res;
          this.applySearch();
          this.isLoading = false;
        });
      },
      error: (err) => {
        console.error('API Error:', err);
        this.apiError = 'Could not connect to server. Check if backend is running on port 5000.';
        this.isLoading = false;
      }
    });

    this.api.getAnalytics().subscribe(res => {
      this.totalCount = res.totalCount;
      this.averageRating = res.averageRating;
    });
  }

  applySearch() {
    let result = [...this.feedbacks];

    if (this.selectedCourse) {
      result = result.filter(item => item.course === this.selectedCourse);
    }

    if (this.searchQuery) {
      const qs = this.searchQuery.toLowerCase();
      result = result.filter(item => 
        item.studentName.toLowerCase().includes(qs) || 
        item.comment.toLowerCase().includes(qs)
      );
    }

    if (this.sortBy === 'date') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      result.sort((a, b) => b.rating - a.rating);
    }

    this.filteredList = result;
  }

  resetFilters() {
    this.searchQuery = '';
    this.selectedCourse = '';
    this.sortBy = 'date';
    this.applySearch();
  }

  deleteFeedback(id: string) {
    if (confirm('Delete this feedback?')) {
      this.api.deleteFeedback(id).subscribe(() => {
        this.loadData();
      });
    }
  }

  getCourses(): string[] {
    return Array.from(new Set(this.feedbacks.map(f => f.course)));
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    if (this.isDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }
}
