import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faBox, faUser, faCheck, faTrash, faEye, faSearch,
  faFilter, faFlag, faTags, faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';
import { Product, ProductDataService } from './product-data';
import { ProductViewModalComponent } from './product-view-modal.component';
import { productImage } from '../../shared/backend';
@Component({
  selector: 'app-products',
  standalone: true,
  templateUrl: './products.html',
  styleUrls: ['./products.scss'],
  imports: [
    CommonModule,
    FormsModule,
    FontAwesomeModule,
    ProductViewModalComponent
  ]
})
export class Products implements OnInit {
  products: Product[] = [];
  filtered: Product[] = [];
  selectedCategory = 'All';
  selectedStatus = 'All';
  searchQuery = '';
  categories: string[] = [];

  viewingProduct: Product | null = null;

  // Icons
  faBox = faBox;
  faCheck = faCheck;
  faTrash = faTrash;
  faEye = faEye;
  faSearch = faSearch;
  faFilter = faFilter;
  faFlag = faFlag;
  faTags = faTags;
  faCalendarAlt = faCalendarAlt;
  faUser = faUser;

  productImage = productImage;

  constructor(private data: ProductDataService) {}

  ngOnInit(): void {
    this.data.getAllProducts().subscribe({
      next: products => {
        this.products = products;
        this.filterProducts();
      },
      error: err => console.error('Failed to fetch products', err)
    });
    this.data.getCategories().subscribe({
      next: categories => (this.categories = categories),
      error: err => console.error('Failed to fetch categories', err)
    });
  }

  filterProducts(): void {
    const query = this.searchQuery.toLowerCase();
    this.filtered = this.products.filter(p => {
      const catMatch = this.selectedCategory === 'All' || p.category === this.selectedCategory;
      const statusMatch = this.selectedStatus === 'All' || p.status === this.selectedStatus;
      const queryMatch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        !!p.farmerId?.username.toLowerCase().includes(query);
      return catMatch && statusMatch && queryMatch;
    });
  }

  approve(product: Product): void {
    this.setStatus(product, 'approved');
  }

  flag(product: Product): void {
    this.setStatus(product, 'flagged');
  }

  delete(product: Product): void {
    if (!confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    this.data.deleteProduct(product._id).subscribe({
      next: () => {
        this.products = this.products.filter(p => p !== product);
        this.filterProducts();
      },
      error: err => this.fail(err, 'Could not delete the product.')
    });
  }

  view(product: Product): void {
    this.viewingProduct = product;
  }

  closeModal(): void {
    this.viewingProduct = null;
  }

  private setStatus(product: Product, status: 'approved' | 'flagged'): void {
    this.data.setStatus(product._id, status).subscribe({
      next: () => {
        product.status = status;
        this.filterProducts();
      },
      error: err => this.fail(err, 'Could not update the product.')
    });
  }

  private fail(err: unknown, message: string): void {
    console.error(message, err);
    alert(message);
  }
}
