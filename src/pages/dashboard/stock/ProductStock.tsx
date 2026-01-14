import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useInventory } from "@/hooks/useBackend";
import { Download, Minus, Plus } from "lucide-react";
import { useState } from "react";

const ProductStock = () => {
  const { data: products = [], update, loading } = useInventory();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const [adjustDialogOpen, setAdjustDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [adjustmentType, setAdjustmentType] =
    useState<"add" | "subtract">("add");
  const [adjustmentQty, setAdjustmentQty] = useState("");
  const [adjustmentReason, setAdjustmentReason] = useState("");

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: "Out of Stock", variant: "destructive" as const };
    if (stock < 20) return { label: "Low Stock", variant: "secondary" as const };
    return { label: "In Stock", variant: "default" as const };
  };

  const filteredProducts = products.filter((p: any) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" || p.categoryId === categoryFilter;

    const matchesStock =
      stockFilter === "all" ||
      (stockFilter === "low" && p.stock < 20 && p.stock > 0) ||
      (stockFilter === "out" && p.stock === 0) ||
      (stockFilter === "in" && p.stock >= 20);

    return matchesSearch && matchesCategory && matchesStock;
  });

  const totalProducts = products.length;
  const totalStock = products.reduce((s: number, p: any) => s + p.stock, 0);
  const lowStockCount = products.filter((p: any) => p.stock < 20 && p.stock > 0).length;
  const outOfStockCount = products.filter((p: any) => p.stock === 0).length;
  const totalValue = products.reduce(
    (s: number, p: any) => s + p.stock * p.cost,
    0
  );

  const handleAdjustStock = (product: any, type: "add" | "subtract") => {
    setSelectedProduct(product);
    setAdjustmentType(type);
    setAdjustmentQty("");
    setAdjustmentReason("");
    setAdjustDialogOpen(true);
  };

  const handleSaveAdjustment = async () => {
    if (!selectedProduct || !adjustmentQty) return;

    const qty = parseInt(adjustmentQty);
    if (isNaN(qty) || qty <= 0) {
      toast({ title: "Invalid quantity", variant: "destructive" });
      return;
    }

    const newStock =
      adjustmentType === "add"
        ? selectedProduct.stock + qty
        : Math.max(0, selectedProduct.stock - qty);

    const result = await update(selectedProduct.id, {
      stock: newStock,
      reason: adjustmentReason,
    });

    if (result.success) {
      toast({
        title: "Stock Updated",
        description: `${selectedProduct.name} stock updated to ${newStock}`,
      });
      setAdjustDialogOpen(false);
    } else {
      toast({
        title: "Error",
        description: result.error || "Update failed",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    const headers = ["SKU", "Product", "Stock", "Cost", "Value", "Status"];
    const rows = filteredProducts.map((p: any) => [
      p.sku,
      p.name,
      p.stock,
      p.cost,
      p.stock * p.cost,
      getStockStatus(p.stock).label,
    ]);

    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `product-stock-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();

    toast({ title: "Export complete" });
  };

  if (loading) return <p className="p-6">Loading stock...</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Product Stock</h1>
        <Button variant="outline" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" /> Export
        </Button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <SummaryCard title="Total Products" value={totalProducts} />
        <SummaryCard title="Total Stock" value={totalStock} />
        <SummaryCard title="Low Stock" value={lowStockCount} />
        <SummaryCard title="Out of Stock" value={outOfStockCount} />
        <SummaryCard title="Stock Value" value={`₹${totalValue}`} />
      </div>

      {/* TABLE */}
      <Card>
        <CardHeader>
          <CardTitle>Stock List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((p: any) => {
                const status = getStockStatus(p.stock);
                return (
                  <TableRow key={p.id}>
                    <TableCell>{p.sku}</TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell className="text-right">{p.stock}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button size="icon" variant="outline"
                        onClick={() => handleAdjustStock(p, "add")}>
                        <Plus className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="outline"
                        disabled={p.stock === 0}
                        onClick={() => handleAdjustStock(p, "subtract")}>
                        <Minus className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* DIALOG */}
      <Dialog open={adjustDialogOpen} onOpenChange={setAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
          </DialogHeader>

          <Label>Quantity</Label>
          <Input
            type="number"
            value={adjustmentQty}
            onChange={(e) => setAdjustmentQty(e.target.value)}
          />

          <Label>Reason</Label>
          <Input
            value={adjustmentReason}
            onChange={(e) => setAdjustmentReason(e.target.value)}
          />

          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAdjustment}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const SummaryCard = ({ title, value }: any) => (
  <Card>
    <CardContent className="pt-6">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </CardContent>
  </Card>
);

export default ProductStock;
