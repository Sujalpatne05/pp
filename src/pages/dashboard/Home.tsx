import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Key,
  ShieldQuestion,
  LogOut,
  Download,
  Search,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useProduction, useDashboardStats } from "@/hooks/useBackend";

interface ProductionData {
  id: string;
  referenceNo: string;
  product: string;
  startDate: string;
  consumedTime: string;
  productionCost: string;
  salePrice: string;
  status?: string;
  createdAt?: string;
}

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch real production data from backend
  const { data: productionData, loading, error } = useProduction();
  const { stats } = useDashboardStats();

  // Filter running productions (status is 'running' or 'in-progress')
  const runningProductions = productionData.filter(
    (item: any) =>
      item.status === "running" ||
      item.status === "in-progress" ||
      item.status === "active",
  );

  const filteredData = runningProductions.filter((item: any) =>
    Object.values(item).some((value) =>
      String(value).toLowerCase().includes(searchQuery.toLowerCase()),
    ),
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <Alert className="bg-warning/10 border-warning text-sm">
        <AlertDescription className="text-warning-foreground">
          Connected to backend. All data is now saved to backend/data/ files!
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Profile/Home</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <Avatar className="w-12 h-12 sm:w-16 sm:h-16">
                <AvatarFallback className="bg-primary text-primary-foreground text-lg sm:text-xl">
                  A
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-base sm:text-lg">Admin</h3>
                <p className="text-sm text-muted-foreground">
                  admin@doorsoft.co
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-2 sm:gap-3 text-sm sm:text-base"
                onClick={() => navigate("/dashboard/change-profile")}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-info/10 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-info" />
                </div>
                Change Profile
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-2 sm:gap-3 text-sm sm:text-base"
                onClick={() => navigate("/dashboard/change-password")}
              >
                <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                  <Key className="w-4 h-4 text-success" />
                </div>
                Change Password
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={() => navigate("/dashboard/security-question")}
              >
                <div className="w-8 h-8 rounded-full bg-warning/10 flex items-center justify-center">
                  <ShieldQuestion className="w-4 h-4 text-warning" />
                </div>
                Set Security Question
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={() => navigate("/login")}
              >
                <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
                  <LogOut className="w-4 h-4 text-destructive" />
                </div>
                Logout
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Running Productions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle>Running Productions</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search Here"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">
                  Loading production data...
                </span>
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertDescription>
                  Error loading data: {error}. Make sure backend is running.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference No</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>Consumed Time</TableHead>
                        <TableHead>Production Cost</TableHead>
                        <TableHead>Sale Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredData.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="text-center py-8 text-muted-foreground"
                          >
                            No running productions found. Create one to see it
                            here!
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredData.map((item: any) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">
                              {item.referenceNo || item.id?.substring(0, 8)}
                            </TableCell>
                            <TableCell>
                              {item.product || item.name || "N/A"}
                            </TableCell>
                            <TableCell>
                              {item.startDate
                                ? new Date(item.startDate).toLocaleDateString()
                                : item.createdAt
                                  ? new Date(
                                      item.createdAt,
                                    ).toLocaleDateString()
                                  : "N/A"}
                            </TableCell>
                            <TableCell className="text-xs">
                              {item.consumedTime || "N/A"}
                            </TableCell>
                            <TableCell>
                              {item.productionCost
                                ? `₹${item.productionCost}`
                                : "N/A"}
                            </TableCell>
                            <TableCell>
                              {item.salePrice ? `₹${item.salePrice}` : "N/A"}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {filteredData.length} of {runningProductions.length}{" "}
                    running productions
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      Previous
                    </Button>
                    <Button size="sm">1</Button>
                    <Button variant="outline" size="sm">
                      Next
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Home;
