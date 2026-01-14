import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useProduction } from "@/hooks/useBackend"; // ✅ NEW: Backend hook
import { CheckCircle, Clock, Download, Loader2, Plus, Trash2, XCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const ProductionList = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // ✅ NEW: Backend hook instead of useStore
  const { 
    data: productions = [], 
    remove, 
    loading,
    update, // Assuming update function exists
    error 
  } = useProduction();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "running" | "completed" | "cancelled">("all");

  // Dummy products data (replace with useProducts hook later)
  const products = [
    { id: "1", name: "Product A", sku: "PRD001", unit: "kg" },
    { id: "2", name: "Product B", sku: "PRD002", unit: "pcs" },
  ];

  const filteredProductions = productions.filter((prod) => {
    const product = products.find((p) => p.id === prod.productId);
    const productName = product?.name || "Unknown";
    const matchesSearch =
      productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.referenceNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || prod.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // ✅ NEW: Backend delete with loading & toast
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this production record?")) return;
    
    try {
      const result = await remove(id);
      if (result.success) {
        toast({
          title: "✅ Success",
          description: "Production deleted successfully",
        });
      } else {
        throw new Error(result.error || "Delete failed");
      }
    } catch (error: any) {
      toast({
        title: "❌ Error",
        description: error.message || "Failed to delete production",
        variant: "destructive",
      });
    }
  };

  // ✅ NEW: Backend complete production
  const handleCompleteProduction = async (id: string) => {
    try {
      const result = await update(id, {
        status: "completed",
        endDate: new Date().toISOString().split("T")[0],
      });
      
      if (result.success) {
        toast({
          title: "✅ Success",
          description: "Production marked as completed",
        });
      } else {
        throw new Error(result.error || "Update failed");
      }
    } catch (error: any) {
      toast({
        title: "❌ Error",
        description: error.message || "Failed to update production",
        variant: "destructive",
      });
    }
  };

  // ✅ NEW: Backend cancel production
  const handleCancelProduction = async (id: string) => {
    try {
      const result = await update(id, { status: "cancelled" });
      
      if (result.success) {
        toast({
          title: "✅ Success",
          description: "Production cancelled",
        });
      } else {
        throw new Error(result.error || "Update failed");
      }
    } catch (error: any) {
      toast({
        title: "❌ Error",
        description: error.message || "Failed to cancel production",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    const csv = [
      ["Reference No", "Product", "Quantity", "Start Date", "End Date", "Status", "Stage"].join(","),
      ...filteredProductions.map((prod) => {
        const product = products.find((p) => p.id === prod.productId);
        return [
          prod.referenceNo,
          product?.name || "Unknown",
          prod.quantity,
          prod.startDate,
          prod.endDate || "-",
          prod.status,
          prod.stage,
        ].join(",");
      }),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "productions.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const stats = {
    total: filteredProductions.length,
    running: filteredProductions.filter((p) => p.status === "running").length,
    completed: filteredProductions.filter((p) => p.status === "completed").length,
    cancelled: filteredProductions.filter((p) => p.status === "cancelled").length,
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return <Clock className="w-4 h-4 text-blue-600" />;
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "cancelled":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  const [density, setDensity] = useState<"compact" | "comfortable">("comfortable");
  const cellClass = density === "compact" ? "py-2" : "py-3";

  // ✅ Loading & Error states
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p>Loading productions...</p>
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
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="Production List"
        actions={(
          <>
            <Button onClick={() => navigate("/dashboard/production/add")} className="gap-2 w-full sm:w-auto">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Production</span>
              <span className="sm:hidden">Add</span>
            </Button>
            {filteredProductions.length > 0 && (
              <Button onClick={handleExport} variant="outline" className="gap-2 w-full sm:w-auto">
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            )}
          </>
        )}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Productions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Running</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">{stats.running}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Cancelled</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search Reference / Product</label>
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Filter by Status</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
              >
                <option value="all">All Status</option>
                <option value="running">Running</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-3 sm:space-y-0 pb-4">
          <CardTitle>Production Records ({filteredProductions.length})</CardTitle>
          <div className="inline-flex rounded-md border p-1 w-full sm:w-auto">
            <Button 
              variant={density === "comfortable" ? "default" : "ghost"} 
              size="sm" 
              onClick={() => setDensity("comfortable")}
            >
              Comfortable
            </Button>
            <Button 
              variant={density === "compact" ? "default" : "ghost"} 
              size="sm" 
              onClick={() => setDensity("compact")}
            >
              Compact
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {filteredProductions.length === 0 ? (
            <EmptyState
              title="No productions found"
              description="Start a new production to see it here."
              actionLabel="Add Production"
              onAction={() => navigate("/dashboard/production/add")}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                  <TableRow>
                    <TableHead>Reference No</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProductions.map((production) => {
                    const product = products.find((p) => p.id === production.productId);
                    return (
                      <TableRow key={production.id}>
                        <TableCell className={`font-medium ${cellClass}`}>{production.referenceNo}</TableCell>
                        <TableCell className={cellClass}>{product?.name || "Unknown"}</TableCell>
                        <TableCell className={cellClass}>{production.quantity} {product?.unit || "pcs"}</TableCell>
                        <TableCell className={cellClass}>{production.startDate}</TableCell>
                        <TableCell className={cellClass}>{production.endDate || "-"}</TableCell>
                        <TableCell className={cellClass}>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(production.status)}
                            <StatusBadge status={production.status} />
                          </div>
                        </TableCell>
                        <TableCell className={cellClass}>{production.stage}</TableCell>
                        <TableCell className={`text-right ${cellClass}`}>
                          <div className="flex justify-end gap-2">
                            {production.status === "running" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleCompleteProduction(production.id)}
                                  disabled={loading}
                                  title="Mark as completed"
                                >
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleCancelProduction(production.id)}
                                  disabled={loading}
                                  title="Cancel production"
                                >
                                  <XCircle className="w-4 h-4 text-red-600" />
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(production.id)}
                              disabled={loading}
                              title="Delete production"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductionList;
