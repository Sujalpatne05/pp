import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Eye, Trash2, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSales } from "@/hooks/useBackend";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

const SaleList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: sales, loading, error, remove } = useSales();
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingSale, setViewingSale] = useState<any>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const filteredSales = sales.filter((sale: any) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      sale.invoiceNo?.toLowerCase().includes(searchLower) ||
      sale.customer?.toLowerCase().includes(searchLower) ||
      sale.status?.toLowerCase().includes(searchLower)
    );
  });

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const result = await remove(id);
      if (result.success) {
        toast({
          title: "Success",
          description: "Sale deleted from backend successfully!",
        });
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete sale",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete sale",
        variant: "destructive",
      });
    } finally {
      setDeleting(null);
    }
  };

  const totalRevenue = filteredSales.reduce(
    (sum: number, sale: any) => sum + (Number(sale.total) || 0),
    0,
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="Sale List"
        actions={
          <Button
            onClick={() => navigate("/dashboard/sales/add")}
            className="gap-2 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Sale</span>
          </Button>
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            Error loading sales: {error}. Make sure backend is running.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              ₹{totalRevenue.toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground">Total Revenue</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{filteredSales.length}</div>
            <p className="text-sm text-muted-foreground">Total Sales</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {
                filteredSales.filter(
                  (s: any) => s.status === "paid" || s.paymentStatus === "paid",
                ).length
              }
            </div>
            <p className="text-sm text-muted-foreground">Paid Sales</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-3 sm:space-y-0 pb-4">
          <CardTitle className="text-base sm:text-lg">
            All Sales ({filteredSales.length})
          </CardTitle>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search sales..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground">
                Loading sales from backend...
              </span>
            </div>
          ) : filteredSales.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg mb-2">No sales found</p>
              <p className="text-sm mb-4">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Add your first sale to get started"}
              </p>
              {!searchQuery && (
                <Button onClick={() => navigate("/dashboard/sales/add")}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Sale
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice No</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.map((sale: any) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">
                        {sale.invoiceNo}
                      </TableCell>
                      <TableCell>{sale.customer || "N/A"}</TableCell>
                      <TableCell>
                        {sale.date
                          ? new Date(sale.date).toLocaleDateString()
                          : new Date(sale.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-semibold">
                        ₹
                        {Number(
                          sale.total || sale.amount || 0,
                        ).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        ₹{Number(sale.paid || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        ₹{Number(sale.due || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={sale.status || sale.paymentStatus || "unpaid"}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewingSale(sale)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={deleting === sale.id}
                              >
                                {deleting === sale.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Sale</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this sale?
                                  This will remove it from the backend
                                  permanently.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(sale.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
            <p>
              Showing {filteredSales.length} of {sales.length} sales
            </p>
            <p className="text-right">💾 Data from: backend/data/sales.json</p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!viewingSale} onOpenChange={() => setViewingSale(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Sale Details</DialogTitle>
          </DialogHeader>
          {viewingSale && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Invoice No</p>
                  <p className="font-medium">{viewingSale.invoiceNo}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{viewingSale.customer}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">
                    {viewingSale.date
                      ? new Date(viewingSale.date).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={viewingSale.status || "unpaid"} />
                </div>
              </div>

              {viewingSale.items && viewingSale.items.length > 0 && (
                <div>
                  <p className="text-sm font-semibold mb-2">Items</p>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {viewingSale.items.map((item: any, index: number) => (
                          <TableRow key={index}>
                            <TableCell>
                              {item.productName || item.product || "N/A"}
                            </TableCell>
                            <TableCell>{item.quantity || 0}</TableCell>
                            <TableCell>₹{item.price || 0}</TableCell>
                            <TableCell>
                              ₹{(item.quantity * item.price).toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span>₹{Number(viewingSale.total || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Paid:</span>
                  <span>₹{Number(viewingSale.paid || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Due:</span>
                  <span>₹{Number(viewingSale.due || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SaleList;
