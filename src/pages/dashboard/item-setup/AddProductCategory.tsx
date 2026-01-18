import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBackendResource } from "@/hooks/useBackend";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const AddProductCategory = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { create: addProductCategory, loading } = useBackendResource('product-categories');
  const [form, setForm] = useState({ name: "", description: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) {
      toast({ title: "Error", description: "Name is required", variant: "destructive" });
      return;
    }

    try {
      const result = await addProductCategory({ name: form.name, description: form.description });
      if (result.success) {
        toast({ title: "✅ Success", description: "Category added successfully" });
        navigate("/dashboard/item-setup/product-categories");
      } else {
        throw new Error(result.error || "Failed to add category");
      }
    } catch (error: any) {
      toast({ title: "❌ Error", description: error.message || "Failed to add category", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Add Product Category</h1>
      <Card>
        <CardHeader>
          <CardTitle>Category Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Category Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter category name" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Enter description" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : "Save Category"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddProductCategory;
