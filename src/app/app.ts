import {Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { StockOverviewPageComponent } from './pages/stock-overview/stock-overview';
import { StockInventoryPageComponent } from './pages/stock-inventory/stock-inventory';
import { StockOrdersPageComponent } from './pages/stock-orders/stock-orders';
import { StockCustomersPageComponent } from './pages/stock-customers/stock-customers';
import { StockSuppliersPageComponent } from './pages/stock-suppliers/stock-suppliers';
import { StockPurchasingPageComponent } from './pages/stock-purchasing/stock-purchasing';
import { StockTeamPageComponent } from './pages/stock-team/stock-team';
import { StockSidebarComponent } from './components/stock-sidebar/stock-sidebar';

type StoreSection = 'overview' | 'inventory' | 'orders' | 'customers' | 'suppliers' | 'purchasing' | 'team';
type StoreRole = 'admin' | 'manager' | 'cashier' | 'stock';
type StoreModal = 'product' | 'restock' | 'sale' | 'purchase' | 'invite' | 'supplier';
interface Product { id: number; name: string; sku: string; category: string; stock: number; reorderAt: number; price: number; mark: string; color: string; }
interface Order { id: string; customer: string; item: string; date: string; total: number; status: 'Complete' | 'Processing'; }
interface StoreUser { id: string; name: string; email: string; password: string; role: StoreRole; }
interface PurchaseOrder { id: string; supplier: string; productId: number; product: string; quantity: number; cost: number; created: string; status: 'Awaiting delivery' | 'Received'; }
interface StoreNotification { id: string; type: 'stock' | 'delivery' | 'sale'; icon: string; title: string; message: string; when: string; section: StoreSection; read: boolean; }

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StockOverviewPageComponent, StockInventoryPageComponent, StockOrdersPageComponent, StockCustomersPageComponent, StockSuppliersPageComponent, StockPurchasingPageComponent, StockTeamPageComponent, StockSidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css', encapsulation: ViewEncapsulation.None,
})
export class AppComponent {
 readonly self = this;
  readonly nav: { id: StoreSection; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '◫' }, { id: 'inventory', label: 'Inventory', icon: '▦' },
    { id: 'orders', label: 'Orders', icon: '↗' }, { id: 'purchasing', label: 'Purchasing', icon: '⇣' },
    { id: 'customers', label: 'Customers', icon: '♙' }, { id: 'suppliers', label: 'Suppliers', icon: '◈' }, { id: 'team', label: 'Team & access', icon: '⌘' },
  ];
  readonly demoUsers: StoreUser[] = [
    { id:'u-admin',name:'Avery Chen',email:'owner@northstock.demo',password:'owner123',role:'admin' },
    { id:'u-manager',name:'Jordan Blake',email:'manager@northstock.demo',password:'manager123',role:'manager' },
    { id:'u-cashier',name:'Sam Taylor',email:'cashier@northstock.demo',password:'cash123',role:'cashier' },
    { id:'u-stock',name:'Robin Ellis',email:'stock@northstock.demo',password:'stock123',role:'stock' },
  ];
  readonly currentUser = signal<StoreUser | null>(this.readSession());
  readonly authEmail = signal(''); readonly authPassword = signal(''); readonly authError = signal('');
  readonly section = signal<StoreSection>('overview');
  readonly lightTheme = signal(false);
  readonly todayDate = this.localDate();
  readonly reportDate = signal(this.todayDate);
  readonly query = signal('');
  readonly categoryFilter = signal('All categories');
  readonly stockFilter = signal<'all' | 'low' | 'out'>('all');
  readonly modal = signal<StoreModal | null>(null);
  readonly formError = signal('');
  readonly formName = signal(''); readonly formSku = signal(''); readonly formCategory = signal('Accessories');
  readonly formPrice = signal(24); readonly formStock = signal(25);
  readonly selectedProduct = signal<Product | null>(null);
  readonly saleCustomer = signal(''); readonly saleProductId = signal(0); readonly saleQuantity = signal(1);
  readonly purchaseSupplier = signal(''); readonly purchaseProductId = signal(0); readonly purchaseQuantity = signal(12); readonly purchaseCost = signal(12);
  readonly inviteName = signal(''); readonly inviteEmail = signal(''); readonly inviteRole = signal<StoreRole>('cashier'); readonly invitePassword = signal('');
  readonly supplierName = signal(''); readonly supplierCategory = signal(''); readonly supplierEmail = signal('');
  readonly toast = signal('');
  readonly notificationOpen = signal(false);
  readonly readNotificationIds = signal<string[]>(this.readStored('northstock-read-notifications', []));
  readonly chartDays = computed(() => Array.from({length:7}, (_,index) => this.dateOffset(index,this.dateOffset(-6,this.reportDate())).slice(0,10)).map(date => new Intl.DateTimeFormat('en-US',{weekday:'short'}).format(this.parseLocalDate(date))));
  readonly chartDailySales = computed(() => Array.from({length:7}, (_,index) => this.orders().filter(order => order.date === this.dateOffset(index,this.dateOffset(-6,this.reportDate()))).reduce((sum,order) => sum + order.total,0)));
  readonly chartBars = computed(() => { const sales=this.chartDailySales(), max=Math.max(...sales,1); return sales.map(amount => amount === 0 ? 0 : Math.max(12,Math.round(amount/max*94))); });
  readonly categoryChoices = ['Accessories','Apparel','Home goods','Electronics','Wellness'];
  readonly products = signal<Product[]>(this.readProducts());
  readonly suppliers = signal(this.readStored('northstock-suppliers', [
    { name:'Goodform Goods', category:'Home goods · 18 products', mark:'G', status:'Active', email:'orders@goodform.example' }, { name:'Field & Form', category:'Apparel · 12 products', mark:'F', status:'Active', email:'hello@fieldform.example' },
    { name:'Daylight Supply Co.', category:'Accessories · 9 products', mark:'D', status:'Active', email:'supply@daylight.example' }, { name:'Kin Workshop', category:'Ceramics · 7 products', mark:'K', status:'Pending', email:'studio@kinworkshop.example' },
  ]));
  readonly teamMembers = signal<StoreUser[]>(this.readStored('northstock-team', this.demoUsers));
  readonly purchaseOrders = signal<PurchaseOrder[]>(this.readStored('northstock-purchases', [
    {id:'#PO-208',supplier:'Goodform Goods',productId:4,product:'Desk Planter · Sand',quantity:24,cost:14,created:this.displayDate(this.dateOffset(-2)),status:'Awaiting delivery'},
    {id:'#PO-207',supplier:'Field & Form',productId:3,product:'Linen Market Shirt',quantity:18,cost:31,created:this.displayDate(this.dateOffset(-1)),status:'Received'},
  ]));
  readonly orders = signal<Order[]>(this.readStored('northstock-orders', [
    { id: '#NS-1048', customer: 'Olivia Martin', item: 'Everyday Canvas Tote', date: this.dateOffset(0), total: 48, status: 'Complete' as const },
    { id: '#NS-1047', customer: 'Ethan Brooks', item: 'Ceramic Pour-over Set', date: this.dateOffset(-1), total: 64, status: 'Processing' as const },
    { id: '#NS-1046', customer: 'Mia Thompson', item: 'Linen Market Shirt', date: this.dateOffset(-2), total: 72, status: 'Complete' as const },
    { id: '#NS-1045', customer: 'Noah Williams', item: 'Desk Planter · Sand', date: this.dateOffset(-3), total: 28, status: 'Complete' as const },
    { id: '#NS-1044', customer: 'Ava Chen', item: 'Wireless Desk Lamp', date: this.dateOffset(-4), total: 89, status: 'Processing' as const },
  ]));
  readonly customers = [
    { name:'Olivia Martin', email:'olivia.martin@email.com', initials:'OM', spend:428, tone:'mint' }, { name:'Ethan Brooks', email:'ethan.brooks@email.com', initials:'EB', spend:315, tone:'blue' },
    { name:'Mia Thompson', email:'mia.thompson@email.com', initials:'MT', spend:286, tone:'peach' }, { name:'Noah Williams', email:'noah.williams@email.com', initials:'NW', spend:241, tone:'lilac' },
    { name:'Ava Chen', email:'ava.chen@email.com', initials:'AC', spend:197, tone:'yellow' }, { name:'Liam Garcia', email:'liam.garcia@email.com', initials:'LG', spend:164, tone:'blue' },
  ];
  readonly filteredProducts = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.products().filter(p => (this.categoryFilter() === 'All categories' || p.category === this.categoryFilter()) && (this.stockFilter() === 'all' || (this.stockFilter() === 'low' ? p.stock > 0 && p.stock <= p.reorderAt : p.stock === 0)) && (!q || `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q)));
  });
  readonly categories = computed(() => [...new Set(this.products().map(p => p.category))]);
  readonly lowStock = computed(() => this.products().filter(p => p.stock <= p.reorderAt));
  readonly totalUnits = computed(() => this.products().reduce((sum, p) => sum + p.stock, 0));
  readonly inStockCount = computed(() => this.products().filter(p => p.stock > p.reorderAt).length);
  readonly outOfStockCount = computed(() => this.products().filter(p => p.stock === 0).length);
  readonly availableProducts = computed(() => this.products().filter(p => p.stock > 0));
  readonly selectedSaleProduct = computed(() => this.products().find(p => p.id === this.saleProductId()) ?? this.availableProducts()[0]);
  readonly periodStartDate = computed(() => this.dateOffset(-6,this.reportDate()));
  readonly reportRange = computed(() => `${this.shortDate(this.periodStartDate())} — ${this.shortDate(this.reportDate())}`);
  readonly periodOrders = computed(() => this.orders().filter(order => order.date >= this.periodStartDate() && order.date <= this.reportDate()));
  readonly revenue = computed(() => this.periodOrders().reduce((sum, order) => sum + order.total, 0));
  readonly ordersToday = computed(() => this.orders().filter(order => order.date === this.todayDate).length);
  readonly topProducts = computed(() => [...this.products()].sort((a,b) => b.price * b.stock - a.price * a.stock).slice(0,4));
  readonly isAdmin = computed(() => this.currentUser()?.role === 'admin');
  readonly canManageInventory = computed(() => ['admin','manager','stock'].includes(this.currentUser()?.role ?? ''));
  readonly canReceiveStock = computed(() => ['admin','manager','stock'].includes(this.currentUser()?.role ?? ''));
  readonly canSell = computed(() => ['admin','manager','cashier'].includes(this.currentUser()?.role ?? ''));
  readonly canSeeStoreStats = computed(() => ['admin','manager'].includes(this.currentUser()?.role ?? ''));
  readonly canManageSuppliers = computed(() => ['admin','manager','stock'].includes(this.currentUser()?.role ?? ''));
  readonly pendingPurchases = computed(() => this.purchaseOrders().filter(po => po.status === 'Awaiting delivery'));
  readonly notifications = computed<StoreNotification[]>(() => {
    const read = new Set(this.readNotificationIds());
    const items: Omit<StoreNotification, 'read'>[] = [
      ...this.lowStock().map(product => ({
        id:`stock-${product.id}-${product.stock}`, type:'stock' as const, icon:product.stock === 0 ? '!' : '↥',
        title:product.stock === 0 ? 'Out of stock' : `Low stock: ${product.name}`,
        message:product.stock === 0 ? 'No units remain. New sales for this item are blocked.' : `${product.stock} units remain; reorder point is ${product.reorderAt}.`,
        when:`Inventory · ${product.sku}`, section:'inventory' as StoreSection,
      })),
      ...(this.canManageInventory() ? this.pendingPurchases().map(order => ({
        id:`delivery-${order.id}`, type:'delivery' as const, icon:'⇣', title:'Delivery awaiting receipt',
        message:`${order.supplier} · ${order.quantity} units of ${order.product}.`, when:`Purchase order ${order.id}`, section:'purchasing' as StoreSection,
      })) : []),
      ...(this.canSeeStoreStats() ? this.orders().filter(order => Number(order.id.replace(/\D/g,'')) >= 1049).map(order => ({
        id:`sale-${order.id}`, type:'sale' as const, icon:'↗', title:'New sale recorded',
        message:`${order.id} · ${this.money(order.total)} · ${order.customer}.`, when:this.displayDate(order.date), section:'orders' as StoreSection,
      })) : []),
    ];
    return items.map(item => ({...item, read:read.has(item.id)})).sort((a,b) => Number(a.read)-Number(b.read));
  });
  readonly unreadNotificationCount = computed(() => this.notifications().filter(item => !item.read).length);
  readonly visibleNav = computed(() => this.nav.filter(item => {
    const role=this.currentUser()?.role;
    if (item.id === 'team') return role === 'admin';
    if (item.id === 'purchasing' || item.id === 'suppliers') return ['admin','manager','stock'].includes(role ?? '');
    if (item.id === 'customers' || item.id === 'orders') return ['admin','manager','cashier'].includes(role ?? '');
    return true;
  }));
  readonly sectionTitle = computed(() => this.nav.find(item => item.id === this.section())?.label ?? 'Overview');
  readonly sectionHeading = computed(() => ({ overview:`Good morning, ${this.currentUser()?.name.split(' ')[0] ?? 'there'}`, inventory:'Product inventory', orders:'Orders', customers:'Customers', suppliers:'Suppliers', purchasing:'Purchase orders', team:'Team & access' } as Record<StoreSection,string>)[this.section()]);
  readonly sectionDescription = computed(() => ({ overview:'Here’s what’s happening with your store today.', inventory:'Keep your catalog organized and your shelves stocked.', orders:'Stay on top of every sale, from checkout to fulfillment.', customers:'Get to know the people shopping with you.', suppliers:'Manage the partners behind your product catalog.', purchasing:'Plan deliveries, receive stock, and keep shelves ready.', team:'Give each teammate the access they need to do their work.' } as Record<StoreSection,string>)[this.section()]);
  readonly modalTitle = computed(() => ({product:'Add a product',restock:'Restock product',sale:'Record a sale',purchase:'Create purchase order',invite:'Add teammate',supplier:'Add a supplier'} as Record<StoreModal,string>)[this.modal() ?? 'product']);
  readonly modalDescription = computed(() => ({product:'Add a new item to your product catalog.',restock:'Add units to your current inventory.',sale:'Record a customer purchase and update stock.',purchase:'Place an order with one of your suppliers.',invite:'Create a demo account with a specific store role.',supplier:'Add a supply partner to your store.'} as Record<StoreModal,string>)[this.modal() ?? 'product']);

  selectSection(id: StoreSection): void { if (!this.visibleNav().some(item=>item.id===id)) return; this.section.set(id); this.categoryFilter.set('All categories'); }
  setReportDate(value:string):void { if(value && value<=this.todayDate)this.reportDate.set(value); }
  setStockFilter(value:string):void { if(['all','low','out'].includes(value))this.stockFilter.set(value as 'all'|'low'|'out'); }
  reviewStockList():void { this.categoryFilter.set('All categories'); this.stockFilter.set('low'); this.query.set(''); this.selectSection('inventory'); }
  todayLabel():string { return new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(this.parseLocalDate(this.todayDate)).toUpperCase(); }
  currentYear():number { return this.parseLocalDate(this.todayDate).getFullYear(); }
  displayDate(value:string):string { return new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(this.parseLocalDate(value)); }
  private shortDate(value:string):string { return new Intl.DateTimeFormat('en-US',{month:'short',day:'2-digit'}).format(this.parseLocalDate(value)).toUpperCase(); }
  private localDate():string { const date=new Date(); return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
  private parseLocalDate(value:string):Date { const [year,month,day]=value.split('-').map(Number); return new Date(year,month-1,day,12); }
  private dateOffset(days:number,from=this.todayDate):string { const date=this.parseLocalDate(from); date.setDate(date.getDate()+days); return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
  toggleNotifications():void { this.notificationOpen.update(open=>!open); }
  openNotification(item:StoreNotification):void { this.setNotificationRead(item.id); this.notificationOpen.set(false); this.selectSection(item.section); }
  updateOrderStatus(id:string,value:string):void { if(!this.canSell() || !['Processing','Complete'].includes(value))return; this.orders.update(items=>items.map(order=>order.id===id?{...order,status:value as Order['status']}:order)); this.persistOrders(); this.notify(`${id} marked ${value.toLowerCase()}.`); }
  markAllNotificationsRead():void { this.readNotificationIds.set([...new Set([...this.readNotificationIds(),...this.notifications().map(item=>item.id)])]); this.persistReadNotifications(); }
  private setNotificationRead(id:string):void { if(this.readNotificationIds().includes(id))return; this.readNotificationIds.update(items=>[...items,id]); this.persistReadNotifications(); }
  signIn(): void {
    const user=this.teamMembers().find(item=>item.email.toLowerCase()===this.authEmail().trim().toLowerCase() && item.password===this.authPassword());
    if(!user){this.authError.set('That email and password do not match a demo account.');return;}
    this.setSession(user);
  }
  quickSignIn(user:StoreUser):void { this.authEmail.set(user.email); this.authPassword.set(user.password); this.setSession(user); }
  logout():void { this.currentUser.set(null); this.section.set('overview'); try{localStorage.removeItem('northstock-session');}catch{/* session ends in memory */} }
  roleLabel(role:StoreRole):string { return ({admin:'Admin',manager:'Manager',cashier:'Cashier',stock:'Stock clerk'} as Record<StoreRole,string>)[role]; }
  roleScope(role:StoreRole):string { return ({admin:'Full store access',manager:'Inventory, sales, suppliers, reports',cashier:'Checkout, orders, customers, stock view',stock:'Inventory, receiving, suppliers'} as Record<StoreRole,string>)[role]; }
  initials(name:string):string { return name.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]?.toUpperCase() ?? '').join(''); }
  setInviteRole(value:string):void { if(['manager','cashier','stock'].includes(value))this.inviteRole.set(value as StoreRole); }
  toggleTheme(): void { this.lightTheme.update(value => !value); }
  toNumber(value: string): number { return Number(value); }
  money(value: number): string { return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value); }
  stockLabel(product: Product): string { return product.stock === 0 ? 'Out of stock' : product.stock <= product.reorderAt ? 'Low stock' : 'In stock'; }
  stockClass(product: Product): string { return product.stock === 0 ? 'out' : product.stock <= product.reorderAt ? 'low' : 'good'; }
  stockPercent(kind: 'ok'|'low'|'out'): number { const total = this.products().length || 1; return Math.max(4, ((kind === 'ok' ? this.inStockCount() : kind === 'low' ? this.lowStock().length - this.outOfStockCount() : this.outOfStockCount()) / total) * 100); }
  openProductForm(): void { if(!this.canManageInventory())return; this.formName.set(''); this.formSku.set(''); this.formError.set(''); this.formStock.set(25); this.modal.set('product'); }
  openRestock(product: Product): void { if(!this.canReceiveStock())return; this.selectedProduct.set(product); this.formStock.set(10); this.formError.set(''); this.modal.set('restock'); }
  restockProduct(id: number): void { const product=this.products().find(item=>item.id===id); if(product)this.openRestock(product); }
  openSale(): void { if(!this.canSell())return; const first = this.availableProducts()[0]; this.saleProductId.set(first?.id ?? 0); this.saleQuantity.set(1); this.saleCustomer.set('Walk-in customer'); this.formError.set(''); this.modal.set('sale'); }
  closeModal(): void { this.modal.set(null); this.formError.set(''); }
  saveProduct(): void {
    if(!this.canManageInventory())return;
    const name = this.formName().trim(), sku = this.formSku().trim().toUpperCase();
    if (!name || !sku || this.formPrice() <= 0 || this.formStock() < 0) { this.formError.set('Enter a product name, SKU, valid price, and stock quantity.'); return; }
    if (this.products().some(p => p.sku.toLowerCase() === sku.toLowerCase())) { this.formError.set('That SKU is already in your catalog.'); return; }
    const marks: Record<string,string> = { Accessories:'✳', Apparel:'◌', 'Home goods':'⌂', Electronics:'⌁', Wellness:'✦' };
    const colors: Record<string,string> = { Accessories:'thumb-lilac', Apparel:'thumb-peach', 'Home goods':'thumb-sand', Electronics:'thumb-blue', Wellness:'thumb-mint' };
    this.products.update(items => [{ id:Date.now(), name, sku, category:this.formCategory(), stock:Math.floor(this.formStock()), reorderAt:8, price:this.formPrice(), mark:marks[this.formCategory()] ?? '✳', color:colors[this.formCategory()] ?? 'thumb-mint' }, ...items]);
    this.persistProducts(); this.closeModal(); this.notify(`${name} was added to your inventory.`);
  }
  saveRestock(): void { if(!this.canReceiveStock())return; const product=this.selectedProduct(), amount=Math.floor(this.formStock()); if(!product || amount < 1){ this.formError.set('Enter a quantity of at least 1.'); return; } this.products.update(items => items.map(p=>p.id===product.id?{...p,stock:p.stock+amount}:p)); this.persistProducts(); this.closeModal(); this.notify(`${product.name} restocked by ${amount} units.`); }
  saveSale(): void {
    if(!this.canSell())return;
    const customer=this.saleCustomer().trim(), product=this.selectedSaleProduct(), quantity=Math.floor(this.saleQuantity());
    if(!customer || !product){this.formError.set('Choose a customer and an available product.');return;}
    if(quantity < 1 || quantity > product.stock){this.formError.set(`Quantity must be between 1 and ${product.stock}.`);return;}
    this.products.update(items=>items.map(p=>p.id===product.id?{...p,stock:p.stock-quantity}:p)); this.persistProducts();
    const order:Order={id:`#NS-${1049+this.orders().length-5}`,customer,item:quantity===1?product.name:`${product.name} × ${quantity}`,date:this.todayDate,total:product.price*quantity,status:'Complete'};
    this.orders.update(items=>[order,...items]); this.persistOrders(); this.closeModal(); this.notify(`Sale recorded for ${this.money(order.total)}.`);
  }
  openPurchaseForm():void { if(!this.canReceiveStock())return; const first=this.products()[0]; this.purchaseSupplier.set(this.suppliers()[0]?.name ?? ''); this.purchaseProductId.set(first?.id ?? 0); this.purchaseQuantity.set(12); this.purchaseCost.set(first?.price ?? 12); this.formError.set(''); this.modal.set('purchase'); }
  savePurchase():void {
    if(!this.canReceiveStock())return;
    const product=this.products().find(item=>item.id===this.purchaseProductId()), quantity=Math.floor(this.purchaseQuantity());
    if(!this.purchaseSupplier() || !product || quantity<1 || this.purchaseCost()<=0){this.formError.set('Choose a supplier and product, then enter valid quantities and cost.');return;}
    const po:PurchaseOrder={id:`#PO-${209+this.purchaseOrders().length-2}`,supplier:this.purchaseSupplier(),productId:product.id,product:product.name,quantity,cost:this.purchaseCost(),created:this.displayDate(this.todayDate),status:'Awaiting delivery'};
    this.purchaseOrders.update(items=>[po,...items]); this.persistPurchases(); this.closeModal(); this.notify(`${po.id} placed with ${po.supplier}.`);
  }
  receivePurchase(po:PurchaseOrder):void {
    if(!this.canReceiveStock() || po.status!=='Awaiting delivery')return;
    this.products.update(items=>items.map(product=>product.id===po.productId?{...product,stock:product.stock+po.quantity}:product));
    this.purchaseOrders.update(items=>items.map(item=>item.id===po.id?{...item,status:'Received'}:item));
    this.persistProducts(); this.persistPurchases(); this.notify(`${po.quantity} units of ${po.product} received and added to stock.`);
  }
  openInviteForm():void { if(!this.isAdmin())return; this.inviteName.set(''); this.inviteEmail.set(''); this.invitePassword.set(''); this.inviteRole.set('cashier'); this.formError.set(''); this.modal.set('invite'); }
  saveInvite():void {
    if(!this.isAdmin())return;
    const name=this.inviteName().trim(),email=this.inviteEmail().trim().toLowerCase(),password=this.invitePassword().trim();
    if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length<6){this.formError.set('Enter a name, valid email, and a password of at least 6 characters.');return;}
    if(this.teamMembers().some(user=>user.email.toLowerCase()===email)){this.formError.set('A team account with that email already exists.');return;}
    const user:StoreUser={id:`u-${Date.now()}`,name,email,password,role:this.inviteRole()}; this.teamMembers.update(users=>[...users,user]); this.persistTeam(); this.closeModal(); this.notify(`${name} can now sign in as ${this.roleLabel(user.role)}.`);
  }
  openSupplierForm():void { if(!this.canManageSuppliers())return; this.supplierName.set('');this.supplierCategory.set('');this.supplierEmail.set('');this.formError.set('');this.modal.set('supplier'); }
  saveSupplier():void {
    if(!this.canManageSuppliers())return;
    const name=this.supplierName().trim(),category=this.supplierCategory().trim(),email=this.supplierEmail().trim();
    if(!name || !category || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){this.formError.set('Enter the supplier name, product category, and a valid contact email.');return;}
    if(this.suppliers().some(item=>item.name.toLowerCase()===name.toLowerCase())){this.formError.set('That supplier is already on your list.');return;}
    const supplier={name,category:`${category} · new supplier`,mark:name[0].toUpperCase(),status:'Active',email};this.suppliers.update(items=>[supplier,...items]);
    try{localStorage.setItem('northstock-suppliers',JSON.stringify(this.suppliers()));}catch{/* keep in memory */} this.closeModal();this.notify(`${name} added to suppliers.`);
  }
  downloadInventory(): void {
    if(!this.canManageInventory())return;
    const csv=['Name,SKU,Category,Price,Stock,Reorder at',...this.products().map(p=>`"${p.name}",${p.sku},${p.category},${p.price},${p.stock},${p.reorderAt}`)].join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); const link=document.createElement('a'); link.href=url; link.download='northstock-inventory.csv'; link.click(); URL.revokeObjectURL(url); this.notify('Inventory CSV exported.');
  }
  downloadCustomers():void {
    const escape=(value:string)=>`"${value.replace(/"/g,'""')}"`;
    const csv=['Name,Email,Lifetime spend',...this.customers.map(customer=>`${escape(customer.name)},${escape(customer.email)},${customer.spend}`)].join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const link=document.createElement('a');link.href=url;link.download='northstock-customers.csv';link.click();URL.revokeObjectURL(url);this.notify('Customer CSV downloaded.');
  }
  private setSession(user:StoreUser):void { this.currentUser.set(user);this.authError.set('');this.section.set('overview');try{localStorage.setItem('northstock-session',JSON.stringify({id:user.id,name:user.name,email:user.email,role:user.role}));}catch{/* session lasts until reload */} }
  private readSession():StoreUser|null { try{const value=localStorage.getItem('northstock-session');if(!value)return null;const session=JSON.parse(value) as Partial<StoreUser>;const user=[...this.demoUsers,...this.readStored('northstock-team',[])].find(item=>item.id===session.id || item.email===session.email);return user && session.role===user.role?user:null;}catch{return null;} }
  private readStored<T>(key:string,fallback:T):T { try{const value=localStorage.getItem(key);return value?JSON.parse(value) as T:fallback;}catch{return fallback;} }
  private persistTeam():void { try{localStorage.setItem('northstock-team',JSON.stringify(this.teamMembers()));}catch{/* keep in memory */} }
  private persistPurchases():void { try{localStorage.setItem('northstock-purchases',JSON.stringify(this.purchaseOrders()));}catch{/* keep in memory */} }
  private persistOrders():void { try{localStorage.setItem('northstock-orders',JSON.stringify(this.orders()));}catch{/* keep in memory */} }
  private persistReadNotifications():void { try{localStorage.setItem('northstock-read-notifications',JSON.stringify(this.readNotificationIds()));}catch{/* keep in memory */} }
  private notify(message:string):void { this.toast.set(message); setTimeout(()=>{if(this.toast()===message)this.toast.set('');},3000); }
  private persistProducts():void { try{localStorage.setItem('northstock-products',JSON.stringify(this.products()));}catch{/* keep in memory */} }
  private readProducts():Product[] {
    const seed:Product[]=[
      {id:1,name:'Everyday Canvas Tote',sku:'ACC-014',category:'Accessories',stock:42,reorderAt:12,price:24,mark:'✳',color:'thumb-lilac'},
      {id:2,name:'Ceramic Pour-over Set',sku:'HOM-008',category:'Home goods',stock:8,reorderAt:10,price:64,mark:'◒',color:'thumb-sand'},
      {id:3,name:'Linen Market Shirt',sku:'APP-021',category:'Apparel',stock:27,reorderAt:8,price:72,mark:'◌',color:'thumb-peach'},
      {id:4,name:'Desk Planter · Sand',sku:'HOM-011',category:'Home goods',stock:3,reorderAt:8,price:28,mark:'♧',color:'thumb-mint'},
      {id:5,name:'Wireless Desk Lamp',sku:'ELC-005',category:'Electronics',stock:16,reorderAt:6,price:89,mark:'☼',color:'thumb-blue'},
      {id:6,name:'Botanical Hand Balm',sku:'WEL-017',category:'Wellness',stock:0,reorderAt:10,price:18,mark:'✦',color:'thumb-peach'},
      {id:7,name:'Ribbed Everyday Socks',sku:'APP-032',category:'Apparel',stock:58,reorderAt:15,price:16,mark:'◌',color:'thumb-blue'},
    ];
    try { const value=localStorage.getItem('northstock-products'); if(value){const parsed=JSON.parse(value) as Product[]; if(Array.isArray(parsed))return parsed;} } catch {/* use demo catalog */}
    return seed;
  }
}
