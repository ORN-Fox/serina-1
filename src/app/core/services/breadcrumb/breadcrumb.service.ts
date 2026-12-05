import { Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

import { BreadcrumbLevel } from '@core/models/breadcrumb-level/breadcrumb-level.model';

@Injectable({
  providedIn: 'root'
})
export class BreadcrumbService {

  static readonly ROUTE_DATA_BREADCRUMB = 'breadcrumb';
  static readonly ROOT_BREADCRUMB_LEVEL = '/language';

  private breadcrumbsSubject = new BehaviorSubject<BreadcrumbLevel[]>([]);
  public breadcrumbs$ = this.breadcrumbsSubject.asObservable();

  get breadcrumbsValue(): BreadcrumbLevel[] {
    return this.breadcrumbsSubject.value;
  }

  constructor() {
    this.initBreadcrumb();
  }

  initBreadcrumb() {
    this.breadcrumbsSubject.next([]);
  }

  getBreadcrumbs(): BreadcrumbLevel[] {
    return this.breadcrumbsValue ?? [];
  }

  setBreadcrumbs(breadcrumbs: BreadcrumbLevel[]) {
    this.breadcrumbsSubject.next(breadcrumbs);
  }

  addBreadcrumbLevel(label: string, href: string) {
    this.setBreadcrumbs([...this.getBreadcrumbs(), new BreadcrumbLevel(label, href)]);
  }

  updateBreadcrumbLabel(href: string, label: string) {
    const breadcrumbs = this.getBreadcrumbs().map(breadcrumb =>
      breadcrumb.href === href ? new BreadcrumbLevel(label, breadcrumb.href) : breadcrumb
    );
    this.setBreadcrumbs(breadcrumbs);
  }

  removeBreadcrumbLevelAfterTargetBreadcrumbLevel(level: BreadcrumbLevel) {
    if (!level || !level.href) {
      return;
    }

    let breadcrumbs = this.getBreadcrumbs();
    const targetIndex = breadcrumbs.findIndex(breadcrumbLevel => breadcrumbLevel.href === level.href);
    if (targetIndex === -1) {
      return;
    }

    const newBreadcrumbs = breadcrumbs.slice(0, targetIndex + 1);
    this.setBreadcrumbs(newBreadcrumbs);
  }

  createBreadcrumbs(currentRoute: ActivatedRoute, url: string = ''): BreadcrumbLevel[] {
    const childrens: ActivatedRoute[] = currentRoute.children;

    if (url !== BreadcrumbService.ROOT_BREADCRUMB_LEVEL && childrens.length > 0) {
      this.setBreadcrumbs([
        new BreadcrumbLevel(childrens[0].snapshot.data[BreadcrumbService.ROUTE_DATA_BREADCRUMB], url)
      ]);
    }

    return this.getBreadcrumbs();
  }

  removeLastBreadcrumbLevel() {
    this.setBreadcrumbs(this.getBreadcrumbs().slice(0, -1));
  }

}
