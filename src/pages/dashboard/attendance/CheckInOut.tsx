import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useCheckInOutList } from "@/hooks/useBackend";
import { Download, Loader2, Search } from "lucide-react";
import { useState } from "react"; // ✅ NEW: Backend hook

const CheckInOut = () => {
  const { toast } = useToast();
  
  // ✅ NEW: Backend hook for check-in/out data
  const {
  data: checkInOutData = [],
  fetchByDateRange,
  loading,
  error,
} = useCheckInOutList();


  const [dateRange, setDateRange] = useState({
    fromDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split("T")[0],
    toDate: new Date().toISOString().split("T")[0],
  });
  const [searchQuery, setSearchQuery] = useState("");

  // ✅ Calculate total hours function
  const calculateTotalHours = (inTime: string, outTime: string) => {
    if (!inTime || !outTime) return "0.00 Hour(s)";
    
    const [inH, inM] = inTime.split(":").map(Number);
    const [outH, outM] = outTime.split(":").map(Number);
    
    const inMinutes = inH * 60 + inM;
    const outMinutes = outH * 60 + outM;
    const diffMinutes = outMinutes - inMinutes;
    
    if (diffMinutes <= 0) return "0.00 Hour(s)";
    
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return `${hours}.${minutes.toString().padStart(2, '0')} Hour(s)`;
  };

  // ✅ Backend search with date range
  const handleSearch = async () => {
    if (!dateRange.fromDate || !dateRange.toDate) {
      toast({
        title: "Error",
        description: "Please select both from and to dates",
        variant: "destructive",
      });
      return;
    }

    try {
      await fetchByDateRange(dateRange.fromDate, dateRange.toDate);
      toast({
        title: "Success",
        description: "Data loaded successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch data",
        variant: "destructive",
      });
    }
  };

  // ✅ Backend CSV export
  const handleExport = async () => {
    try {
      // Filter data first
      const filteredData = checkInOutData.filter(item =>
        item.employeeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.date?.includes(searchQuery)
      );

      const csv = [
        ["SN", "Employee", "Date", "In Time", "Out Time", "Time Count", "Note"],
        ...filteredData.map((item, index) => [
          index + 1,
          item.employeeName || "Unknown",
          item.date || "",
          item.inTime || "",
          item.outTime || "",
          calculateTotalHours(item.inTime || "", item.outTime || ""),
          item.note || ""
        ])
      ].map(row => row.map(field => `"${field}"`).join(",")).join("\n");
      
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `checkinout_${dateRange.fromDate}_to_${dateRange.toDate}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Data exported successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export data",
        variant: "destructive",
      });
    }
  };

  // ✅ Filter data based on search query
  const filteredData = checkInOutData.filter(item =>
    item.employeeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.date?.includes(searchQuery) ||
    item.note?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ✅ Loading state
  if (loading && filteredData.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p>Loading check-in/out data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Check In/Check Out</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Check In/Out Records</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* ✅ Date Range Search */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fromDate">From Date</Label>
              <Input
                id="fromDate"
                type="date"
                value={dateRange.fromDate}
                onChange={(e) => setDateRange({ ...dateRange, fromDate: e.target.value })}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="toDate">To Date</Label>
              <Input
                id="toDate"
                type="date"
                value={dateRange.toDate}
                onChange={(e) => setDateRange({ ...dateRange, toDate: e.target.value })}
                disabled={loading}
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleSearch} disabled={loading} className="w-full md:w-auto">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* ✅ Search & Export */}
          <div className="flex justify-between items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search employee, date, or note..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 max-w-xs"
                disabled={loading}
              />
            </div>
            <Button 
              variant="outline" 
              onClick={handleExport}
              disabled={loading || filteredData.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>

          {/* ✅ Data Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SN</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>In Time</TableHead>
                  <TableHead>Out Time</TableHead>
                  <TableHead>Time Count</TableHead>
                  <TableHead>Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.length > 0 ? (
                  filteredData.map((item: any, index: number) => (
                    <TableRow key={item.id || index}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{item.employeeName || "Unknown"}</TableCell>
                      <TableCell>{item.date}</TableCell>
                      <TableCell>{item.inTime || "-"}</TableCell>
                      <TableCell>{item.outTime || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {calculateTotalHours(item.inTime || "", item.outTime || "")}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.note || "-"}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      {loading ? "Searching..." : "No data available for selected date range"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* ✅ Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredData.length > 0 ? `1 to ${filteredData.length}` : "0"} of {checkInOutData.length} entries
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CheckInOut;
