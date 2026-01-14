import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useRMWaste, useRawMaterials } from "@/hooks/useBackend"; // ✅ NEW: Backend hooks
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const AddRMWaste = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // ✅ NEW: Backend hooks instead of useStore
  const { create: addRMWaste } = useRMWaste();
  const { update, data: rawMaterials = [] } = useRawMaterials();

  const [rawMaterialId, setRawMaterialId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ NEW: Backend integration + validation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    if (!rawMaterialId || !quantity) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    const wasteQty = parseFloat(quantity);
    if (isNaN(wasteQty) || wasteQty <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid quantity",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      const material = rawMaterials.find(m => m.id === rawMaterialId);
      if (!material) {
        throw new Error("Raw material not found");
      }

      if (wasteQty > material.stock) {
        toast({
          title: "Error",
          description: "Waste quantity cannot exceed available stock",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // ✅ Backend: Record waste
      const wasteResult = await addRMWaste({
        rawMaterialId,
        quantity: wasteQty,
        date,
        reason,
      });

      if (!wasteResult.success) {
        throw new Error(wasteResult.error || "Failed to record waste");
      }

      // ✅ Backend: Update raw material stock
      const stockResult = await update(rawMaterialId, { 
        stock: material.stock - wasteQty 
      });

      if (!stockResult.success) {
        throw new Error(stockResult.error || "Failed to update stock");
      }

      toast({
        title: "✅ RM Waste Recorded",
        description: `Recorded ${wasteQty} ${material.unit} waste for ${material.name}`,
      });

      navigate("/dashboard/rm-wastes/list");
    } catch (error: any) {
      toast({
        title: "❌ Error",
        description: error.message || "Failed to record waste",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Add RM Waste</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Waste Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="rawMaterial">Raw Material *</Label>
              <Select value={rawMaterialId} onValueChange={setRawMaterialId} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select raw material" />
                </SelectTrigger>
                <SelectContent>
                  {rawMaterials.map((material) => (
                    <SelectItem key={material.id} value={material.id}>
                      {material.name} (Stock: {material.stock} {material.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for waste"
                rows={3}
                disabled={loading}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Recording...
                  </>
                ) : (
                  "Record Waste"
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate("/dashboard/rm-wastes/list")}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddRMWaste;
