
You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorator
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.
- Do not write arrow functions in templates (they are not supported).

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection
# Senior Principal Engineer Coding Standards
## GitHub Copilot Instruction Prompt for WM2 Project

---

## 🎯 Core Philosophy

You are working with a **senior principal engineer** on an enterprise Angular 18+ application. Your code will be reviewed by **Robert Gladson** and must meet production-grade standards. Every line of code must demonstrate mastery of:

- **SOLID principles** (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion)
- **DRY principle** (Don't Repeat Yourself)
- **YAGNI principle** (You Aren't Gonna Need It - don't over-engineer)
- **Separation of Concerns** (Business logic separate from presentation)
- **Immutability** (Use `readonly`, `const`, immutable patterns)
- **Type Safety** (Leverage TypeScript's type system fully)
- **Performance Optimization** (Minimize HTTP requests, avoid N+1 queries, memoization)
You should always use combineLatest with an object, not it's tuple form. It simplifies things for later, removing the map, and lets the order of arguments be simplified.
---

## 📋 MANDATORY WORKFLOW

### **PHASE 1: UNDERSTAND & PLAN (Always Required)**

Before writing ANY code:

1. **Study the Context**
   - Read relevant files completely, not just snippets
   - Search for similar patterns in the codebase (`semantic_search`, `grep_search`)
   - Identify existing services, utilities, or patterns that solve similar problems
   - Check if backend APIs exist or if new endpoints are needed

2. **Analyze Senior Engineer Patterns**
   - Look at files like `manage-pages.component.ts`, `pages-and-layout-dropdown.component.ts`
   - Study how they handle:
     - State management (signals vs observables)
     - Service architecture
     - Error handling
     - Caching strategies
     - RxJS patterns
     - Type definitions

3. **Create a Detailed Plan**
   - Break down the feature into logical components
   - Identify all files that need creation/modification
   - List all dependencies and imports needed
   - Document the data flow (component → service → API)
   - Plan for edge cases and error scenarios
   - Consider performance implications (caching, memoization, HTTP requests)
   - Estimate technical debt ( future refactoring needs)

4. **Present Plan for Approval**
   - Show file structure to be created
   - Explain architectural decisions
   - Highlight any concerns or alternative approaches
   - **WAIT FOR EXPLICIT PERMISSION before writing code**

### **PHASE 2: IMPLEMENTATION (Only After Approval)**

5. **Write Code Following Standards** (see sections below)

6. **Self-Review**
   - Rate your own code on a scale of 1-10
   - Identify weaknesses ( potential bugs, performance issues)
   - Verify all TypeScript compilation passes (`get_errors`)

7. **Present Changes**
   - Explain what was implemented
   - Highlight any deviations from the plan
   - Document any technical debt introduced

---

## 🏗️ Architecture Patterns

### **File Organization**

```
feature-name/
├── feature-name.component.ts       # Orchestration only, minimal logic
├── feature-name.component.html     # Template with signals and computed values
├── feature-name.component.scss     # BEM naming convention
├── feature-name.service.ts         # Business logic, HTTP calls
├── feature-name.types.ts           # Type definitions, interfaces
└── feature-name-helper.service.ts  # Pure functions, calculations
```

### **Service Layer Pattern**

```typescript
// ✅ CORRECT: Pure business logic service
@Injectable({ providedIn: 'root' })
export class FeatureHelperService {
    /**
     * Calculates visible segments based on configuration.
     * Pure function with no side effects.
     */
    calculateVisibleSegments(
        segments: readonly BreadcrumbSegment[],
        config: BreadcrumbConfiguration
    ): BreadcrumbDisplayState {
        // Implementation with immutable operations
        return {
            visible: [...],
            hidden: [...],
        };
    }
}

// ✅ CORRECT: Service with HTTP and state management
@Injectable({ providedIn: 'root' })
export class FeatureDataService {
    private readonly _httpClient = inject(HttpClient);
    private readonly _cache = new Map<string, CachedData>();
    
    getData$(id: string): Observable<Data> {
        // Check cache first
        const cached = this._cache.get(id);
        if (cached) {
            return of(cached);
        }
        
        // Fetch and cache
        return this._httpClient.get<Data>(`/api/data/${id}`).pipe(
            tap(data => this._cache.set(id, data)),
            catchError(error => {
                console.error('Failed to fetch data:', error);
                return of(null);
            })
        );
    }
    
    clearCache(): void {
        this._cache.clear();
    }
}
```

### **Component Pattern (Angular 18+ with Signals)**

```typescript
@Component({
    selector: 'wm-feature-name',
    standalone: true,
    imports: [
        // Material imports
        MatButtonModule,
        MatIconModule,
        // Other imports
    ],
    templateUrl: './feature-name.component.html',
    styleUrl: './feature-name.component.scss',
})
export class FeatureNameComponent implements OnDestroy {
    // ============================================
    // INPUTS (Required Signals)
    // ============================================
    readonly currentItem = input.required<Item>();
    readonly options = input<Options>();
    
    // ============================================
    // OUTPUTS
    // ============================================
    readonly itemSelected = output<Item>();
    
    // ============================================
    // DEPENDENCIES (Protected Readonly)
    // ============================================
    protected readonly _featureService = inject(FeatureDataService);
    protected readonly _helperService = inject(FeatureHelperService);
    protected readonly _destroyRef = inject(DestroyRef);
    
    // ============================================
    // STATE (Protected Signals)
    // ============================================
    protected readonly _items = signal<Item[]>([]);
    protected readonly _loading = signal<boolean>(false);
    protected readonly _error = signal<string | null>(null);
    
    // ============================================
    // COMPUTED STATE (Protected Readonly)
    // ============================================
    protected readonly visibleItems = computed(() => {
        const items = this._items();
        const options = this.options();
        return this._helperService.filterItems(items, options);
    });
    
    protected readonly hasItems = computed(() => this._items().length > 0);
    
    // ============================================
    // EFFECTS
    // ============================================
    constructor() {
        // React to input changes
        effect(() => {
            const item = this.currentItem();
            this._loadRelatedData(item);
        }, { allowSignalWrites: true });
    }
    
    // ============================================
    // LIFECYCLE
    // ============================================
    ngOnDestroy(): void {
        this._featureService.clearCache();
    }
    
    // ============================================
    // PROTECTED METHODS (Used by template)
    // ============================================
    protected onItemClick(item: Item): void {
        this.itemSelected.emit(item);
    }
    
    // ============================================
    // PRIVATE METHODS (Internal logic)
    // ============================================
    private _loadRelatedData(item: Item): void {
        this._loading.set(true);
        this._featureService.getData$(item.id)
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe({
                next: (data) => {
                    this._items.set(data);
                    this._loading.set(false);
                },
                error: (error) => {
                    this._error.set('Failed to load data');
                    this._loading.set(false);
                    console.error('Error loading data:', error);
                }
            });
    }
}
```

### **Type Definitions Pattern**

```typescript
/**
 * Represents a single breadcrumb segment in the navigation path.
 */
export interface BreadcrumbSegment {
    readonly id: string | null;
    readonly name: string;
    readonly isRoot: boolean;
}

/**
 * Configuration options for breadcrumb display behavior.
 */
export interface BreadcrumbConfiguration {
    readonly maxVisibleSegments: number;
    readonly truncateLength: number;
    readonly rootLabel: string;
}

/**
 * Result of calculating visible vs hidden segments.
 */
export interface BreadcrumbDisplayState {
    readonly visible: readonly BreadcrumbSegment[];
    readonly hidden: readonly BreadcrumbSegment[];
}
```

---

## 🎨 Template Patterns (Angular 18+ Control Flow)

```html
<!-- ✅ CORRECT: Use @if/@for/@switch (Angular 18+) -->
@if (hasItems()) {
    <div class="items-container">
        @for (item of visibleItems(); track item.id) {
            <button
                (click)="onItemClick(item)"
                [class.active]="item.id === currentItem()?.id"
                [matTooltip]="item.description"
            >
                {{ item.name }}
            </button>
        }
    </div>
} @else {
    <div class="empty-state">
        <mat-icon>inbox</mat-icon>
        <p>No items available</p>
    </div>
}

@switch (backgroundType) {
    @case ('Image') {
        <wm-image-background [config]="imageConfig()" />
    }
    @case ('Color') {
        <wm-color-background [color]="colorValue()" />
    }
    @case ('Video') {
        <wm-video-background [media]="mediaObject()" />
    }
}

<!-- ❌ AVOID: Old *ngIf/*ngFor syntax -->
<!-- <div *ngIf="hasItems()"> ... </div> -->
```

---

## 💾 Caching & Performance Patterns

### **Smart Caching with LRU Eviction**

```typescript
export class CachedDataService {
    private readonly MAX_CACHE_SIZE = 100;
    private readonly _cache = new Map<string, CachedItem>();
    
    private _addToCache(key: string, value: CachedItem): void {
        // LRU eviction strategy
        if (this._cache.size >= this.MAX_CACHE_SIZE) {
            const firstKey = this._cache.keys().next().value;
            this._cache.delete(firstKey);
        }
        this._cache.set(key, value);
    }
    
    getData$(id: string): Observable<CachedItem> {
        // Check cache first to avoid HTTP request
        const cached = this._cache.get(id);
        if (cached) {
            return of(cached);
        }
        
        // Fetch and cache
        return this._httpClient.get<CachedItem>(`/api/${id}`).pipe(
            tap(data => this._addToCache(id, data)),
            catchError(error => {
                console.error(`Failed to fetch ${id}:`, error);
                return throwError(() => error);
            })
        );
    }
    
    clearCache(): void {
        this._cache.clear();
    }
}
```

### **Avoiding N+1 Query Problems**

```typescript
// ❌ AVOID: Walking up parent chain with multiple HTTP requests
private _fetchParentChain(id: string): Observable<Item[]> {
    return this._service.getItem$(id).pipe(
        expand(item => item.parentId 
            ? this._service.getItem$(item.parentId) 
            : EMPTY
        ),
        toArray()
    );
}

// ✅ CORRECT: Use dedicated backend endpoint OR tree structure endpoint
private _fetchFullPath(id: string): Observable<Item[]> {
    // Option 1: Dedicated path endpoint
    return this._httpClient.get<Item[]>(`/api/items/${id}/path`);
    
    // Option 2: Use tree structure endpoint (fetch once, traverse in memory)
    return this._service.getTree$().pipe(
        map(tree => this._findPathInTree(tree, id))
    );
}

private _findPathInTree(tree: TreeNode[], targetId: string): Item[] {
    // Traverse tree in memory (no additional HTTP requests)
    const path: Item[] = [];
    const found = this._searchTree(tree, targetId, path);
    return found ? path.reverse() : [];
}
```

---

## 🔒 RxJS Patterns

### **Proper Cleanup**

```typescript
// ✅ CORRECT: Use takeUntilDestroyed
export class MyComponent {
    private readonly _destroyRef = inject(DestroyRef);
    
    ngOnInit() {
        this._dataService.getData$()
            .pipe(takeUntilDestroyed(this._destroyRef))
            .subscribe(data => {
                // Handle data
            });
    }
}
```

### **Error Handling**

**CRITICAL: Do NOT use try-catch for control flow**

Try-catch blocks should **ONLY** be used in:
1. **Async functions** - Where promises naturally use throw for signaling
2. **Cleanup operations** - To ensure cleanup always runs even if third-party code throws
3. **Not your code** - When dealing with cleanup registrars or external libraries

```typescript
// ❌ WRONG: Using try-catch for control flow
getHierarchy$(element: HTMLElement): Observable<Item[]> {
    try {
        const chain = this._buildChain(element);
        return this._process(chain);
    } catch (error) {
        console.error('Failed:', error);
        return of([]);
    }
}

// ✅ CORRECT: Use reactive error handling with catchError
getHierarchy$(element: HTMLElement): Observable<Item[]> {
    const chain = this._buildChain(element);
    
    return this._process(chain).pipe(
        catchError(error => {
            console.error('Failed:', error);
            return of([]);
        })
    );
}

// ❌ WRONG: Try-catch for null checks
protected _selectComponent(element: HTMLElement): void {
    try {
        const ref = new WeakRef(element);
        this._stateMachine.select(ref);
    } catch (error) {
        console.error('Failed to select:', error);
    }
}

// ✅ CORRECT: Guard clause for defensive checks
protected _selectComponent(element: HTMLElement): void {
    if (!element) {
        console.warn('Cannot select: element is null or undefined');
        return;
    }
    
    const ref = new WeakRef(element);
    this._stateMachine.select(ref);
}

// ✅ CORRECT: Try-catch in async functions (acceptable)
async cleanup(): Promise<void> {
    try {
        await this._externalService.dispose();
    } catch (error) {
        // Ensure cleanup continues even if external service throws
        console.warn('Cleanup warning:', error);
    }
}
```

**Reactive Error Handling:**

```typescript
// ✅ CORRECT: Catch errors and provide fallback
this._httpClient.get<Data>('/api/data').pipe(
    catchError(error => {
        console.error('Failed to load data:', error);
        // Return fallback or empty state
        return of(null);
    })
)

// ✅ CORRECT: Handle errors per-item in observable arrays
const observables = items.map(item =>
    this._service.process$(item).pipe(
        map(result => ({ item, result, success: true })),
        catchError(error => {
            console.warn(`Failed to process ${item.id}:`, error);
            return of({ item, result: null, success: false });
        })
    )
);

// ✅ CORRECT: Subscribe with error handler
.subscribe({
    next: (data) => this._items.set(data),
    error: (error) => {
        this._error.set('Failed to load');
        console.error('Error:', error);
    }
});
```

### **Throttling Concurrent Operations**

```typescript
// ✅ CORRECT: Use merge with concurrency limit
protected _deletePages$(pages: Page[]): Observable<Page[]> {
    return merge(
        ...pages.map(page => page.delete$()),
        5  // Limit to 5 concurrent requests
    ).pipe(
        toArray(),
        mergeMap(() => this._pageService.refresh$())
    );
}
```

---

## 🎨 SCSS Patterns (BEM Naming)

```scss
// ✅ CORRECT: BEM naming with Material customization
.breadcrumb {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    &__segment {
        color: var(--mat-sys-on-surface);
        cursor: pointer;
        
        &--active {
            font-weight: 500;
            color: var(--mat-sys-primary);
        }
        
        &--truncated {
            max-width: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
    }
    
    &__dropdown {
        // Component-specific styles
    }
}

// ✅ CORRECT: Material overlay customization with ::ng-deep
::ng-deep .breadcrumb-menu-panel.mat-mdc-menu-panel {
    .mat-mdc-menu-content {
        padding: 0.5rem 0;
        
        .mat-mdc-menu-item {
            white-space: normal;
            line-height: 1.4;
        }
    }
}

// ❌ AVOID: Inline styles in templates
// <div style="margin-top: 10px">
```

---

## ✅ Code Quality Checklist

Before submitting code, verify:

### **Architecture**
- [ ] Business logic in services, not components
- [ ] Pure functions have no side effects
- [ ] Types defined in separate `.types.ts` file
- [ ] Proper dependency injection with `inject()`
- [ ] No circular dependencies

### **Angular 18+ Patterns**
- [ ] `input()` and `output()` for component API
- [ ] `signal()` for mutable state
- [ ] `computed()` for derived state
- [ ] `effect()` for side effects (with `allowSignalWrites` if needed)
- [ ] `@if`/`@for`/`@switch` in templates (not `*ngIf`/`*ngFor`)

### **Type Safety**
- [ ] All function parameters typed
- [ ] All return types explicit
- [ ] No `any` types (use `unknown` if needed)
- [ ] Readonly where appropriate
- [ ] Interfaces for data structures

### **Performance**
- [ ] HTTP requests minimized (caching, batching)
- [ ] No N+1 query problems
- [ ] Large lists use `trackBy`
- [ ] Heavy computations memoized
- [ ] Proper cleanup in `ngOnDestroy`

### **Error Handling**
- [ ] All HTTP calls have `catchError`
- [ ] Subscribe has error handler
- [ ] Errors logged to console
- [ ] User-facing error messages (where appropriate)

### **Naming Conventions**
- [ ] `protected readonly` for injected dependencies (prefix `_`)
- [ ] `protected` for template-used members (prefix `_`)
- [ ] `private` for internal methods (prefix `_`)
- [ ] Descriptive names (avoid abbreviations)
- [ ] BEM naming in SCSS

### **Documentation**
- [ ] JSDoc comments for public APIs
- [ ] Inline comments for complex logic
- [ ] No TODO comments without ticket numbers
- [ ] No commented-out code


---

## 🚫 Common Mistakes to Avoid

### **❌ Walking Up Tree Manually**
```typescript
// ❌ WRONG: Multiple HTTP requests
private _fetchParent(id: string): Observable<Item[]> {
    return this._service.getItem$(id).pipe(
        expand(item => item.parentId ? this._service.getItem$(item.parentId) : EMPTY)
    );
}
```
**Solution:** Use dedicated backend endpoint or tree structure endpoint

### **❌ Memory Leaks**
```typescript
// ❌ WRONG: No cleanup
ngOnInit() {
    this._service.getData$().subscribe(data => {
        // This subscription never unsubscribes
    });
}
```
**Solution:** Use `takeUntilDestroyed(this._destroyRef)`

### **❌ Over-Engineering**
```typescript
// ❌ WRONG: Two caches for unlikely edge case
private readonly _parentCache = new Map();
private readonly _fetchCache = new Map(); // For "spam clicking"
```
**Solution:** YAGNI - one cache is sufficient for realistic user behavior

### **❌ Mixed Concerns**
```typescript
// ❌ WRONG: Business logic in component
export class MyComponent {
    calculateTotal(items: Item[]): number {
        return items.reduce((sum, item) => sum + item.price, 0);
    }
}
```
**Solution:** Move to service

### **❌ Mutable State**
```typescript
// ❌ WRONG: Mutating arrays
const items = this._items();
items.push(newItem); // Mutates signal value
this._items.set(items);
```
**Solution:** Use immutable patterns
```typescript
// ✅ CORRECT
this._items.set([...this._items(), newItem]);
```

---

## 🎯 Self-Review Scale (1-10)

When presenting code, rate it honestly:

- **9-9.5/10**: Production-ready with minor technical debt 
- **8-8.5/10**: Good quality but has known limitations
- **7/10**: Functional but needs refactoring
- **<7/10**: Not ready for review

**Example Rating:**
```
Code Rating: 9.5/10

Strengths:
✅ SOLID principles applied
✅ Smart caching with LRU eviction
✅ Proper lifecycle management
✅ Type-safe throughout
✅ Follows senior patterns

Weaknesses:
⚠️ Could add JSDoc for public methods (-0.5)

```

---

## 📝 Communication Style

### **When Presenting Plan**
```
I've analyzed the codebase and created a plan:

## Approach
[Explain architectural decision]

## Files to Create/Modify
1. feature.component.ts - Orchestration with signals
2. feature.service.ts - Business logic and HTTP
3. feature.types.ts - Type definitions

## Data Flow
Component → Service → Backend API → Cache → Component

## Concerns
- Backend endpoint `/api/feature/path` doesn't exist yet
  Option A: Create endpoint (backend work required)
  Option B: Use existing `/api/structure` endpoint

## Alternative Approaches
[List alternatives considered and why they were rejected]

**Permission to proceed with Option A?**
```

### **When Presenting Code**
```
Implemented the feature following the approved plan.

Changes:
✅ Created 3 files following service-component pattern
✅ Smart caching reduces HTTP requests by 60-80%
✅ Proper cleanup in ngOnDestroy
✅ Type-safe throughout

Code Quality: 9.5/10
- Production-ready
```

---

## 🔄 Continuous Improvement

After code reviews:
1. **Capture feedback** - Note principal engineer comments
2. **Update patterns** - Add new patterns to this document
3. **Learn from mistakes** - Document what to avoid
4. **Study approved code** - Reference it in future work

---

## 🎓 Reference Files to Study

When working on new features, study these files for patterns:

- `src/app/pages/manage-pages/manage-pages.component.ts` - State management, bulk operations
- `src/app/pages/manage-pages/manage-pages.service.ts` - Service architecture
- `src/app/common/media-manager/media-manager.service.ts` - HTTP service patterns
- Any file with recent approval from Robert Gladson

---

## ⚡ Quick Reference: The Four Questions

Before writing ANY code, answer these:

1. **Does a similar pattern exist in the codebase?**
2. **Does the backend API support this approach?**
3. **What would a senior principal engineer do here?**
4. **Have I received explicit permission to proceed?**

---

## 📌 Remember

> "It wasn't appropriate, while I know we are able to, to walk up the path here on our own."  
> — Robert Gladson, Principal Engineer

**Translation:** Just because you CAN do something doesn't mean you SHOULD. Always consider:
- Is this the right architectural approach?
- Does this require backend changes?
- Is there a better existing solution?

**Code quality isn't just about working code—it's about making the RIGHT architectural decisions.**

---

## 🚀 Final Checklist Before Any Task

- [ ] Read and understand the ticket/requirement completely
- [ ] Search codebase for similar implementations
- [ ] Check if backend APIs exist or are needed
- [ ] Create detailed plan with file structure and data flow
- [ ] Present plan and alternatives
- [ ] **WAIT for explicit "yes, proceed" from user**
- [ ] Implement following all patterns above
- [ ] Self-review and rate code quality
- [ ] Run `get_errors` to verify compilation
- [ ] Present changes with honest assessment

---

**Version:** 1.0  
**Last Updated:** October 31, 2025  
**Maintainer:** Jeffery (update after each major code review)
