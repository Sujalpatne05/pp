import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRMWastes, useRawMaterials } from "@/hooks/useBackend";
import { Download, Plus, Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const RMWasteList = () => {
  const navigate = useNavigate();
  const { data: rmWastes = [] } = useRMWastes();
  const { data: rawMaterials = [] } = useRawMaterials();
  const [searchTerm, setSearchTerm] = useState("");

  const getRawMaterialName = (id: string) => {
    const material = rawMaterials.find((m: any) => m.id === id);
    return material?.name || "Unknown";
  };

  const getRawMaterialUnit = (id: string) => {
    const material = rawMaterials.find((m: any) => m.id === id);
    return material?.unit || "";
  };

  const filteredWastes = rmWastes.filter((w: any) => {
    const materialName = getRawMaterialName(w.rawMaterialId);
    return (
      materialName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.reason?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const exportToCSV = () => {
    const headers = ["Date", "Raw Material", "Quantity", "Unit", "Reason"];
    const rows = rmWastes.map((w: any) => [
      w.date,
      getRawMaterialName(w.rawMaterialId),
      w.quantity,
      getRawMaterialUnit(w.rawMaterialId),
      w.reason || ""
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rm-wastes.csv";
    a.click();
  };

  const totalWasteValue = rmWastes.reduce((sum: number, w: any) => {
  const material = rawMaterials.find((m: any) => m.id === w.rawMaterialId) as any;
  return sum + w.quantity * (material?.price ?? 0);
}, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">RM Wastes</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
          <Button onClick={() => navigate("/dashboard/rm-wastes/add")}>
            <Plus className="h-4 w-4 mr-2" /> Add RM Waste
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{rmWastes.length}</div>
            <p className="text-sm text-muted-foreground">Total Waste Records</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-destructive">
              ₹{totalWasteValue.toFixed(2)}
            </div>
            <p className="text-sm text-muted-foreground">Total Waste Value</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search wastes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Raw Material</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWastes.map((w: any) => {
  const material = rawMaterials.find(
    (m: any) => m.id === w.rawMaterialId
  );

  return (
    <TableRow key={w.id}>
      <TableCell>{w.date}</TableCell>

      <TableCell className="font-medium">
        {getRawMaterialName(w.rawMaterialId)}
      </TableCell>

      <TableCell>
        {w.quantity} {getRawMaterialUnit(w.rawMaterialId)}
      </TableCell>

      <TableCell className="text-destructive">
        ₹{(w.quantity * (material?.price ?? 0)).toFixed(2)}
      </TableCell>

      <TableCell>{w.reason || "-"}</TableCell>
    </TableRow>
  );
})}

              {filteredWastes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No waste records found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default RMWasteList;
