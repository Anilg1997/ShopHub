import { Component, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { CartComponent } from '../cart/cart.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule, CartComponent],
  template: `
    <div class="shop-layout">
      <!-- Header -->
      <header class="shop-header">
        <div class="header-inner">
          <!-- Hamburger (mobile) -->
          <button class="hamburger" (click)="showMobileMenu.set(true)" aria-label="Open menu">
            <i class="fas fa-bars"></i>
          </button>

          <!-- Logo -->
          <a routerLink="/" class="logo">
            <div class="logo-icon"><i class="fas fa-bolt"></i></div>
            <span class="logo-text">Shop<span class="accent">Hub</span></span>
          </a>

          <!-- Search Bar -->
          <div class="header-search">
            <i class="fas fa-search"></i>
            <input type="text" [(ngModel)]="searchQuery" (keyup.enter)="search()"
                   placeholder="Search products, brands, categories...">
            <button class="search-btn" (click)="search()"><i class="fas fa-arrow-right"></i></button>
          </div>

          <!-- Nav Links -->
          <nav class="header-nav">
            <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
              <i class="fas fa-home"></i> Home
            </a>
            <a routerLink="/products" routerLinkActive="active">
              <i class="fas fa-shopping-bag"></i> Products
            </a>
            <a routerLink="/categories" routerLinkActive="active">
              <i class="fas fa-th-large"></i> Categories
            </a>
            <a routerLink="/try-room" routerLinkActive="active" class="try-room-nav">
              <i class="fas fa-person-rays"></i> Try Room
              <span class="try-room-badge">3D</span>
            </a>
            <a routerLink="/agent" routerLinkActive="active" class="agent-nav">
              <i class="fas fa-robot"></i> AI Agent
              <span class="ai-badge">AI</span>
            </a>
          </nav>

          <!-- Actions -->
          <div class="header-actions">
            <button class="theme-toggle" (click)="themeService.toggle()" [title]="themeService.isDark() ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
              <i class="fas" [ngClass]="themeService.isDark() ? 'fa-sun' : 'fa-moon'"></i>
            </button>
            <a routerLink="/wishlist" class="wishlist-btn" routerLinkActive="active">
              <i class="fas fa-heart"></i>
              <span class="wishlist-count" *ngIf="wishlistService.count() > 0">{{ wishlistService.count() }}</span>
            </a>
            <button class="cart-btn" (click)="showCart.set(!showCart())">
              <i class="fas fa-shopping-cart"></i>
              <span class="cart-count" *ngIf="cartService.itemCount() > 0">{{ cartService.itemCount() }}</span>
            </button>

            <!-- Operations Menu -->
            <div class="ops-menu">
              <button class="ops-btn" (click)="showOpsMenu.set(!showOpsMenu())" title="Operations">
                <i class="fas fa-grip"></i>
              </button>
              <div class="ops-dropdown" *ngIf="showOpsMenu()">
                <div class="ops-dropdown-header">Operations</div>
                <a routerLink="/dashboard" (click)="showOpsMenu.set(false)">
                  <i class="fas fa-chart-pie"></i> Dashboard
                </a>
                <a routerLink="/orders" (click)="showOpsMenu.set(false)">
                  <i class="fas fa-receipt"></i> Orders
                </a>
                <a routerLink="/inventory" (click)="showOpsMenu.set(false)">
                  <i class="fas fa-boxes-stacked"></i> Inventory
                </a>
                <a routerLink="/copilot" (click)="showOpsMenu.set(false)">
                  <i class="fas fa-comments"></i> AI Co-Pilot
                </a>
                <a routerLink="/feed" (click)="showOpsMenu.set(false)">
                  <i class="fas fa-stream"></i> Activity Feed
                </a>
                <a routerLink="/health" (click)="showOpsMenu.set(false)">
                  <i class="fas fa-heart-pulse"></i> Health
                </a>
              </div>
            </div>

            <!-- User Menu -->
            <div class="user-menu" *ngIf="authService.user() as user">
              <div class="user-avatar-sm">
                <img *ngIf="user.image" [src]="user.image" [alt]="user.firstName">
                <span *ngIf="!user.image">{{ user.firstName.charAt(0) }}{{ user.lastName.charAt(0) }}</span>
              </div>
              <div class="user-dropdown">
                <span class="user-name">{{ user.firstName }} {{ user.lastName }}</span>
                <span class="user-email">{{ user.email }}</span>
                <div class="dropdown-divider"></div>
                <a routerLink="/dashboard" class="dropdown-link">
                  <i class="fas fa-chart-pie"></i> Dashboard
                </a>
                <a routerLink="/orders" class="dropdown-link">
                  <i class="fas fa-receipt"></i> My Orders
                </a>
                <div class="dropdown-divider" *ngIf="authService.isAdmin()"></div>
                <div class="dropdown-section" *ngIf="authService.isAdmin()">
                  <span class="dropdown-section-title">Admin</span>
                </div>
                <a routerLink="/admin/users" class="dropdown-link" *ngIf="authService.isAdmin()">
                  <i class="fas fa-users-gear"></i> Manage Users
                </a>
                <a routerLink="/admin/settings" class="dropdown-link" *ngIf="authService.isAdmin()">
                  <i class="fas fa-cog"></i> Settings
                </a>
                <div class="dropdown-divider"></div>
                <button class="logout-btn" (click)="authService.logout()">
                  <i class="fas fa-right-from-bracket"></i> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="shop-main">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer -->
      <footer class="shop-footer">
        <div class="footer-inner">
          <div class="footer-brand">
            <div class="logo">
              <div class="logo-icon"><i class="fas fa-bolt"></i></div>
              <span class="logo-text">Shop<span class="accent">Hub</span></span>
            </div>
            <p>Your trusted online store for premium products. Quality guaranteed.</p>
          </div>
          <div class="footer-links">
            <div class="footer-col">
              <h4>Shop</h4>
              <a routerLink="/products">All Products</a>
              <a routerLink="/categories">Categories</a>
              <a routerLink="/cart">Cart</a>
              <a routerLink="/wishlist">Wishlist</a>
            </div>
            <div class="footer-col">
              <h4>Management</h4>
              <a routerLink="/dashboard">Dashboard</a>
              <a routerLink="/orders">Orders</a>
              <a routerLink="/inventory">Inventory</a>
              <a routerLink="/feed">Activity Feed</a>
            </div>
            <div class="footer-col">
              <h4>Support</h4>
              <a routerLink="/agent">AI Agent</a>
              <a routerLink="/copilot">AI Co-Pilot</a>
              <a routerLink="/health">System Health</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2026 ShopHub. Built with DummyJSON API.</p>
        </div>
      </footer>

      <!-- Cart Drawer -->
      <app-cart *ngIf="showCart()" (close)="showCart.set(false)"></app-cart>

      <!-- Mobile Menu Overlay -->
      <div class="mobile-backdrop" *ngIf="showMobileMenu()" (click)="showMobileMenu.set(false)"></div>
      <div class="mobile-drawer" [class.open]="showMobileMenu()">
        <div class="mobile-drawer-header">
          <a routerLink="/" class="logo" (click)="showMobileMenu.set(false)">
            <div class="logo-icon"><i class="fas fa-bolt"></i></div>
            <span class="logo-text">Shop<span class="accent">Hub</span></span>
          </a>
          <button class="mobile-close" (click)="showMobileMenu.set(false)" aria-label="Close menu">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="mobile-drawer-body">
          <!-- User info -->
          <div class="mobile-user" *ngIf="authService.user() as user">
            <div class="mobile-user-avatar">
              <img *ngIf="user.image" [src]="user.image" [alt]="user.firstName">
              <span *ngIf="!user.image">{{ user.firstName.charAt(0) }}{{ user.lastName.charAt(0) }}</span>
            </div>
            <div>
              <div class="mobile-user-name">{{ user.firstName }} {{ user.lastName }}</div>
              <div class="mobile-user-email">{{ user.email }}</div>
            </div>
          </div>
          <div class="mobile-divider" *ngIf="authService.user()"></div>

          <!-- Nav Links -->
          <div class="mobile-section-title">Browse</div>
          <a routerLink="/home" (click)="showMobileMenu.set(false)" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <i class="fas fa-home"></i> Home
          </a>
          <a routerLink="/products" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-shopping-bag"></i> Products
          </a>
          <a routerLink="/categories" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-th-large"></i> Categories
          </a>
          <a routerLink="/try-room" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-person-rays"></i> Try Room
            <span class="mobile-ai-badge">3D</span>
          </a>
          <a routerLink="/wishlist" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-heart"></i> Wishlist
          </a>
          <a routerLink="/cart" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-shopping-cart"></i> Cart
          </a>

          <div class="mobile-divider"></div>

          <!-- Operations -->
          <div class="mobile-section-title">Operations</div>
          <a routerLink="/dashboard" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-chart-pie"></i> Dashboard
          </a>
          <a routerLink="/orders" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-receipt"></i> Orders
          </a>
          <a routerLink="/inventory" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-boxes-stacked"></i> Inventory
          </a>
          <a routerLink="/copilot" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-comments"></i> AI Co-Pilot
          </a>
          <a routerLink="/feed" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-stream"></i> Activity Feed
          </a>
          <a routerLink="/health" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-heart-pulse"></i> Health
          </a>
          <a routerLink="/agent" (click)="showMobileMenu.set(false)" routerLinkActive="active">
            <i class="fas fa-robot"></i> AI Agent
            <span class="mobile-ai-badge">AI</span>
          </a>

          <!-- Admin -->
          <ng-container *ngIf="authService.isAdmin()">
            <div class="mobile-divider"></div>
            <div class="mobile-section-title">Admin</div>
            <a routerLink="/admin/users" (click)="showMobileMenu.set(false)" routerLinkActive="active">
              <i class="fas fa-users-gear"></i> Manage Users
            </a>
            <a routerLink="/admin/settings" (click)="showMobileMenu.set(false)" routerLinkActive="active">
              <i class="fas fa-cog"></i> Settings
            </a>
          </ng-container>
        </div>

        <div class="mobile-drawer-footer">
          <button class="mobile-logout-btn" (click)="authService.logout()">
            <i class="fas fa-right-from-bracket"></i> Sign Out
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .shop-layout { display: flex; flex-direction: column; min-height: 100vh; background: var(--gray-50); }

    /* Header */
    .shop-header {
      background: var(--card-bg); border-bottom: 1px solid var(--gray-200);
      position: sticky; top: 0; z-index: 100; box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .header-inner {
      max-width: 1400px; margin: 0 auto; padding: 0 2rem;
      display: flex; align-items: center; gap: 2rem; height: 68px;
    }

    .logo {
      display: flex; align-items: center; gap: 0.75rem; text-decoration: none !important;
      flex-shrink: 0;
    }
    .logo-icon {
      width: 40px; height: 40px; background: var(--primary); border-radius: 12px;
      display: flex; align-items: center; justify-content: center; color: white; font-size: 1rem;
    }
    .logo-text { font-size: 1.375rem; font-weight: 800; color: var(--gray-900); }
    .accent { color: var(--primary); }

    .header-search {
      flex: 1; max-width: 520px; position: relative;
      i.fa-search { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--gray-400); }
      input {
        width: 100%; padding: 0.75rem 3rem 0.75rem 2.75rem; border: 2px solid var(--gray-200);
        border-radius: 12px; font-size: 0.875rem; font-family: inherit; background: var(--gray-50);
        transition: all 0.2s;
        &:focus { outline: none; border-color: var(--primary); background: white; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
        &::placeholder { color: var(--gray-400); }
      }
      .search-btn {
        position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
        width: 36px; height: 36px; border-radius: 10px; border: none;
        background: var(--primary); color: white; cursor: pointer;
        display: flex; align-items: center; justify-content: center; transition: background 0.2s;
        &:hover { background: var(--primary-dark); }
      }
    }

    .header-nav { display: flex; gap: 0.25rem; }
    .header-nav a {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.625rem 1rem; border-radius: 10px;
      font-size: 0.875rem; font-weight: 500; color: var(--gray-600);
      text-decoration: none !important; transition: all 0.2s;
      i { font-size: 0.875rem; }
      &:hover { background: var(--gray-100); color: var(--gray-900); }
      &.active { background: var(--primary-50); color: var(--primary); font-weight: 600; }
    }
    .try-room-nav { position: relative; }
    .try-room-badge {
      padding: 0.08rem 0.35rem; border-radius: 999px;
      background: linear-gradient(135deg, #2563eb, #8b5cf6);
      color: white; font-size: 0.56rem; font-weight: 800;
      box-shadow: 0 4px 10px rgba(37,99,235,.22);
    }

    .header-actions { display: flex; align-items: center; gap: 0.5rem; }
    .cart-btn {
      position: relative; width: 44px; height: 44px; border-radius: 12px;
      border: 2px solid var(--gray-200); background: white; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--gray-700); font-size: 1.125rem; transition: all 0.2s;
      &:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-50); }
    }
    .theme-toggle {
      width: 44px; height: 44px; border-radius: 12px;
      border: 2px solid var(--gray-200); background: white; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--gray-700); font-size: 1.125rem; transition: all 0.3s;
      &:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-50); transform: rotate(15deg); }
      i { transition: transform 0.3s; }
    }
    .wishlist-btn {
      position: relative; width: 44px; height: 44px; border-radius: 12px;
      border: 2px solid var(--gray-200); background: white; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--gray-700); font-size: 1.125rem; transition: all 0.2s; text-decoration: none !important;
      &:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
      &.active { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
    }
    .wishlist-count {
      position: absolute; top: -6px; right: -6px;
      min-width: 20px; height: 20px; border-radius: 9999px;
      background: #ef4444; color: white; font-size: 0.625rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center; padding: 0 4px;
    }
    .cart-count {
      position: absolute; top: -6px; right: -6px;
      min-width: 22px; height: 22px; border-radius: 9999px;
      background: var(--danger); color: white; font-size: 0.6875rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center; padding: 0 4px;
    }

    /* Main */
    .shop-main { flex: 1; padding: 2rem; max-width: 1400px; width: 100%; margin: 0 auto; }

    /* Footer */
    .shop-footer {
      background: var(--gray-900); color: white; margin-top: 4rem;
    }
    .footer-inner {
      max-width: 1400px; margin: 0 auto; padding: 3rem 2rem 2rem;
      display: grid; grid-template-columns: 1.5fr 2fr; gap: 3rem;
    }
    .footer-brand {
      p { color: var(--gray-400); font-size: 0.875rem; margin-top: 0.75rem; line-height: 1.6; }
      .logo-text { color: white; }
    }
    .footer-links { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
    .footer-col {
      h4 { font-size: 0.8125rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
        color: var(--gray-400); margin-bottom: 1rem; }
      a { display: block; font-size: 0.875rem; color: var(--gray-300); text-decoration: none;
        margin-bottom: 0.625rem; transition: color 0.2s;
        &:hover { color: white; text-decoration: underline; } }
    }
    .footer-bottom {
      border-top: 1px solid var(--gray-700); padding: 1.25rem 2rem;
      text-align: center; font-size: 0.8125rem; color: var(--gray-500);
      max-width: 1400px; margin: 0 auto;
    }

    /* Dark mode overrides for layout */
    [data-theme="dark"] .shop-header { border-bottom-color: var(--gray-300); }
    [data-theme="dark"] .shop-header .logo-text { color: var(--gray-900); }
    [data-theme="dark"] .header-search input { border-color: var(--gray-300); background: var(--gray-100); color: var(--gray-900); }
    [data-theme="dark"] .header-search input::placeholder { color: var(--gray-500); }
    [data-theme="dark"] .header-nav a { color: var(--gray-500); }
    [data-theme="dark"] .header-nav a:hover { background: var(--gray-200); color: var(--gray-900); }
    [data-theme="dark"] .header-nav a.active { background: var(--primary-50); color: var(--primary); }
    [data-theme="dark"] .theme-toggle,
    [data-theme="dark"] .wishlist-btn,
    [data-theme="dark"] .cart-btn,
    [data-theme="dark"] .ops-btn { background: var(--gray-100); border-color: var(--gray-300); color: var(--gray-600); }
    [data-theme="dark"] .theme-toggle:hover,
    [data-theme="dark"] .ops-btn:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-50); }
    [data-theme="dark"] .ops-dropdown { background: var(--gray-900); border-color: var(--gray-300); }
    [data-theme="dark"] .ops-dropdown a { color: var(--gray-300); }
    [data-theme="dark"] .ops-dropdown a:hover { background: var(--gray-200); color: var(--primary); }
    [data-theme="dark"] .user-dropdown { background: var(--gray-900); border-color: var(--gray-300); }
    [data-theme="dark"] .user-dropdown .dropdown-link { color: var(--gray-300); }
    [data-theme="dark"] .user-dropdown .dropdown-link:hover { background: var(--gray-200); color: var(--primary); }
    [data-theme="dark"] .dropdown-divider { background: var(--gray-300); }
    [data-theme="dark"] .user-dropdown .logout-btn { background: var(--gray-200); border-color: var(--gray-300); color: var(--gray-500); }
    [data-theme="dark"] .user-dropdown .logout-btn:hover { background: #fef2f2; color: var(--danger); }
    [data-theme="dark"] .shop-footer { background: #020617; }
    [data-theme="dark"] .footer-bottom { border-top-color: var(--gray-300); }
    [data-theme="dark"] .shop-main { background: var(--gray-50); }
    [data-theme="dark"] .hamburger { background: var(--gray-100); border-color: var(--gray-300); color: var(--gray-600); }
    [data-theme="dark"] .hamburger:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-50); }
    [data-theme="dark"] .mobile-drawer { background: var(--gray-900); }
    [data-theme="dark"] .mobile-drawer-header { border-bottom-color: var(--gray-300); }
    [data-theme="dark"] .mobile-close { background: var(--gray-200); color: var(--gray-500); }
    [data-theme="dark"] .mobile-drawer-body a { color: var(--gray-300); }
    [data-theme="dark"] .mobile-drawer-body a:hover { background: var(--gray-200); color: var(--gray-900); }
    [data-theme="dark"] .mobile-drawer-body a.active { background: var(--primary-50); color: var(--primary); }
    [data-theme="dark"] .mobile-section-title { color: var(--gray-500); }
    [data-theme="dark"] .mobile-divider { background: var(--gray-300); }
    [data-theme="dark"] .mobile-user-name { color: var(--gray-100); }
    [data-theme="dark"] .mobile-drawer-footer { border-top-color: var(--gray-300); }
    [data-theme="dark"] .mobile-logout-btn { background: var(--gray-200); border-color: var(--gray-300); color: var(--gray-500); }
    [data-theme="dark"] .mobile-logout-btn:hover { background: #fef2f2; color: var(--danger); }
    /* Operations menu */
    .ops-menu { position: relative; }
    .ops-btn {
      width: 44px; height: 44px; border-radius: 12px;
      border: 2px solid var(--gray-200); background: white; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--gray-700); font-size: 1.125rem; transition: all 0.2s;
      &:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-50); }
    }
    .ops-dropdown {
      position: absolute; top: calc(100% + 8px); right: 0; min-width: 200px;
      background: white; border-radius: 12px; box-shadow: var(--shadow-lg); border: 1px solid var(--gray-100);
      padding: 0.5rem; z-index: 200;
      a {
        display: flex; align-items: center; gap: 0.625rem; padding: 0.625rem 0.75rem;
        border-radius: 8px; font-size: 0.8125rem; font-weight: 500; color: var(--gray-600);
        text-decoration: none !important; transition: all 0.15s;
        i { width: 18px; text-align: center; font-size: 0.875rem; }
        &:hover { background: var(--primary-50); color: var(--primary); }
      }
    }
    .ops-dropdown-header {
      font-size: 0.6875rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--gray-400); padding: 0.5rem 0.75rem 0.25rem;
    }

    /* Dropdown shared styles */
    .dropdown-divider { height: 1px; background: var(--gray-100); margin: 0.5rem 0; }
    .dropdown-section-title {
      display: block; font-size: 0.6875rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.08em; color: var(--gray-400); padding: 0.25rem 0.75rem;
    }
    .dropdown-link {
      display: flex; align-items: center; gap: 0.625rem; padding: 0.5rem 0.75rem;
      border-radius: 8px; font-size: 0.8125rem; font-weight: 500; color: var(--gray-600);
      text-decoration: none !important; transition: all 0.15s; cursor: pointer;
      i { width: 18px; text-align: center; font-size: 0.875rem; }
      &:hover { background: var(--primary-50); color: var(--primary); }
    }

    .agent-nav { position: relative; }
    .ai-badge { margin-left: 0.375rem; background: linear-gradient(135deg, #7c3aed, #a855f7);
      padding: 0.125rem 0.5rem; border-radius: 9999px; font-size: 0.5625rem; font-weight: 700;
      letter-spacing: 0.05em; color: white; }
    .user-menu { position: relative; margin-left: 0.5rem; cursor: pointer;
      &:hover .user-dropdown { opacity: 1; visibility: visible; transform: translateY(0); }
    }
    .user-avatar-sm { width: 36px; height: 36px; border-radius: 50%; overflow: hidden;
      border: 2px solid var(--gray-200); display: flex; align-items: center; justify-content: center;
      background: var(--primary); color: white; font-size: 0.75rem; font-weight: 700;
      img { width: 100%; height: 100%; object-fit: cover; }
    }
    .user-dropdown {
      position: absolute; top: calc(100% + 8px); right: 0; min-width: 200px;
      background: white; border-radius: 12px; box-shadow: var(--shadow-lg); border: 1px solid var(--gray-100);
      padding: 0.75rem; opacity: 0; visibility: hidden; transform: translateY(-4px);
      transition: all 0.2s; z-index: 200;
      .user-name { display: block; font-weight: 600; font-size: 0.875rem; color: var(--gray-900); }
      .user-email { display: block; font-size: 0.75rem; color: var(--gray-500); margin-top: 0.125rem; }
      .logout-btn {
        display: flex; align-items: center; gap: 0.5rem; width: 100%; margin-top: 0.75rem;
        padding: 0.5rem 0.75rem; border: 1px solid var(--gray-200); border-radius: 8px;
        background: white; color: var(--gray-700); font-size: 0.8125rem; cursor: pointer;
        font-family: inherit; transition: all 0.2s;
        &:hover { background: #fef2f2; border-color: #fecaca; color: var(--danger); }
      }
    }

    /* Hamburger */
    .hamburger {
      display: none; width: 44px; height: 44px; border-radius: 12px;
      border: 2px solid var(--gray-200); background: white; cursor: pointer;
      align-items: center; justify-content: center;
      color: var(--gray-700); font-size: 1.125rem; flex-shrink: 0;
      transition: all 0.2s;
      &:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-50); }
    }

    /* Mobile Drawer */
    .mobile-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 998;
      animation: fadeIn 0.2s ease;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .mobile-drawer {
      position: fixed; top: 0; left: 0; bottom: 0; width: 300px; max-width: 85vw;
      background: white; z-index: 999; display: flex; flex-direction: column;
      transform: translateX(-100%); transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 4px 0 24px rgba(0,0,0,0.1);
      &.open { transform: translateX(0); }
    }
    .mobile-drawer-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1rem 1.25rem; border-bottom: 1px solid var(--gray-100);
      .logo-icon { width: 36px; height: 36px; font-size: 0.875rem; }
      .logo-text { font-size: 1.125rem; }
    }
    .mobile-close {
      width: 36px; height: 36px; border-radius: 10px; border: none;
      background: var(--gray-100); cursor: pointer; color: var(--gray-500);
      display: flex; align-items: center; justify-content: center;
      transition: all 0.15s;
      &:hover { background: var(--gray-200); color: var(--gray-700); }
    }
    .mobile-drawer-body {
      flex: 1; overflow-y: auto; padding: 0.75rem;
      a {
        display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem;
        border-radius: 10px; font-size: 0.875rem; font-weight: 500; color: var(--gray-600);
        text-decoration: none !important; transition: all 0.15s;
        i { width: 20px; text-align: center; font-size: 1rem; }
        &:hover { background: var(--gray-50); color: var(--gray-900); }
        &.active { background: var(--primary-50); color: var(--primary); font-weight: 600; }
      }
    }
    .mobile-section-title {
      font-size: 0.6875rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--gray-400); padding: 0.75rem 1rem 0.375rem;
    }
    .mobile-divider { height: 1px; background: var(--gray-100); margin: 0.5rem 0.75rem; }
    .mobile-user { display: flex; align-items: center; gap: 0.75rem; padding: 1rem; }
    .mobile-user-avatar {
      width: 40px; height: 40px; border-radius: 50%; overflow: hidden; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      background: var(--primary); color: white; font-size: 0.8125rem; font-weight: 700;
      img { width: 100%; height: 100%; object-fit: cover; }
    }
    .mobile-user-name { font-weight: 600; font-size: 0.875rem; color: var(--gray-900); }
    .mobile-user-email { font-size: 0.75rem; color: var(--gray-500); }
    .mobile-ai-badge {
      margin-left: auto; background: linear-gradient(135deg, #7c3aed, #a855f7);
      padding: 0.125rem 0.5rem; border-radius: 9999px; font-size: 0.5625rem; font-weight: 700;
      letter-spacing: 0.05em; color: white;
    }
    .mobile-drawer-footer {
      padding: 1rem 1.25rem; border-top: 1px solid var(--gray-100);
    }
    .mobile-logout-btn {
      display: flex; align-items: center; gap: 0.5rem; width: 100%;
      padding: 0.625rem 1rem; border: 1px solid var(--gray-200); border-radius: 10px;
      background: white; color: var(--gray-700); font-size: 0.875rem; cursor: pointer;
      font-family: inherit; transition: all 0.2s; justify-content: center;
      &:hover { background: #fef2f2; border-color: #fecaca; color: var(--danger); }
    }

    @media (max-width: 768px) {
      .hamburger { display: flex; }
      .header-inner { gap: 0.75rem; padding: 0 1rem; }
      .header-nav { display: none; }
      .header-search { max-width: none; flex: 1; }
      .shop-main { padding: 1rem; }
      .footer-inner { grid-template-columns: 1fr; gap: 2rem; }
      .footer-links { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class LayoutComponent {
  showCart = signal(false);
  showOpsMenu = signal(false);
  showMobileMenu = signal(false);
  searchQuery = '';

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.ops-menu')) {
      this.showOpsMenu.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.showMobileMenu.set(false);
    this.showOpsMenu.set(false);
  }

  constructor(public cartService: CartService, public wishlistService: WishlistService, public themeService: ThemeService, public authService: AuthService, private router: Router) {}

  search() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/products'], { queryParams: { q: this.searchQuery.trim() } });
      this.searchQuery = '';
    }
  }
}
