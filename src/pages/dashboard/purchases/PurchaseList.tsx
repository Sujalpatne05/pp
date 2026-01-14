import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { usePurchases } from "@/hooks/useBackend"; // ✅ NEW: Backend hook
import { Download, Eye, Loader2, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const PurchaseList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // ✅ NEW: Backend hook instead of useStore
  const { 
    data: purchases = [], 
    remove,
    loading,
    error 
  } = usePurchases();
  
  // ✅ Dummy data (replace with separate hooks later)
  const suppliers = [
    { id: "1", name: "Supplier A" },
    { id: "2", name: "Supplier B" },
  ];
  
  const rawMaterials = [
    { id: "1", name: "Raw Material A" },
    { id: "2", name: "Raw Material B" },
  ];

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null);

  const filteredPurchases = purchases.filter((purchase) =>
    purchase.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    suppliers.find(s => s.id === purchase.supplierId)?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ✅ NEW: Backend delete function
  const handleDelete = async (purchaseId: string) => {
    if (!window.confirm("Are you sure you want to delete this purchase?")) return;
    
    try {
      const result = await remove(purchaseId);
      if (result.success) {
        toast({
          title: "✅ Success",
          description: "Purchase deleted successfully",
        });
      } else {
        throw new Error(result.error || "Delete failed");
      }
    } catch (error: any) {
      toast({
        title: "❌ Error",
        description: error.message || "Failed to delete purchase",
        variant: "destructive",
      });
    }
  };

  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || "Unknown";
  const getMaterialName = (id: string) => rawMaterials.find(m => m.id === id)?.name || "Unknown";

  const handleExport = () => {
    const csv = [
      ["Invoice No", "Supplier", "Total", "Paid", "Due", "Status", "Date"],
      ...filteredPurchases.map(p => [
        p.invoiceNo, 
        getSupplierName(p.supplierId), 
        p.total.toFixed(2), 
        p.paid.toFixed(2), 
        p.due.toFixed(2), 
        p.status, 
        p.date
      ])
    ].map(row => row.join(",")).join("\n");
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "purchases.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // ✅ Loading & Error states
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p>Loading purchases...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="text-destructive">Error: {error}</div>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Purchase List</h1>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleExport} 
            disabled={loading || filteredPurchases.length === 0}
            className="gap-2"
          >
            <Download className="w-4 h-4" /> Export
          </Button>
          <Button 
            onClick={() => navigate("/dashboard/purchases/add")} 
            className="gap-2"
            disabled={loading}
          >
            <Plus className="w-4 h-4" /> Add Purchase
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>All Purchases ({filteredPurchases.length})</CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search purchases..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
              disabled={loading}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice No</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPurchases.length > 0 ? (
                  filteredPurchases.map((purchase) => (
                    <TableRow key={purchase.id}>
                      <TableCell className="font-medium">{purchase.invoiceNo}</TableCell>
                      <TableCell>{getSupplierName(purchase.supplierId)}</TableCell>
                      <TableCell>₹{purchase.total.toFixed(2)}</TableCell>
                      <TableCell>₹{purchase.paid.toFixed(2)}</TableCell>
                      <TableCell>₹{purchase.due.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            purchase.status === "paid" ? "default" : 
                            purchase.status === "partial" ? "secondary" : 
                            "destructive"
                          }
                        >
                          {purchase.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{purchase.date}</TableCell>
                      <TableCell className="text-right space-x-1 space-x-reverse pr-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => setSelectedPurchase(purchase)}
                          disabled={loading}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDelete(purchase.id)}
                          disabled={loading}
                          title="Delete purchase"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No purchases found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ✅ Details Dialog */}
      <Dialog open={!!selectedPurchase} onOpenChange={() => setSelectedPurchase(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Purchase Details - {selectedPurchase?.invoiceNo}</DialogTitle>
          </DialogHeader>
          {selectedPurchase && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><strong>Supplier:</strong> {getSupplierName(selectedPurchase.supplierId)}</div>
                <div><strong>Date:</strong> {selectedPurchase.date}</div>
                <div><strong>Status:</strong> 
                  <Badge variant={
                    selectedPurchase.status === "paid" ? "default" : 
                    selectedPurchase.status === "partial" ? "secondary" : "destructive"
                  }>
                    {selectedPurchase.status}
                  </Badge>
                </div>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-semibold mb-2">Items</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Material</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedPurchase.items.map((item: any, i: number) => (
                      <TableRow key={i}>
                        <TableCell>{getMaterialName(item.rawMaterialId)}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>₹{item.price.toFixed(2)}</TableCell>
                        <TableCell>₹{(item.quantity * item.price).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-right">
                <div><strong>Total:</strong> ₹{selectedPurchase.total.toFixed(2)}</div>
                <div><strong>Paid:</strong> ₹{selectedPurchase.paid.toFixed(2)}</div>
                <div><strong>Due:</strong> ₹{selectedPurchase.due.toFixed(2)}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PurchaseList;
