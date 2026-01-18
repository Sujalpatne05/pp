# Quick Batch Update Guide for Remaining Files

## Automated Pattern for Remaining ~43 Files

All remaining files follow this **same conversion pattern**:

### Step 1: Import Replacement
Every file needs:
```tsx
// REMOVE:
import { useStore } from "@/store/useStore";

// ADD:
import { useBackendResource } from "@/hooks/useBackend";
// OR for specific resources:
import { useOrders, useSales, useExpenses, etc } from "@/hooks/useBackend";
```

### Step 2: Hook Initialization
```tsx
// OLD PATTERN:
const { items, addItem, updateItem, deleteItem } = useStore();

// NEW PATTERN:
const { data: items, create: addItem, update: updateItem, remove: deleteItem, loading } = useBackendResource('resource-name');
```

### Step 3: Handler Conversion (Most Important!)
```tsx
// OLD (Synchronous):
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  addItem(formData);
  toast({ title: "Success" });
};

// NEW (Asynchronous):
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    const result = await addItem(formData);
    if (result.success) {
      toast({ title: "✅ Success" });
      navigate("/dashboard/list");
    } else {
      throw new Error(result.error || "Operation failed");
    }
  } catch (error: any) {
    toast({
      title: "❌ Error",
      description: error.message,
      variant: "destructive"
    });
  }
};
```

### Step 4: UI Loading States
```tsx
// Add disabled={loading} to all input fields
<Input disabled={loading} />
<Button disabled={loading}>
  {loading ? <>Loading...</> : "Submit"}
</Button>
<Select disabled={loading}>
```

## Resource Mapping (for useBackendResource calls)

| Module | Resource Name | Hook Alternative |
|--------|--------------|-------------------|
| Accounting | 'accounting' | useAccounting() |
| Attendance | 'attendance' | useAttendance() |
| Expenses | 'expenses' | useExpenses() |
| Inventory | 'inventory' | useInventory() |
| Items/Products | 'production' | useProduction() |
| Orders | 'orders' | useOrders() |
| Parties | 'parties' | useParties() |
| Payments | 'payments' | usePayments() |
| Payroll | 'payroll' | usePayroll() |
| Production | 'production' | useProduction() |
| Purchases | 'purchases' | usePurchases() |
| Quotations | 'quotations' | useQuotations() |
| Reports | 'reports' | useReports() |
| Sales | 'sales' | useSales() |
| Users | 'users' | useUsers() |
| Wastes | 'wastes' | useWastes() |
| Settings | 'settings' | useSettings() |

## Files to Update (Listed by Priority)

### Priority 1: Core CRUD Pages (6 files - ~30 mins)
These are most frequently used:
```
□ src/pages/dashboard/accounting/AccountList.tsx
□ src/pages/dashboard/item-setup/ProductList.tsx
□ src/pages/dashboard/item-setup/RawMaterialList.tsx
□ src/pages/dashboard/expenses/ExpenseCategoryList.tsx
□ src/pages/dashboard/payments/CustomerReceiveList.tsx
□ src/pages/dashboard/payments/SupplierPaymentList.tsx
```

### Priority 2: Configuration Pages (11 files - ~1 hour)
Less frequent but important:
```
□ src/pages/dashboard/settings/AddCurrency.tsx
□ src/pages/dashboard/settings/AddUnit.tsx
□ src/pages/dashboard/settings/AddProductionStage.tsx
□ src/pages/dashboard/settings/CurrencyList.tsx
□ src/pages/dashboard/settings/UnitList.tsx
□ src/pages/dashboard/settings/ProductionStageList.tsx
□ src/pages/dashboard/settings/CompanyProfile.tsx
□ src/pages/dashboard/settings/BackupRestore.tsx
□ src/pages/dashboard/settings/DataImport.tsx
□ src/pages/dashboard/settings/TaxSettings.tsx
□ src/pages/dashboard/settings/WhiteLabel.tsx
```

### Priority 3: Reports (25+ files - ~2 hours)
Data display only (less critical):
```
All files in: src/pages/dashboard/reports/
- CustomerLedger.tsx
- CustomerDueReport.tsx
- ExpenseReport.tsx
- ItemWiseSaleReport.tsx
- ProductPriceHistory.tsx
- ProductionReport.tsx
- ProfitLossReport.tsx
- PurchaseReport.tsx
- RawMaterialPriceHistory.tsx
... and 15+ more
```

### Priority 4: Item Setup (6 files - ~45 mins)
```
□ src/pages/dashboard/item-setup/AddProduct.tsx
□ src/pages/dashboard/item-setup/AddProductCategory.tsx
□ src/pages/dashboard/item-setup/AddRawMaterial.tsx
□ src/pages/dashboard/item-setup/AddRMCategory.tsx
□ src/pages/dashboard/item-setup/ProductCategoryList.tsx
```

## Sample Files (Use as Template)

### Successfully Updated Files (Copy this pattern):
- ✅ [src/pages/dashboard/orders/AddOrder.tsx](AddOrder.tsx) - Complex form with items
- ✅ [src/pages/dashboard/sales/AddSale.tsx](AddSale.tsx) - Form with dynamic items
- ✅ [src/pages/dashboard/users/AddUser.tsx](AddUser.tsx) - Simple form
- ✅ [src/pages/dashboard/users/UserList.tsx](UserList.tsx) - List with delete
- ✅ [src/pages/dashboard/accounting/AddAccount.tsx](AddAccount.tsx) - Just converted

## Testing Checklist for Each Updated File

After updating each file, test:
- [ ] Page loads without errors
- [ ] Data loads from backend
- [ ] Can create new item
- [ ] Can edit existing item (if applicable)
- [ ] Can delete item (if applicable)
- [ ] Loading spinners appear during operations
- [ ] Error messages show correctly
- [ ] Success messages show correctly
- [ ] Fields are disabled while loading
- [ ] Data persists after refresh

## Common Mistakes to Avoid

❌ Don't forget the `async` keyword
❌ Don't forget to `await` the create/update/delete calls
❌ Don't forget error handling (try/catch)
❌ Don't forget to add `loading` state to buttons
❌ Don't forget to disable inputs while loading
❌ Don't use old `useStore()` methods after converting

## Estimated Time to Complete All Remaining Files

- **Priority 1** (6 files): ~30 minutes
- **Priority 2** (11 files): ~1 hour
- **Priority 3** (25+ files): ~2 hours (mostly copy-paste)
- **Priority 4** (6 files): ~45 minutes

**Total: ~4-5 hours to complete 100% integration**

Or use batch find-replace in VS Code for even faster completion!
