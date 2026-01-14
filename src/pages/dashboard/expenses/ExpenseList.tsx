import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useExpenses } from "@/hooks/useBackend";
import { Download, Loader2, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const ExpenseList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: expenses, loading, error, remove } = useExpenses();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const filteredExpenses = expenses.filter(
    (expense: any) =>
      expense.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.paymentMethod?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const result = await remove(id);
      if (result.success) {
        toast({
          title: "Success",
          description: "Expense deleted successfully from backend!",
        });
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete expense",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive",
      });
    } finally {
      setDeleting(null);
    }
  };

  const handleExport = () => {
    const csv = [
      ["Date", "Category", "Amount", "Payment Method", "Description"],
      ...filteredExpenses.map((e: any) => [
        e.date || new Date(e.createdAt).toLocaleDateString(),
        e.category || "N/A",
        e.amount || 0,
        e.paymentMethod || "N/A",
        e.description || "N/A",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expenses-${Date.now()}.csv`;
    a.click();
    toast({ title: "Success", description: "Expenses exported successfully" });
  };

  const totalAmount = filteredExpenses.reduce(
    (sum: number, expense: any) => sum + (Number(expense.amount) || 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Expense List</h1>
        <Button onClick={() => navigate("/dashboard/expenses/add")}>
          <Plus className="w-4 h-4 mr-2" />
          Add Expense
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            Error loading expenses: {error}. Make sure backend is running.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            All Expenses ({filteredExpenses.length}) - Total: ₹
            {totalAmount.toLocaleString()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search expenses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground">
                Loading expenses from backend...
              </span>
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg mb-2">No expenses found</p>
              <p className="text-sm">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Add your first expense to get started"}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExpenses.map((expense: any) => (
                    <TableRow key={expense.id}>
                      <TableCell>
                        {expense.date
                          ? new Date(expense.date).toLocaleDateString()
                          : expense.createdAt
                            ? new Date(expense.createdAt).toLocaleDateString()
                            : "N/A"}
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded text-sm">
                          {expense.category || "Uncategorized"}
                        </span>
                      </TableCell>
                      <TableCell className="font-semibold">
                        ₹{Number(expense.amount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-sm">
                          {expense.paymentMethod || "N/A"}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {expense.description || "No description"}
                      </TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={deleting === expense.id}
                            >
                              {deleting === expense.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4 text-destructive" />
                              )}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete Expense
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this expense?
                                This will remove it from the backend
                                permanently.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(expense.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
            <p>
              Showing {filteredExpenses.length} of {expenses.length} expenses
            </p>
            <p className="text-right">
              💾 Data saved in: backend/data/expenses.json
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExpenseList;
