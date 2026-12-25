import { Component, DestroyRef, LOCALE_ID, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DecimalPipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { AnnualSummaryService } from '../../core/services/annual-summary.service';
import {
  AnnualSummary,
  CategorySpending,
  IncomeSource,
  MerchantSpending
} from '../../core/models/annual-summary.model';
import { EXPENSE_CATEGORY_OPTIONS, ExpenseCategory } from '../../core/models/monthly-expense.model';
import { salaryTypeLabel } from '../../core/models/salary.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

registerLocaleData(localePt);

const MERCHANTS_SHOWN = 10;

@Component({
  selector: 'app-annual-summary',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }],
  templateUrl: './annual-summary.component.html',
  styleUrl: './annual-summary.component.scss'
})
export class AnnualSummaryComponent implements OnInit {
  private readonly annualSummaryService = inject(AnnualSummaryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;

  readonly year = signal(new Date().getFullYear());
  readonly summary = signal<AnnualSummary | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly savingMerchant = signal<string | null>(null);
  readonly savedMessage = signal('');
  readonly openCategory = signal<ExpenseCategory | null>(null);
  readonly showAllMerchants = signal(false);

  readonly monthLabels = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];
  readonly categories = EXPENSE_CATEGORY_OPTIONS;

  readonly isEmpty = computed(() =>
    (this.summary()?.months ?? []).every(
      (month) => month.income === 0 && month.expenses === 0 && month.invested === 0
    )
  );
  readonly hasInvestments = computed(() =>
    (this.summary()?.months ?? []).some((month) => month.invested !== 0)
  );
  readonly hasForecast = computed(() =>
    (this.summary()?.months ?? []).some(
      (month) => month.forecast && (month.income !== 0 || month.expenses !== 0 || month.invested !== 0)
    )
  );
  readonly cardTotals = computed(() =>
    (this.summary()?.cardNames ?? []).map((_, index) =>
      (this.summary()?.months ?? [])
        .filter((month) => !month.forecast)
        .reduce((sum, month) => sum + month.cards[index], 0)
    )
  );
  private readonly highestMonth = computed(() =>
    Math.max(
      1,
      ...(this.summary()?.months ?? []).flatMap((month) => [month.income, month.expenses, month.invested])
    )
  );
  private readonly highestCategory = computed(() =>
    Math.max(1, ...(this.summary()?.categories ?? []).map((item) => item.total))
  );
  private readonly openMerchants = computed(() =>
    (this.summary()?.merchants ?? []).filter((item) => item.category === this.openCategory())
  );
  readonly visibleMerchants = computed(() =>
    this.showAllMerchants() ? this.openMerchants() : this.openMerchants().slice(0, MERCHANTS_SHOWN)
  );
  readonly hiddenMerchants = computed(
    () => this.openMerchants().length - this.visibleMerchants().length
  );

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const year = Number(params.get('year'));
      this.year.set(year >= 1900 && year <= 2100 ? year : new Date().getFullYear());
      this.summary.set(null);
      this.openCategory.set(null);
      this.savedMessage.set('');
      this.load();
    });
    this.destroyRef.onDestroy(() => this.request?.unsubscribe());
  }

  changeYear(difference: number): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { year: this.year() + difference }
    });
  }

  load(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.errorMessage.set(null);

    this.request = this.annualSummaryService.getSummary(this.year()).subscribe({
      next: (summary) => {
        this.summary.set(summary);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar a visão anual.'));
        this.loading.set(false);
      }
    });
  }

  toggleCategory(category: ExpenseCategory): void {
    this.openCategory.set(this.openCategory() === category ? null : category);
    this.showAllMerchants.set(false);
  }

  changeCategory(merchant: MerchantSpending, select: HTMLSelectElement): void {
    const category = select.value as ExpenseCategory;
    this.savingMerchant.set(merchant.merchantKey);
    this.savedMessage.set('');
    this.errorMessage.set(null);

    this.annualSummaryService.setMerchantCategory(merchant.merchantKey, category).subscribe({
      next: () => {
        this.savingMerchant.set(null);
        this.savedMessage.set(`${merchant.name} agora está em ${this.categoryLabel(category)}.`);
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        select.value = merchant.category;
        this.savingMerchant.set(null);
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao salvar a categoria.'));
      }
    });
  }

  hasMerchants(item: CategorySpending): boolean {
    return (this.summary()?.merchants ?? []).some((merchant) => merchant.category === item.category);
  }

  monthHeight(amount: number): number {
    return Math.max(0, (amount / this.highestMonth()) * 100);
  }

  categoryWidth(amount: number): number {
    return Math.max(0, (amount / this.highestCategory()) * 100);
  }

  sourceLabel(source: IncomeSource): string {
    const type = salaryTypeLabel(source.type);
    return source.description ? `${type} · ${source.description}` : type;
  }

  categoryLabel(category: ExpenseCategory): string {
    return this.categories.find((item) => item.value === category)?.label ?? category;
  }
}
