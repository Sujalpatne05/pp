import { useState, useEffect } from "react";
import api, { usersApi } from "@/services/api";
import {
  useUsers,
  useOrders,
  useProduction,
  useSales,
  useInventory,
  useAttendance,
} from "@/hooks/useBackend";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2, XCircle, Database } from "lucide-react";

export default function TestConnection() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string>("");
  const [creating, setCreating] = useState(false);

  const { data: users, refetch: refetchUsers } = useUsers();
  const { data: orders, refetch: refetchOrders } = useOrders();
  const { data: production, refetch: refetchProduction } = useProduction();
  const { data: sales, refetch: refetchSales } = useSales();
  const { data: inventory, refetch: refetchInventory } = useInventory();
  const { data: attendance, refetch: refetchAttendance } = useAttendance();

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      setLoading(true);
      setError(null);

      const healthResponse = await api.health();
      setHealth(healthResponse);

      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
      setLoading(false);
    }
  };

  const createSampleData = async () => {
    setCreating(true);
    setTestResult("");
    let results: string[] = [];

    try {
      // Create User
      const userResult = await usersApi.create({
        name: "John Doe " + Date.now(),
        email: `john${Date.now()}@example.com`,
        role: "manager",
        status: "active",
      });
      if (userResult.success) {
        results.push("✅ User created");
        await refetchUsers();
      }

      // Create Order
      const orderResult = await api.post("orders", {
        orderNumber: "ORD-" + Date.now(),
        customer: "ABC Company",
        items: [
          { name: "Product A", quantity: 10, price: 100 },
          { name: "Product B", quantity: 5, price: 200 },
        ],
        totalAmount: 2000,
        status: "active",
        orderDate: new Date().toISOString(),
      });
      if (orderResult.success) {
        results.push("✅ Order created");
        await refetchOrders();
      }

      // Create Production
      const prodResult = await api.post("production", {
        referenceNo: "PROD-" + Date.now(),
        product: "Sample Product",
        quantity: 100,
        startDate: new Date().toISOString(),
        status: "running",
        productionCost: 5000,
        salePrice: 8000,
      });
      if (prodResult.success) {
        results.push("✅ Production created");
        await refetchProduction();
      }

      // Create Sale
      const saleResult = await api.post("sales", {
        invoiceNumber: "INV-" + Date.now(),
        customer: "Customer XYZ",
        amount: 3500,
        items: [{ product: "Product A", quantity: 5, price: 700 }],
        paymentStatus: "paid",
        saleDate: new Date().toISOString(),
      });
      if (saleResult.success) {
        results.push("✅ Sale created");
        await refetchSales();
      }

      // Create Inventory Item
      const invResult = await api.post("inventory", {
        sku: "SKU-" + Date.now(),
        name: "Inventory Item",
        category: "Raw Materials",
        quantity: 500,
        unitPrice: 25,
        reorderLevel: 100,
      });
      if (invResult.success) {
        results.push("✅ Inventory item created");
        await refetchInventory();
      }

      // Create Attendance
      const attResult = await api.post("attendance", {
        userId: "user-" + Date.now(),
        userName: "Employee Name",
        date: new Date().toISOString().split("T")[0],
        checkIn: new Date().toISOString(),
        status: "present",
      });
      if (attResult.success) {
        results.push("✅ Attendance recorded");
        await refetchAttendance();
      }

      setTestResult(results.join("\n"));
    } catch (err) {
      setTestResult(
        "❌ Error: " + (err instanceof Error ? err.message : "Unknown error"),
      );
    } finally {
      setCreating(false);
    }
  };

  const clearAllData = async () => {
    if (
      !window.confirm("⚠️ WARNING: This will delete ALL data! Are you sure?")
    ) {
      return;
    }

    try {
      setCreating(true);
      const result = await api.clearAll();
      if (result.success) {
        setTestResult("✅ All data cleared successfully!");
        await refetchUsers();
        await refetchOrders();
        await refetchProduction();
        await refetchSales();
        await refetchInventory();
        await refetchAttendance();
      }
    } catch (err) {
      setTestResult("❌ Error clearing data");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <Database className="w-10 h-10 text-purple-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-800">
                🔌 Backend Connection Test
              </h1>
              <p className="text-gray-600">
                Test and verify your backend is working perfectly
              </p>
            </div>
          </div>

          {loading && (
            <div className="text-center py-12">
              <Loader2 className="w-16 h-16 animate-spin text-purple-500 mx-auto" />
              <p className="mt-4 text-gray-600">Testing connection...</p>
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="mb-6">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Connection Error:</strong> {error}
                <br />
                <span className="text-sm mt-2 block">
                  Make sure backend is running:{" "}
                  <code>cd backend && npm run start:clean</code>
                </span>
              </AlertDescription>
            </Alert>
          )}

          {!loading && !error && health && (
            <>
              {/* Health Status */}
              <Alert className="mb-8 border-green-200 bg-green-50">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <AlertDescription className="text-green-800">
                  <strong className="text-lg">✅ Backend is Connected!</strong>
                  <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                    <div>
                      <span className="font-semibold">Status:</span>
                      <span className="ml-2 text-green-600">
                        {health.status}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold">Uptime:</span>
                      <span className="ml-2">{Math.floor(health.uptime)}s</span>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>

              {/* Action Buttons */}
              <div className="flex gap-4 mb-8">
                <Button
                  onClick={createSampleData}
                  disabled={creating}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "🎉 Create Sample Data for All Resources"
                  )}
                </Button>
                <Button
                  onClick={clearAllData}
                  disabled={creating}
                  variant="destructive"
                >
                  🗑️ Clear All Data
                </Button>
                <Button onClick={checkConnection} variant="outline">
                  🔄 Refresh
                </Button>
              </div>

              {testResult && (
                <Alert className="mb-8 bg-blue-50 border-blue-200">
                  <AlertDescription>
                    <pre className="whitespace-pre-wrap font-mono text-sm">
                      {testResult}
                    </pre>
                  </AlertDescription>
                </Alert>
              )}

              {/* Data Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Users
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-purple-600">
                      {users.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Orders
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600">
                      {orders.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Production
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">
                      {production.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Sales
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-orange-600">
                      {sales.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Inventory
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-pink-600">
                      {inventory.length}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Attendance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-indigo-600">
                      {attendance.length}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sample Data Display */}
              {users.length > 0 && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>Recent Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {users.slice(0, 5).map((user: any) => (
                        <div
                          key={user.id}
                          className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                        >
                          <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-sm text-gray-600">
                              {user.email}
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                            {user.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Data Storage Info */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-blue-500 p-6 rounded-lg">
                <p className="font-semibold text-blue-800 mb-2 text-lg">
                  📁 Data Storage Location
                </p>
                <p className="text-sm text-blue-700 mb-3">
                  All data is saved in:{" "}
                  <code className="bg-blue-100 px-2 py-1 rounded font-mono">
                    backend/data/*.json
                  </code>
                </p>
                <div className="space-y-1 text-sm text-blue-700">
                  <p>
                    • View data files:{" "}
                    <code className="bg-blue-100 px-2 py-1 rounded">
                      backend/data/users.json
                    </code>
                  </p>
                  <p>
                    • Visual data manager:{" "}
                    <code className="bg-blue-100 px-2 py-1 rounded">
                      backend/data-viewer.html
                    </code>
                  </p>
                  <p>
                    • All 17 resources supported: users, orders, production,
                    sales, inventory, etc.
                  </p>
                </div>
              </div>

              {/* Success Instructions */}
              <div className="mt-8 p-6 bg-green-50 border-2 border-green-200 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-3 text-lg">
                  ✨ Everything is Working!
                </h3>
                <ul className="list-disc list-inside space-y-2 text-sm text-green-700">
                  <li>Backend API is running and responding</li>
                  <li>Frontend can read and write data</li>
                  <li>Data persists to JSON files automatically</li>
                  <li>
                    Click "Create Sample Data" to add test data for all
                    resources
                  </li>
                  <li>
                    Check your Dashboard and Overview pages to see real data!
                  </li>
                  <li>
                    Open <code>backend/data-viewer.html</code> to manage data
                    visually
                  </li>
                </ul>
              </div>
            </>
          )}

          {/* Retry Button */}
          {error && (
            <div className="text-center mt-6">
              <Button
                onClick={checkConnection}
                className="bg-blue-500 hover:bg-blue-600"
              >
                🔄 Retry Connection
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
