import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faPaperPlane, faTimes } from '@fortawesome/free-solid-svg-icons';
import { API_URL, productImage } from '../../shared/backend';
import { ChatService } from '../../shared/chat/chat.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FontAwesomeModule],
  templateUrl: './products.html',
  styleUrls: ['./products.scss']
})
export class Products implements OnInit {
  faTimes = faTimes;
  faPaperPlane = faPaperPlane;
  productImage = productImage;

  products: any[] = [];
  selectedProduct: any = null;

  constructor(private http: HttpClient, private chat: ChatService, private router: Router) {}

  ngOnInit(): void {
    this.loadApprovedProducts();
  }

  loadApprovedProducts(): void {
    this.http.get<any[]>(`${API_URL}/products/approved`).subscribe({
      next: (res) => (this.products = res),
      error: (err) => console.error('Failed to fetch approved products', err)
    });
  }

  openModal(product: any): void {
    this.selectedProduct = product;
  }

  closeModal(): void {
    this.selectedProduct = null;
  }

  startChat(product: any): void {
    this.chat.openChat(product.farmerId._id).subscribe({
      next: (chat) => this.router.navigate(['/buyer/messages'], { queryParams: { chat: chat._id } }),
      error: (err) => {
        console.error('Failed to open chat', err);
        alert('Could not open the chat. Please try again.');
      }
    });
  }
}
