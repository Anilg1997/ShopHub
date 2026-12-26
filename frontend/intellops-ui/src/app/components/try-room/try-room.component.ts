import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-try-room',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="try-room-page">
      <header class="try-room-hero">
        <div>
          <span class="eyebrow"><i class="fas fa-cube"></i> Immersive trial room</span>
          <h1>See it on you before you buy</h1>
          <p>Upload a full or upper-body photo, choose a product and size, then adjust the fit in 3D.</p>
        </div>
        <a routerLink="/products" class="browse-products"><i class="fas fa-arrow-left"></i> Browse products</a>
      </header>

      <div class="try-room-workspace">
        <aside class="try-room-panel product-panel">
          <div class="panel-heading">
            <span>01</span>
            <div>
              <small>Selected item</small>
              <strong>{{ selectedProduct()?.title || 'Choose a product' }}</strong>
            </div>
          </div>

          <div class="product-selection">
            <button type="button" class="product-thumb"
                    *ngFor="let product of products()"
                    [class.active]="selectedProduct()?.id === product.id"
                    (click)="selectProduct(product)"
                    [title]="product.title">
              <img [src]="product.thumbnail" [alt]="product.title">
            </button>
          </div>

          <div class="selected-product" *ngIf="selectedProduct() as product">
            <img [src]="product.thumbnail" [alt]="product.title">
            <div>
              <strong>{{ product.title }}</strong>
              <span>\${{ getPrice(product) | number:'1.2-2' }}</span>
            </div>
          </div>
        </aside>

        <section class="fitting-stage"
                 [style.--room-rotation]="rotation() + 'deg'"
                 [style.--room-scale]="scale()"
                 [style.--garment-y]="garmentY() + 'px'"
                 [style.--garment-x]="garmentX() + 'px'">
          <div class="stage-lights"></div>
          <div class="stage-grid"></div>
          <div class="stage-floor"></div>

          <div class="person-preview" [class.has-photo]="!!personPhoto()">
            <img *ngIf="personPhoto()" class="person-photo" [src]="personPhoto()" alt="Your uploaded fitting photo">
            <div class="photo-required" *ngIf="!personPhoto()">
              <span><i class="fas fa-camera"></i></span>
              <strong>Upload your photo to begin</strong>
              <p>The garment preview will appear only on your uploaded image.</p>
              <button type="button" (click)="openPhotoPicker(photoInput)">Upload photo</button>
            </div>

            <div class="garment-preview" *ngIf="personPhoto() && selectedProduct() as product"
                 [class.with-person-photo]="!!personPhoto()">
              <div class="garment-shadow"></div>
              <img [src]="selectedImage() || product.thumbnail" [alt]="product.title">
            </div>
          </div>

          <div class="stage-status" *ngIf="personPhoto()">
            <span class="status-dot"></span>
            Photo fit active
          </div>

          <div class="stage-toolbar">
            <button type="button" title="Rotate left" (click)="rotate(-12)">
              <i class="fas fa-rotate-left"></i>
            </button>
            <button type="button" title="Reset view" (click)="resetView()">
              <i class="fas fa-crosshairs"></i>
            </button>
            <button type="button" title="Rotate right" (click)="rotate(12)">
              <i class="fas fa-rotate-right"></i>
            </button>
            <div class="toolbar-divider"></div>
            <button type="button" title="Zoom out" (click)="zoom(-0.05)">
              <i class="fas fa-minus"></i>
            </button>
            <button type="button" title="Zoom in" (click)="zoom(0.05)">
              <i class="fas fa-plus"></i>
            </button>
          </div>
        </section>

        <aside class="try-room-panel controls-panel">
          <div class="panel-heading">
            <span>02</span>
            <div>
              <small>Your fitting</small>
              <strong>Personalize the look</strong>
            </div>
          </div>

          <section class="control-block">
            <label>Upload your photo</label>
            <p>Use a clear front-facing upper-body image.</p>
            <input #photoInput type="file" accept="image/*" (change)="onPhotoSelected($event)" hidden>
            <button type="button" class="photo-upload" (click)="photoInput.click()">
              <span class="upload-icon"><i class="fas" [ngClass]="personPhoto() ? 'fa-check' : 'fa-camera'"></i></span>
              <span>
                <strong>{{ personPhoto() ? 'Photo uploaded' : 'Choose a photo' }}</strong>
                <small>{{ personPhoto() ? 'Tap to replace image' : 'JPG, PNG or WEBP' }}</small>
              </span>
              <i class="fas fa-chevron-right"></i>
            </button>
          </section>

          <section class="control-block">
            <label>Choose size</label>
            <div class="size-grid">
              <button type="button" *ngFor="let size of sizes"
                      [class.active]="selectedSize() === size"
                      (click)="selectedSize.set(size)">
                {{ size }}
              </button>
            </div>
          </section>

          <section class="control-block">
            <label>Garment position</label>
            <div class="range-control">
              <span><i class="fas fa-arrows-left-right"></i> Horizontal</span>
              <input type="range" min="-40" max="40" step="2" [value]="garmentX()" (input)="setGarmentX($event)">
            </div>
            <div class="range-control">
              <span><i class="fas fa-arrows-up-down"></i> Vertical</span>
              <input type="range" min="-35" max="35" step="2" [value]="garmentY()" (input)="setGarmentY($event)">
            </div>
          </section>

          <div class="fit-summary" *ngIf="selectedProduct() as product">
            <span>Fitting size</span>
            <strong>{{ selectedSize() }}</strong>
            <span>{{ product.title }}</span>
          </div>

          <button type="button" class="add-fitted-product" [disabled]="!selectedProduct() || !personPhoto()" (click)="addToCart()">
            <i class="fas fa-cart-plus"></i>
            Add fitted item
          </button>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .try-room-page {
      min-height: calc(100vh - 68px);
      max-width: 1500px;
      margin: 0 auto;
      padding: 1.5rem;
    }
    .try-room-hero {
      min-height: 150px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
      padding: 2rem 2.25rem;
      margin-bottom: 1.25rem;
      border-radius: 24px;
      color: white;
      background:
        radial-gradient(circle at 82% 20%, rgba(96,165,250,.5), transparent 18%),
        linear-gradient(135deg, #172554 0%, #1e3a8a 55%, #2563eb 100%);
      box-shadow: 0 20px 50px rgba(30,58,138,.18);
      overflow: hidden;
      position: relative;
    }
    .try-room-hero::after {
      content: ''; position: absolute; right: 220px; bottom: -110px;
      width: 240px; height: 240px; border-radius: 50%;
      border: 1px solid rgba(255,255,255,.12);
      box-shadow: 0 0 0 38px rgba(255,255,255,.03), 0 0 0 76px rgba(255,255,255,.025);
    }
    .eyebrow {
      display: inline-flex; align-items: center; gap: .5rem;
      font-size: .72rem; text-transform: uppercase; letter-spacing: .12em;
      font-weight: 800; color: #bfdbfe;
    }
    .try-room-hero h1 { margin: .35rem 0 .25rem; font-size: clamp(1.8rem, 4vw, 3.2rem); line-height: 1; }
    .try-room-hero p { max-width: 650px; color: #dbeafe; font-size: .95rem; }
    .browse-products {
      position: relative; z-index: 2; flex-shrink: 0;
      display: inline-flex; align-items: center; gap: .55rem;
      border-radius: 999px; padding: .75rem 1.1rem;
      background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.22);
      color: white; font-weight: 700; text-decoration: none;
      backdrop-filter: blur(12px);
    }
    .try-room-workspace {
      display: grid;
      grid-template-columns: 230px minmax(420px, 1fr) 280px;
      min-height: 650px;
      border: 1px solid var(--gray-200);
      border-radius: 24px;
      overflow: hidden;
      background: var(--card-bg);
      box-shadow: 0 24px 60px rgba(15,23,42,.12);
    }
    .try-room-panel { padding: 1.25rem; background: var(--card-bg); }
    .product-panel { border-right: 1px solid var(--gray-200); }
    .controls-panel { border-left: 1px solid var(--gray-200); display: flex; flex-direction: column; }
    .panel-heading {
      display: flex; align-items: center; gap: .75rem; padding-bottom: 1rem;
      border-bottom: 1px solid var(--gray-100);
      > span {
        width: 34px; height: 34px; border-radius: 10px;
        display: grid; place-items: center;
        background: var(--primary-50); color: var(--primary); font-weight: 800;
      }
      small { display: block; color: var(--gray-500); font-size: .68rem; text-transform: uppercase; letter-spacing: .08em; }
      strong { display: block; color: var(--gray-900); font-size: .82rem; margin-top: .1rem; }
    }
    .product-selection {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; padding: 1rem 0;
    }
    .product-thumb {
      aspect-ratio: 1; border: 1px solid var(--gray-200); border-radius: 12px;
      background: var(--gray-50); padding: .25rem; cursor: pointer;
      img { width: 100%; height: 100%; object-fit: contain; }
      &.active { border: 2px solid var(--primary); box-shadow: 0 8px 18px rgba(37,99,235,.12); }
    }
    .selected-product {
      display: flex; align-items: center; gap: .65rem;
      background: var(--gray-50); border: 1px solid var(--gray-100);
      border-radius: 14px; padding: .65rem;
      img { width: 58px; height: 58px; object-fit: contain; border-radius: 9px; background: white; }
      div { min-width: 0; }
      strong { display: block; color: var(--gray-900); font-size: .72rem; line-height: 1.3; }
      span { color: var(--primary); font-weight: 800; font-size: .78rem; }
    }

    .fitting-stage {
      position: relative;
      min-height: 650px;
      overflow: hidden;
      display: grid;
      place-items: center;
      perspective: 1200px;
      background: linear-gradient(145deg, #eef4ff 0%, #f8fbff 48%, #e6efff 100%);
    }
    [data-theme="dark"] .fitting-stage { background: linear-gradient(145deg, #1e293b, #0f172a); }
    .stage-lights {
      position: absolute; inset: 0;
      background:
        radial-gradient(circle at 50% 22%, rgba(255,255,255,.95), transparent 20%),
        linear-gradient(115deg, transparent 20%, rgba(96,165,250,.12) 20.5%, transparent 21%);
    }
    .stage-grid {
      position: absolute; inset: 0;
      background-image: linear-gradient(rgba(37,99,235,.055) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(37,99,235,.055) 1px, transparent 1px);
      background-size: 38px 38px;
      mask-image: linear-gradient(to bottom, transparent 10%, black 70%, transparent);
    }
    .stage-floor {
      position: absolute; width: 90%; height: 260px; bottom: -118px;
      border-radius: 50%;
      background: radial-gradient(ellipse, rgba(37,99,235,.18), rgba(37,99,235,.04) 48%, transparent 70%);
      transform: rotateX(62deg);
    }
    .person-preview {
      position: relative;
      width: 330px;
      height: 520px;
      transform: rotateY(var(--room-rotation)) scale(var(--room-scale));
      transform-style: preserve-3d;
      transition: transform .35s cubic-bezier(.2,.8,.2,1);
      filter: drop-shadow(0 35px 30px rgba(30,58,138,.2));
    }
    .person-preview.has-photo {
      width: min(440px, 70%);
      height: 540px;
      background: white;
      border: 8px solid rgba(255,255,255,.9);
      border-radius: 34px;
      box-shadow: 0 30px 60px rgba(30,58,138,.22);
      overflow: hidden;
    }
    .person-photo { width: 100%; height: 100%; object-fit: cover; object-position: center 18%; }
    .photo-required {
      position: absolute; inset: 58px 18px 78px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; border: 1px dashed rgba(37,99,235,.32); border-radius: 28px;
      background: rgba(255,255,255,.78); backdrop-filter: blur(14px);
      box-shadow: 0 24px 60px rgba(30,58,138,.10);
    }
    .photo-required > span {
      width: 64px; height: 64px; display: grid; place-items: center;
      border-radius: 22px; margin-bottom: 1rem;
      background: linear-gradient(135deg, #2563eb, #7c3aed); color: white;
      box-shadow: 0 16px 30px rgba(37,99,235,.24);
      font-size: 1.25rem;
    }
    .photo-required strong { color: var(--gray-900); font-size: 1rem; }
    .photo-required p { max-width: 260px; color: var(--gray-500); font-size: .78rem; margin: .35rem 0 1rem; }
    .photo-required button {
      border: none; border-radius: 999px; padding: .72rem 1.1rem;
      background: var(--primary); color: white; font-weight: 800; cursor: pointer;
    }
    .premium-avatar { position: absolute; inset: 0; }
    .avatar-halo {
      position: absolute; width: 290px; height: 290px; left: 20px; top: 60px;
      border-radius: 50%; border: 1px solid rgba(37,99,235,.12);
      box-shadow: 0 0 50px rgba(96,165,250,.12);
    }
    .avatar-head {
      position: absolute; width: 92px; height: 112px; left: 119px; top: 32px;
      border-radius: 48% 48% 42% 42%; background: linear-gradient(135deg, #c98e67, #eab18e);
      z-index: 4;
    }
    .hair {
      position: absolute; left: 4px; top: -6px; width: 84px; height: 38px;
      border-radius: 55% 55% 30% 30%; background: #172033;
    }
    .face { position: absolute; left: 50%; bottom: 18px; width: 26px; height: 8px;
      transform: translateX(-50%); border-bottom: 2px solid rgba(92,48,39,.5); border-radius: 50%; }
    .avatar-neck { position: absolute; width: 48px; height: 52px; left: 141px; top: 132px; background: #dba17d; z-index: 2; }
    .avatar-torso {
      position: absolute; width: 176px; height: 220px; left: 77px; top: 168px;
      border-radius: 58px 58px 32px 32px;
      background: linear-gradient(90deg, #dbeafe, #94a3b8 48%, #dbeafe);
      box-shadow: inset 18px 0 28px rgba(255,255,255,.28);
    }
    .avatar-arm {
      position: absolute; width: 52px; height: 238px; top: 178px;
      border-radius: 30px; background: linear-gradient(90deg, #d9a07a, #ecc09f);
      z-index: 1;
    }
    .avatar-arm-left { left: 44px; transform: rotate(5deg); }
    .avatar-arm-right { right: 44px; transform: rotate(-5deg); }
    .avatar-leg {
      position: absolute; width: 72px; height: 168px; top: 368px;
      border-radius: 24px 24px 18px 18px; background: #1e293b;
    }
    .avatar-leg-left { left: 91px; }
    .avatar-leg-right { right: 91px; }
    .garment-preview {
      position: absolute; z-index: 8;
      left: 50%; top: 148px;
      width: 194px; height: 218px;
      transform: translateX(-50%) translate(var(--garment-x), var(--garment-y)) translateZ(36px);
      transition: transform .25s ease;
      pointer-events: none;
    }
    .garment-preview.with-person-photo {
      top: 155px; width: 210px; height: 235px;
    }
    .garment-preview img {
      position: relative; z-index: 2; width: 100%; height: 100%;
      object-fit: contain; filter: drop-shadow(0 16px 16px rgba(15,23,42,.28));
      mix-blend-mode: multiply;
    }
    .garment-shadow {
      position: absolute; inset: 18px 18px 8px;
      border-radius: 45% 45% 32% 32%;
      background: rgba(15,23,42,.12); filter: blur(14px);
    }
    .stage-status {
      position: absolute; left: 18px; top: 18px;
      display: flex; align-items: center; gap: .5rem;
      padding: .55rem .75rem; border-radius: 999px;
      background: rgba(255,255,255,.88); color: #166534;
      font-size: .72rem; font-weight: 800; backdrop-filter: blur(12px);
    }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 4px rgba(34,197,94,.12); }
    .stage-toolbar {
      position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%);
      display: flex; align-items: center; gap: .35rem;
      padding: .42rem; border-radius: 999px;
      background: rgba(15,23,42,.92); box-shadow: 0 12px 30px rgba(15,23,42,.25);
    }
    .stage-toolbar button {
      width: 40px; height: 40px; border: none; border-radius: 50%;
      background: transparent; color: white; cursor: pointer;
      &:hover { background: rgba(255,255,255,.13); }
    }
    .toolbar-divider { width: 1px; height: 24px; background: rgba(255,255,255,.16); margin: 0 .2rem; }

    .control-block { padding: 1.1rem 0; border-bottom: 1px solid var(--gray-100); }
    .control-block label { display: block; color: var(--gray-900); font-size: .78rem; font-weight: 800; }
    .control-block p { color: var(--gray-500); font-size: .72rem; margin: .2rem 0 .75rem; }
    .photo-upload {
      width: 100%; display: grid; grid-template-columns: 38px 1fr auto; align-items: center;
      gap: .65rem; padding: .65rem; border: 1px dashed var(--primary);
      border-radius: 14px; background: var(--primary-50); color: var(--gray-800); cursor: pointer; text-align: left;
    }
    .upload-icon {
      width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center;
      background: var(--primary); color: white;
    }
    .photo-upload strong, .photo-upload small { display: block; }
    .photo-upload strong { font-size: .75rem; }
    .photo-upload small { color: var(--gray-500); font-size: .66rem; }
    .size-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: .45rem; margin-top: .7rem;
      button {
        height: 40px; border: 1px solid var(--gray-200); border-radius: 10px;
        background: var(--card-bg); color: var(--gray-700); font-weight: 800; cursor: pointer;
        &.active { background: var(--primary); color: white; border-color: var(--primary); box-shadow: 0 8px 18px rgba(37,99,235,.18); }
      }
    }
    .range-control { margin-top: .7rem;
      span { display: flex; align-items: center; gap: .4rem; color: var(--gray-600); font-size: .68rem; margin-bottom: .35rem; }
      input { width: 100%; accent-color: var(--primary); }
    }
    .fit-summary {
      margin-top: auto; display: grid; grid-template-columns: 1fr auto;
      gap: .1rem .5rem; padding: .75rem 0; color: var(--gray-500); font-size: .68rem;
      strong { grid-row: 1 / 3; grid-column: 2; width: 38px; height: 38px;
        display: grid; place-items: center; border-radius: 10px;
        background: var(--primary); color: white; }
    }
    .add-fitted-product {
      width: 100%; height: 48px; border: none; border-radius: 12px;
      background: var(--primary); color: white; font-weight: 800; cursor: pointer;
      box-shadow: 0 12px 24px rgba(37,99,235,.18);
      &:disabled { opacity: .5; cursor: not-allowed; }
    }

    @media (max-width: 1100px) {
      .try-room-workspace { grid-template-columns: 190px minmax(380px, 1fr) 250px; }
      .person-preview { width: 290px; }
    }
    @media (max-width: 860px) {
      .try-room-hero { align-items: flex-start; }
      .try-room-workspace { grid-template-columns: 1fr; }
      .product-panel, .controls-panel { border: 0; }
      .product-panel { border-bottom: 1px solid var(--gray-200); }
      .controls-panel { border-top: 1px solid var(--gray-200); }
      .product-selection { grid-template-columns: repeat(6, 1fr); }
      .fitting-stage { min-height: 580px; }
    }
  `]
})
export class TryRoomComponent implements OnInit {
  products = signal<Product[]>([]);
  selectedProduct = signal<Product | null>(null);
  selectedImage = signal('');
  personPhoto = signal('');
  selectedSize = signal('M');
  sizes = ['XS', 'S', 'M', 'L', 'XL'];
  rotation = signal(0);
  scale = signal(1);
  garmentX = signal(0);
  garmentY = signal(0);

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.productService.getProducts({ limit: 194 }).subscribe(page => {
      const eligible = page.products.filter(product => this.isTryOnEligible(product));
      this.products.set(eligible);
      const productId = Number(this.route.snapshot.queryParamMap.get('productId'));
      const image = this.route.snapshot.queryParamMap.get('image');
      const requested = eligible.find(product => product.id === productId);
      const selected = requested || eligible[0] || null;
      this.selectedProduct.set(selected);
      this.selectedImage.set(image || selected?.thumbnail || '');
    });
  }

  selectProduct(product: Product) {
    this.selectedProduct.set(product);
    this.selectedImage.set(product.thumbnail);
  }

  isTryOnEligible(product: Product): boolean {
    const text = `${product.category} ${product.title} ${product.tags?.join(' ') || ''}`.toLowerCase();
    return (
      /^(mens-shirts|womens-dresses|tops|womens-tops|shirts|dress)/.test(product.category.toLowerCase()) ||
      /(shirt|blouse|top|dress|kurta|hoodie|jacket|sweater|t-shirt|tshirt)/.test(text)
    );
  }

  openPhotoPicker(input: HTMLInputElement) {
    input?.click();
  }

  getPrice(product: Product): number {
    return ProductService.discountedPrice(product);
  }

  onPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => this.personPhoto.set(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  rotate(delta: number) {
    this.rotation.update(value => Math.max(-60, Math.min(60, value + delta)));
  }

  resetView() {
    this.rotation.set(0);
    this.scale.set(1);
  }

  zoom(delta: number) {
    this.scale.update(value => Math.max(.75, Math.min(1.25, +(value + delta).toFixed(2))));
  }

  setGarmentX(event: Event) {
    this.garmentX.set(Number((event.target as HTMLInputElement).value));
  }

  setGarmentY(event: Event) {
    this.garmentY.set(Number((event.target as HTMLInputElement).value));
  }

  addToCart() {
    const product = this.selectedProduct();
    if (product) this.cartService.addItem(product, 1);
  }
}
