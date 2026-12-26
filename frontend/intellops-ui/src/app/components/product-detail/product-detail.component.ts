import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService, Product, Review } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="product-detail animate-fadeIn" *ngIf="product() as p">
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <a routerLink="/">Home</a> <i class="fas fa-chevron-right"></i>
        <a routerLink="/products">Products</a> <i class="fas fa-chevron-right"></i>
        <a [routerLink]="['/category', p.category]">{{ p.category }}</a> <i class="fas fa-chevron-right"></i>
        <span class="current">{{ p.title }}</span>
      </nav>

      <div class="detail-grid">
        <!-- Images -->
        <div class="images-section">
          <div class="main-image">
            <img [src]="selectedImage() || p.thumbnail" [alt]="p.title">
            <span class="discount-badge" *ngIf="p.discountPercentage > 0">-{{ p.discountPercentage | number:'1.0-0' }}%</span>
            <button class="view-3d-button" type="button" *ngIf="isTryOnEligible(p)" (click)="openTryOn()">
              <i class="fas fa-cube"></i>
              <span>3D preview</span>
            </button>
          </div>
          <div class="thumbnail-row">
            <button *ngFor="let img of getAllImages(p)" class="thumb" [class.active]="selectedImage() === img"
                    (click)="selectedImage.set(img)">
              <img [src]="img" [alt]="p.title">
            </button>
          </div>
        </div>

        <!-- Info -->
        <div class="info-section">
          <div class="info-header">
            <span class="category-chip">{{ p.category }}</span>
            <div class="rating-badge">
              <i class="fas fa-star"></i> {{ p.rating | number:'1.1-1' }}
            </div>
          </div>
          <h1>{{ p.title }}</h1>
          <p class="brand" *ngIf="p.brand">by <strong>{{ p.brand }}</strong></p>

          <p class="description">{{ p.description }}</p>

          <div class="price-section">
            <span class="current-price">\${{ getDiscountedPrice(p) | number:'1.2-2' }}</span>
            <span class="original-price" *ngIf="p.discountPercentage > 0">\${{ p.price | number:'1.2-2' }}</span>
            <span class="savings" *ngIf="p.discountPercentage > 0">
              You save \${{ (p.price - getDiscountedPrice(p)) | number:'1.2-2' }} ({{ p.discountPercentage | number:'1.0-0' }}%)
            </span>
          </div>

          <!-- Stock & Availability -->
          <div class="availability" [ngClass]="p.stock < 10 ? 'low' : 'ok'">
            <i class="fas" [ngClass]="p.stock < 10 ? 'fa-exclamation-circle' : 'fa-check-circle'"></i>
            {{ p.availabilityStatus }} — {{ p.stock }} units available
          </div>

          <!-- Quantity & Add to Cart -->
          <div class="purchase-section">
            <div class="quantity-control">
              <button class="qty-btn" (click)="decrementQty()" [disabled]="quantity() <= 1"><i class="fas fa-minus"></i></button>
              <span class="qty-value">{{ quantity() }}</span>
              <button class="qty-btn" (click)="incrementQty()" [disabled]="quantity() >= p.stock"><i class="fas fa-plus"></i></button>
            </div>
            <button class="btn btn-primary btn-lg add-to-cart" (click)="addToCart(p)" [disabled]="p.stock === 0">
              <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
            <button class="wishlist-btn" [class.active]="wishlistService.isWishlisted(p.id)" (click)="toggleWishlist(p)">
              <i class="fas fa-heart"></i>
            </button>
          </div>

          <!-- Quick Info -->
          <div class="quick-info">
            <div class="info-item">
              <i class="fas fa-truck"></i>
              <span>{{ p.shippingInformation }}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-shield-halved"></i>
              <span>{{ p.warrantyInformation }}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-rotate-left"></i>
              <span>{{ p.returnPolicy }}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-box"></i>
              <span>Min. order: {{ p.minimumOrderQuantity }} units</span>
            </div>
          </div>

          <!-- Tags -->
          <div class="tags" *ngIf="p.tags?.length">
            <span class="tag" *ngFor="let tag of p.tags">{{ tag }}</span>
          </div>
        </div>
      </div>

      <!-- Specs -->
      <div class="specs-section">
        <h2><i class="fas fa-list-check"></i> Product Specifications</h2>
        <div class="specs-grid">
          <div class="spec-card">
            <div class="spec-icon"><i class="fas fa-ruler-combined"></i></div>
            <div><strong>Dimensions</strong><br><span>{{ p.dimensions.width }} × {{ p.dimensions.height }} × {{ p.dimensions.depth }} cm</span></div>
          </div>
          <div class="spec-card">
            <div class="spec-icon"><i class="fas fa-weight-hanging"></i></div>
            <div><strong>Weight</strong><br><span>{{ p.weight }} g</span></div>
          </div>
          <div class="spec-card">
            <div class="spec-icon"><i class="fas fa-barcode"></i></div>
            <div><strong>SKU</strong><br><span class="mono">{{ p.sku }}</span></div>
          </div>
          <div class="spec-card">
            <div class="spec-icon"><i class="fas fa-hashtag"></i></div>
            <div><strong>Barcode</strong><br><span class="mono">{{ p.meta.barcode }}</span></div>
          </div>
        </div>
      </div>

      <!-- Reviews -->
      <div class="reviews-section" *ngIf="p.reviews?.length">
        <h2><i class="fas fa-comments"></i> Customer Reviews ({{ p.reviews.length }})</h2>
        <div class="review-stats">
          <div class="avg-rating">
            <span class="big-number">{{ p.rating | number:'1.1-1' }}</span>
            <div class="stars">
              <i *ngFor="let s of getStars(p.rating)" class="fas"
                 [ngClass]="{'fa-star': s === 'full', 'fa-star-half-alt': s === 'half', 'fa-star empty-star': s === 'empty'}"></i>
            </div>
            <span class="review-count">{{ p.reviews.length }} reviews</span>
          </div>
        </div>
        <div class="reviews-list">
          <div class="review-card" *ngFor="let review of getAllReviews(p)">
            <div class="review-header">
              <div class="reviewer-avatar">{{ review.reviewerName.charAt(0) }}</div>
              <div class="reviewer-info">
                <strong>{{ review.reviewerName }}</strong>
                <span class="review-date">{{ review.date | date:'MMM d, yyyy' }}</span>
                <span class="new-badge" *ngIf="review.isNew">New</span>
              </div>
              <div class="review-stars">
                <i *ngFor="let s of getStars(review.rating)" class="fas"
                   [ngClass]="{'fa-star': s === 'full', 'fa-star-half-alt': s === 'half', 'fa-star empty-star': s === 'empty'}"></i>
              </div>
            </div>
            <p class="review-comment">{{ review.comment }}</p>
          </div>
        </div>

        <!-- Write a Review -->
        <div class="write-review">
          <h3><i class="fas fa-pen"></i> Write a Review</h3>
          <div class="review-form" *ngIf="!reviewSubmitted()">
            <div class="form-group">
              <label>Your Rating</label>
              <div class="star-selector">
                <button *ngFor="let star of [1,2,3,4,5]" type="button" class="star-btn"
                        [class.active]="reviewRating() >= star"
                        (click)="reviewRating.set(star)">
                  <i class="fas fa-star"></i>
                </button>
                <span class="rating-label" *ngIf="reviewRating() > 0">{{ getRatingLabel(reviewRating()) }}</span>
              </div>
            </div>
            <div class="form-group">
              <label>Your Review</label>
              <textarea class="form-control" [(ngModel)]="reviewComment" name="comment"
                        placeholder="Share your experience with this product..." rows="4"></textarea>
            </div>
            <div class="review-actions">
              <button class="btn btn-primary" (click)="submitReview(p)"
                      [disabled]="reviewRating() === 0 || !reviewComment.trim() || reviewSubmitting()">
                <span *ngIf="!reviewSubmitting()"><i class="fas fa-paper-plane"></i> Submit Review</span>
                <span *ngIf="reviewSubmitting()" class="loading-state">
                  <div class="spinner" style="width:16px;height:16px;border-width:2px;"></div> Submitting...
                </span>
              </button>
            </div>
            <div class="review-error" *ngIf="reviewError()">
              <i class="fas fa-exclamation-circle"></i> {{ reviewError() }}
            </div>
          </div>
          <div class="review-success" *ngIf="reviewSubmitted()">
            <i class="fas fa-check-circle"></i>
            <h4>Thank you for your review!</h4>
            <p>Your review has been submitted successfully.</p>
            <button class="btn btn-secondary" (click)="resetReviewForm()">
              <i class="fas fa-plus"></i> Write Another Review
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="tryon-backdrop" *ngIf="tryOnOpen()" role="dialog" aria-modal="true" aria-label="Virtual try-on">
      <div class="tryon-modal">
        <div class="tryon-header">
          <div>
            <span class="tryon-kicker"><i class="fas fa-wand-magic-sparkles"></i> Virtual fitting room</span>
            <h2>Try on {{ product()?.title }}</h2>
          </div>
          <button type="button" class="tryon-close" (click)="closeTryOn()" aria-label="Close virtual try-on">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="tryon-grid">
          <div class="tryon-stage" [style.--tryon-zoom]="tryOnZoom()" [style.--tryon-rotation]="tryOnRotation() + 'deg'">
            <div class="tryon-grid-floor"></div>
            <div class="tryon-model" [class.with-photo]="!!tryOnPhoto()">
              <img *ngIf="tryOnPhoto()" class="person-photo" [src]="tryOnPhoto()" alt="Your uploaded preview">
              <div *ngIf="!tryOnPhoto()" class="default-avatar">
                <div class="avatar-head"></div>
                <div class="avatar-neck"></div>
                <div class="avatar-body"></div>
                <div class="avatar-arm left"></div>
                <div class="avatar-arm right"></div>
                <div class="avatar-leg left"></div>
                <div class="avatar-leg right"></div>
              </div>
              <div class="tryon-garment" [class.shirt-preview]="isGarmentPreview()">
                <img [src]="selectedImage() || product()?.thumbnail" [alt]="product()?.title">
              </div>
            </div>
            <div class="stage-controls">
              <button type="button" title="Rotate left" (click)="rotateTryOn(-15)"><i class="fas fa-rotate-left"></i></button>
              <button type="button" title="Reset view" (click)="resetTryOnView()"><i class="fas fa-crosshairs"></i></button>
              <button type="button" title="Rotate right" (click)="rotateTryOn(15)"><i class="fas fa-rotate-right"></i></button>
            </div>
          </div>

          <div class="tryon-controls">
            <div class="control-section">
              <label>Upload your photo</label>
              <p>Add a full or upper-body photo for a personal preview.</p>
              <input #photoInput type="file" accept="image/*" (change)="onTryOnPhotoSelected($event)" hidden>
              <button type="button" class="upload-photo" (click)="photoInput.click()">
                <i class="fas fa-camera"></i>
                {{ tryOnPhoto() ? 'Change photo' : 'Upload photo' }}
              </button>
            </div>

            <div class="control-section">
              <label>Choose size</label>
              <div class="size-options">
                <button type="button" *ngFor="let size of tryOnSizes"
                        [class.active]="tryOnSize() === size"
                        (click)="tryOnSize.set(size)">
                  {{ size }}
                </button>
              </div>
            </div>

            <div class="control-section">
              <label>Product fit <strong>{{ tryOnZoom() === 1 ? '100%' : (tryOnZoom() * 100 | number:'1.0-0') + '%' }}</strong></label>
              <input class="zoom-range" type="range" min="0.85" max="1.25" step="0.05"
                     [value]="tryOnZoom()" (input)="setTryOnZoom($event)">
            </div>

            <div class="tryon-note">
              <i class="fas fa-circle-info"></i>
              <span>This is an interactive visual fit preview. Real fabric drape and exact body measurements may vary.</span>
            </div>

            <button type="button" class="btn btn-primary tryon-add" (click)="addTryOnToCart()">
              <i class="fas fa-cart-plus"></i> Add size {{ tryOnSize() }} to cart
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div class="loading-state" *ngIf="!product() && loading()">
      <div class="spinner"></div>
      <p>Loading product...</p>
    </div>
  `,
  styles: [`
    .product-detail { max-width: 1200px; margin: 0 auto; }
    .breadcrumb {
      display: flex; align-items: center; gap: 0.5rem; margin-bottom: 2rem;
      font-size: 0.8125rem; color: var(--gray-500); flex-wrap: wrap;
      a { color: var(--gray-500); text-decoration: none; &:hover { color: var(--primary); text-decoration: underline; } }
      i { font-size: 0.5rem; color: var(--gray-400); }
      .current { color: var(--gray-900); font-weight: 500; }
    }

    .detail-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; margin-bottom: 3rem;
    }
    @media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; gap: 2rem; } }

    /* Images */
    .images-section { position: sticky; top: 80px; align-self: start; }
    .main-image {
      position: relative; background: var(--gray-50); border-radius: 20px;
      overflow: hidden; aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
      border: 1px solid var(--gray-100);
      img { width: 80%; height: 80%; object-fit: contain; }
    }
    .discount-badge {
      position: absolute; top: 16px; left: 16px;
      background: var(--danger); color: white; padding: 0.375rem 1rem;
      border-radius: 9999px; font-size: 0.875rem; font-weight: 700;
    }
    .thumbnail-row {
      display: flex; gap: 0.75rem; margin-top: 1rem; overflow-x: auto; padding-bottom: 0.5rem;
    }
    .thumb {
      width: 72px; height: 72px; flex-shrink: 0; border-radius: 12px; overflow: hidden;
      border: 2px solid var(--gray-200); background: white; cursor: pointer;
      transition: all 0.2s; padding: 0.25rem;
      &:hover { border-color: var(--primary); }
      &.active { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(37,99,235,0.15); }
      img { width: 100%; height: 100%; object-fit: contain; }
    }

    /* Info */
    .info-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; }
    .category-chip {
      background: var(--primary-50); color: var(--primary); padding: 0.375rem 1rem;
      border-radius: 9999px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;
    }
    .rating-badge {
      display: flex; align-items: center; gap: 0.375rem;
      background: #fef3c7; color: #92400e; padding: 0.375rem 0.875rem;
      border-radius: 9999px; font-size: 0.8125rem; font-weight: 600;
      i { color: #f59e0b; }
    }
    .info-section h1 { font-size: 1.75rem; font-weight: 700; color: var(--gray-900); margin-bottom: 0.25rem; line-height: 1.2; }
    .brand { font-size: 0.9375rem; color: var(--gray-500); margin-bottom: 1rem; }
    .description { font-size: 0.9375rem; color: var(--gray-600); line-height: 1.7; margin-bottom: 1.5rem; }

    .price-section {
      display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap;
    }
    .current-price { font-size: 2rem; font-weight: 800; color: var(--gray-900); }
    .original-price { font-size: 1.125rem; color: var(--gray-400); text-decoration: line-through; }
    .savings { font-size: 0.875rem; color: var(--success); font-weight: 600; }

    .availability {
      display: inline-flex; align-items: center; gap: 0.5rem;
      padding: 0.5rem 1rem; border-radius: 10px; font-size: 0.875rem; font-weight: 600; margin-bottom: 1.5rem;
      &.ok { background: #d1fae5; color: #065f46; }
      &.low { background: #fef3c7; color: #92400e; }
    }

    .purchase-section { display: flex; gap: 1rem; align-items: center; margin-bottom: 1.5rem; }
    .quantity-control {
      display: flex; align-items: center; border: 1px solid var(--gray-200); border-radius: 12px; overflow: hidden;
    }
    .qty-btn {
      width: 44px; height: 44px; border: none; background: var(--gray-50); cursor: pointer;
      display: flex; align-items: center; justify-content: center; font-size: 0.875rem;
      color: var(--gray-700); transition: background 0.2s;
      &:hover:not(:disabled) { background: var(--gray-200); }
      &:disabled { opacity: 0.3; cursor: not-allowed; }
    }
    .qty-value { width: 48px; text-align: center; font-size: 1rem; font-weight: 600; border-left: 1px solid var(--gray-200); border-right: 1px solid var(--gray-200); height: 44px; display: flex; align-items: center; justify-content: center; }
    .add-to-cart { flex: 1; padding: 0.875rem 2rem; font-size: 1rem; }
    .wishlist-btn {
      width: 48px; height: 48px; border-radius: 12px; border: 2px solid var(--gray-200);
      background: white; cursor: pointer; display: flex; align-items: center; justify-content: center;
      font-size: 1.125rem; color: var(--gray-400); transition: all 0.25s; flex-shrink: 0;
      &:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
      &.active { border-color: #ef4444; color: #ef4444; background: #fef2f2;
        i { animation: heartBeat 0.4s ease; }
      }
    }
    @keyframes heartBeat {
      0% { transform: scale(1); }
      30% { transform: scale(1.3); }
      60% { transform: scale(0.95); }
      100% { transform: scale(1); }
    }

    .quick-info {
      display: flex; flex-direction: column; gap: 0.75rem; padding: 1.25rem;
      background: var(--gray-50); border-radius: 14px; margin-bottom: 1.5rem;
    }
    .info-item {
      display: flex; align-items: center; gap: 0.75rem; font-size: 0.875rem; color: var(--gray-600);
      i { width: 20px; text-align: center; color: var(--primary); }
    }

    .tags { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .tag {
      padding: 0.375rem 0.875rem; background: var(--gray-100); border-radius: 9999px;
      font-size: 0.75rem; font-weight: 500; color: var(--gray-600);
    }

    /* Specs */
    .specs-section { margin-bottom: 3rem;
      h2 { font-size: 1.25rem; font-weight: 700; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.5rem;
        i { color: var(--primary); } }
    }
    .specs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; }
    .spec-card {
      display: flex; align-items: center; gap: 1rem; padding: 1.25rem;
      background: white; border-radius: 14px; box-shadow: var(--shadow); border: 1px solid var(--gray-100);
      .spec-icon { width: 44px; height: 44px; border-radius: 12px; background: var(--primary-50); color: var(--primary);
        display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; }
      strong { font-size: 0.8125rem; color: var(--gray-700); }
      span { font-size: 0.875rem; color: var(--gray-600); }
      .mono { font-family: monospace; font-size: 0.8125rem; }
    }

    /* Reviews */
    .reviews-section { margin-bottom: 2rem;
      h2 { font-size: 1.25rem; font-weight: 700; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.5rem;
        i { color: var(--primary); } }
    }
    .review-stats { margin-bottom: 1.5rem; }
    .avg-rating {
      display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
      padding: 2rem; background: white; border-radius: 16px; box-shadow: var(--shadow); border: 1px solid var(--gray-100);
      .big-number { font-size: 3rem; font-weight: 800; color: var(--gray-900); }
      .stars i { font-size: 1.125rem; color: #f59e0b; }
      .stars .empty-star { color: var(--gray-300); }
      .review-count { font-size: 0.875rem; color: var(--gray-500); }
    }
    .reviews-list { display: flex; flex-direction: column; gap: 1rem; }
    .review-card {
      padding: 1.25rem; background: white; border-radius: 14px; box-shadow: var(--shadow); border: 1px solid var(--gray-100);
    }
    .review-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; }
    .reviewer-avatar {
      width: 40px; height: 40px; border-radius: 50%; background: var(--primary); color: white;
      display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.875rem; flex-shrink: 0;
    }
    .reviewer-info { flex: 1;
      strong { display: block; font-size: 0.875rem; color: var(--gray-900); }
    }
    .review-date { font-size: 0.75rem; color: var(--gray-400); }
    .review-stars i { font-size: 0.75rem; color: #f59e0b; }
    .review-stars .empty-star { color: var(--gray-300); }
    .review-comment { font-size: 0.875rem; color: var(--gray-600); line-height: 1.6; }
    .new-badge {
      display: inline-block; padding: 0.125rem 0.5rem; background: var(--primary-50); color: var(--primary);
      border-radius: 6px; font-size: 0.6875rem; font-weight: 600; margin-left: 0.5rem;
    }

    /* Write Review */
    .write-review {
      margin-top: 2rem; padding: 1.5rem; background: white; border-radius: 16px;
      box-shadow: var(--shadow); border: 1px solid var(--gray-100);
      h3 { font-size: 1.125rem; font-weight: 700; margin-bottom: 1.25rem; display: flex; align-items: center; gap: 0.5rem;
        i { color: var(--primary); } }
    }
    .review-form .form-group { margin-bottom: 1rem;
      label { display: block; font-size: 0.8125rem; font-weight: 600; color: var(--gray-700); margin-bottom: 0.375rem; }
    }
    .star-selector { display: flex; align-items: center; gap: 0.375rem; }
    .star-btn {
      background: none; border: none; cursor: pointer; padding: 0.25rem; font-size: 1.25rem;
      color: var(--gray-300); transition: all 0.15s;
      &:hover { transform: scale(1.2); }
      &.active { color: #f59e0b; }
    }
    .rating-label {
      margin-left: 0.75rem; font-size: 0.875rem; font-weight: 600; color: var(--gray-700);
    }
    .review-form textarea.form-control {
      resize: vertical; min-height: 100px; font-size: 0.9375rem; line-height: 1.6;
    }
    .review-actions { display: flex; gap: 0.75rem; }
    .review-error {
      display: flex; align-items: center; gap: 0.5rem; margin-top: 1rem;
      padding: 0.75rem 1rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px;
      color: #dc2626; font-size: 0.8125rem;
    }
    .review-success {
      text-align: center; padding: 2rem;
      i { font-size: 3rem; color: var(--success); margin-bottom: 1rem; }
      h4 { font-size: 1.125rem; color: var(--gray-900); margin-bottom: 0.25rem; }
      p { color: var(--gray-500); font-size: 0.875rem; margin-bottom: 1.25rem; }
    }

    .view-3d-button {
      position: absolute; right: 16px; bottom: 16px;
      display: inline-flex; align-items: center; gap: 0.5rem;
      border: 1px solid rgba(255,255,255,0.35); border-radius: 9999px;
      background: rgba(15,23,42,0.88); color: white;
      backdrop-filter: blur(8px); padding: 0.625rem 1rem;
      font-weight: 700; cursor: pointer; box-shadow: 0 10px 30px rgba(15,23,42,0.25);
      i { color: #60a5fa; }
      &:hover { transform: translateY(-2px); background: #0f172a; }
    }

    .tryon-backdrop {
      position: fixed; inset: 0; z-index: 1000;
      display: flex; align-items: center; justify-content: center;
      background: rgba(15,23,42,0.72); backdrop-filter: blur(10px);
      padding: 1.5rem;
    }
    .tryon-modal {
      width: min(980px, 100%); max-height: calc(100vh - 3rem); overflow-y: auto;
      background: var(--card-bg); border-radius: 24px;
      border: 1px solid var(--gray-200); box-shadow: 0 30px 80px rgba(15,23,42,0.35);
    }
    .tryon-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--gray-200);
      h2 { font-size: 1.25rem; margin-top: 0.2rem; }
    }
    .tryon-kicker {
      color: var(--primary); font-size: 0.75rem; font-weight: 800;
      text-transform: uppercase; letter-spacing: 0.08em;
    }
    .tryon-close {
      width: 40px; height: 40px; border-radius: 50%; border: none;
      background: var(--gray-100); color: var(--gray-700); cursor: pointer;
    }
    .tryon-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(260px, 0.75fr); }
    .tryon-stage {
      position: relative; min-height: 520px; overflow: hidden;
      display: flex; align-items: center; justify-content: center;
      background: radial-gradient(circle at 50% 38%, #ffffff 0, #eef4ff 52%, #dbeafe 100%);
      perspective: 900px;
    }
    [data-theme="dark"] .tryon-stage {
      background: radial-gradient(circle at 50% 38%, #334155 0, #1e293b 52%, #0f172a 100%);
    }
    .tryon-grid-floor {
      position: absolute; left: 8%; right: 8%; bottom: 38px; height: 160px;
      background: repeating-linear-gradient(90deg, rgba(37,99,235,0.08) 0 1px, transparent 1px 32px),
                  repeating-linear-gradient(0deg, rgba(37,99,235,0.08) 0 1px, transparent 1px 32px);
      transform: rotateX(68deg); transform-origin: bottom;
      mask-image: linear-gradient(to bottom, transparent, black);
    }
    .tryon-model {
      position: relative; width: 260px; height: 430px;
      transform: rotateY(var(--tryon-rotation)) scale(var(--tryon-zoom));
      transform-style: preserve-3d; transition: transform 0.35s cubic-bezier(.2,.8,.2,1);
      filter: drop-shadow(0 24px 18px rgba(15,23,42,0.22));
    }
    .default-avatar { position: absolute; inset: 0; }
    .avatar-head {
      position: absolute; width: 82px; height: 96px; left: 89px; top: 8px;
      border-radius: 48% 48% 44% 44%; background: linear-gradient(135deg, #d9a07a, #f2c4a3);
      box-shadow: inset -12px 0 20px rgba(99,55,43,0.08);
    }
    .avatar-neck {
      position: absolute; width: 44px; height: 44px; left: 108px; top: 92px;
      background: #dda181; border-radius: 10px;
    }
    .avatar-body {
      position: absolute; width: 150px; height: 190px; left: 55px; top: 124px;
      border-radius: 60px 60px 28px 28px; background: linear-gradient(90deg, #243b53, #dce8f3 50%, #243b53);
    }
    .avatar-arm {
      position: absolute; width: 42px; height: 168px; top: 138px;
      border-radius: 30px; background: #dda181;
    }
    .avatar-arm.left { left: 26px; transform: rotate(7deg); }
    .avatar-arm.right { right: 26px; transform: rotate(-7deg); }
    .avatar-leg {
      position: absolute; width: 64px; height: 145px; top: 300px;
      border-radius: 24px 24px 18px 18px; background: #1e293b;
    }
    .avatar-leg.left { left: 65px; }
    .avatar-leg.right { right: 65px; }
    .person-photo {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; object-position: center top; border-radius: 120px 120px 18px 18px;
    }
    .tryon-garment {
      position: absolute; left: 50%; top: 112px; width: 190px; height: 190px;
      transform: translateX(-50%) translateZ(18px);
      display: flex; align-items: center; justify-content: center;
    }
    .tryon-garment img {
      width: 100%; height: 100%; object-fit: contain;
      filter: drop-shadow(0 10px 10px rgba(15,23,42,0.22));
      mix-blend-mode: multiply;
    }
    .tryon-model.with-photo .tryon-garment { top: 95px; width: 210px; height: 210px; }
    .stage-controls {
      position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%);
      display: flex; gap: 0.5rem; padding: 0.375rem;
      background: rgba(15,23,42,0.82); border-radius: 9999px;
      button {
        width: 38px; height: 38px; border: none; border-radius: 50%;
        background: transparent; color: white; cursor: pointer;
        &:hover { background: rgba(255,255,255,0.15); }
      }
    }
    .tryon-controls {
      padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem;
    }
    .control-section {
      label { display: flex; justify-content: space-between; font-size: 0.8125rem; font-weight: 800; color: var(--gray-800); }
      p { color: var(--gray-500); font-size: 0.75rem; margin: 0.25rem 0 0.75rem; }
    }
    .upload-photo {
      width: 100%; padding: 0.75rem 1rem; border-radius: 12px;
      border: 1px dashed var(--primary); background: var(--primary-50);
      color: var(--primary); font-weight: 700; cursor: pointer;
    }
    .size-options { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem; margin-top: 0.625rem;
      button {
        height: 42px; border: 1px solid var(--gray-200); border-radius: 10px;
        background: var(--card-bg); color: var(--gray-700); font-weight: 700; cursor: pointer;
        &.active { border-color: var(--primary); background: var(--primary); color: white; }
      }
    }
    .zoom-range { width: 100%; accent-color: var(--primary); margin-top: 0.75rem; }
    .tryon-note {
      display: flex; gap: 0.625rem; padding: 0.875rem;
      border-radius: 12px; background: var(--gray-50); color: var(--gray-600);
      font-size: 0.75rem; line-height: 1.5;
      i { color: var(--primary); margin-top: 0.2rem; }
    }
    .tryon-add { width: 100%; justify-content: center; margin-top: auto; }

    @media (max-width: 760px) {
      .tryon-backdrop { padding: 0; align-items: flex-end; }
      .tryon-modal { max-height: 94vh; border-radius: 24px 24px 0 0; }
      .tryon-grid { grid-template-columns: 1fr; }
      .tryon-stage { min-height: 420px; }
      .tryon-model { width: 220px; height: 390px; }
    }

    .loading-state { display: flex; align-items: center; gap: 0.5rem; }
  `]
})
export class ProductDetailComponent implements OnInit {
  product = signal<Product | null>(null);
  selectedImage = signal<string>('');
  quantity = signal(1);
  loading = signal(false);
  reviewRating = signal(0);
  reviewComment = '';
  reviewSubmitting = signal(false);
  reviewSubmitted = signal(false);
  reviewError = signal('');
  localReviews = signal<Review[]>([]);
  tryOnOpen = signal(false);
  tryOnPhoto = signal('');
  tryOnRotation = signal(0);
  tryOnZoom = signal(1);
  tryOnSize = signal('M');
  tryOnSizes = ['XS', 'S', 'M', 'L', 'XL'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    public wishlistService: WishlistService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) this.loadProduct(id);
    });
  }

  loadProduct(id: number) {
    this.loading.set(true);
    this.productService.getProduct(id).subscribe({
      next: p => { this.product.set(p); this.selectedImage.set(''); this.loading.set(false); },
      error: () => { this.loading.set(false); this.router.navigate(['/products']); }
    });
  }

  getAllImages(p: Product): string[] {
    return [p.thumbnail, ...p.images];
  }

  getDiscountedPrice(product: Product): number { return ProductService.discountedPrice(product); }
  getStars(rating: number) { return ProductService.starsArray(rating); }

  incrementQty() { this.quantity.update(q => q + 1); }
  decrementQty() { this.quantity.update(q => Math.max(1, q - 1)); }

  toggleWishlist(product: Product) {
    this.wishlistService.toggle(product);
  }

  getAllReviews(p: Product): (Review & { isNew?: boolean })[] {
    const local = this.localReviews().map(r => ({ ...r, isNew: true }));
    return [...local, ...p.reviews];
  }

  getRatingLabel(rating: number): string {
    const labels = ['', 'Terrible', 'Poor', 'Average', 'Good', 'Excellent'];
    return labels[rating] || '';
  }

  submitReview(product: Product) {
    if (this.reviewRating() === 0 || !this.reviewComment.trim()) return;
    this.reviewSubmitting.set(true);
    this.reviewError.set('');

    const reviewerName = this.authService.user()
      ? `${this.authService.user()!.firstName} ${this.authService.user()!.lastName}`
      : 'Anonymous User';

    this.productService.addReview(product.id, {
      rating: this.reviewRating(),
      comment: this.reviewComment.trim(),
      reviewerName
    }).subscribe({
      next: (res) => {
        // DummyJSON simulates the review — add it locally
        const newReview: Review = {
          rating: this.reviewRating(),
          comment: this.reviewComment.trim(),
          date: new Date().toISOString(),
          reviewerName,
          reviewerEmail: this.authService.user()?.email || 'user@example.com'
        };
        this.localReviews.update(reviews => [newReview, ...reviews]);
        this.reviewSubmitting.set(false);
        this.reviewSubmitted.set(true);
        this.reviewRating.set(0);
        this.reviewComment = '';
      },
      error: (err) => {
        this.reviewSubmitting.set(false);
        this.reviewError.set(err.error?.message || 'Failed to submit review. Please try again.');
      }
    });
  }

  resetReviewForm() {
    this.reviewSubmitted.set(false);
    this.reviewRating.set(0);
    this.reviewComment = '';
    this.reviewError.set('');
  }

  openTryOn() {
    const product = this.product();
    this.router.navigate(['/try-room'], {
      queryParams: {
        productId: product?.id,
        image: this.selectedImage() || product?.thumbnail
      }
    });
  }

  isTryOnEligible(product: Product): boolean {
    const text = `${product.category} ${product.title} ${product.tags?.join(' ') || ''}`.toLowerCase();
    return (
      /^(mens-shirts|womens-dresses|tops|womens-tops|shirts|dress)/.test(product.category.toLowerCase()) ||
      /(shirt|blouse|top|dress|kurta|hoodie|jacket|sweater|t-shirt|tshirt)/.test(text)
    );
  }

  closeTryOn() {
    this.tryOnOpen.set(false);
  }

  isGarmentPreview(): boolean {
    const product = this.product();
    if (!product) return false;
    const text = `${product.category} ${product.title} ${product.tags?.join(' ') || ''}`.toLowerCase();
    return /(shirt|top|dress|jacket|hoodie|sweater|pant|jean|trouser|skirt|fashion|clothing|wear)/.test(text);
  }

  onTryOnPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => this.tryOnPhoto.set(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  rotateTryOn(delta: number) {
    this.tryOnRotation.update(rotation => Math.max(-60, Math.min(60, rotation + delta)));
  }

  resetTryOnView() {
    this.tryOnRotation.set(0);
    this.tryOnZoom.set(1);
  }

  setTryOnZoom(event: Event) {
    const input = event.target as HTMLInputElement;
    this.tryOnZoom.set(Number(input.value));
  }

  addTryOnToCart() {
    const product = this.product();
    if (!product) return;
    this.cartService.addItem(product, this.quantity());
    this.closeTryOn();
  }

  addToCart(product: Product) {
    this.cartService.addItem(product, this.quantity());
    this.quantity.set(1);
  }
}
