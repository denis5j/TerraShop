import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "./components/ui/theme-provider"
import { Toaster } from "./components/ui/toaster"
import { AuthProvider } from "./contexts/AuthContext"
import { CartProvider } from "./contexts/CartContext"
import { Login } from "./pages/Login"
import { Register } from "./pages/Register"
import { ProtectedRoute } from "./components/ProtectedRoute"
import { Layout } from "./components/Layout"
import { HomePage } from "./pages/HomePage"
import { ShopPage } from "./pages/ShopPage"
import { CustomizerPage } from "./pages/CustomizerPage"
import { ProductManagementPage } from "./pages/ProductManagementPage"
import { CustomizerManagementPage } from "./pages/CustomizerManagementPage"
import { CheckoutPage } from "./pages/CheckoutPage"
import { OrderHistoryPage } from "./pages/OrderHistoryPage"
import { OrderDetailsPage } from "./pages/OrderDetailsPage"
import { BlankPage } from "./pages/BlankPage"

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ThemeProvider defaultTheme="light" storageKey="ui-theme">
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<HomePage />} />
                <Route path="shop" element={<ShopPage />} />
                <Route path="customizer" element={<CustomizerPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="orders" element={<OrderHistoryPage />} />
                <Route path="orders/:orderId" element={<OrderDetailsPage />} />
                <Route path="admin/products" element={<ProductManagementPage />} />
                <Route path="admin/customizer" element={<CustomizerManagementPage />} />
              </Route>
              <Route path="*" element={<BlankPage />} />
            </Routes>
          </Router>
          <Toaster />
        </ThemeProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App