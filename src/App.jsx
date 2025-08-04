import { BrowserRouter as Router, Routes, Route } from "react-router";
import AppBar from "./components/AppBar";
import { Toaster } from "sonner";

// import all the pages
import HomePage from "./pages/HomePage";
import ExpensePage from "./pages/ExpensePage";
import CategoriesPage from "./pages/CategoriesPage";
import AddExpensePage from "./pages/AddExpensePage";

function App() {
  return (
    <Router>
      <AppBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/expense" element={<ExpensePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/add" element={<AddExpensePage />} />
      </Routes>
      <Toaster richColors position="bottom-right" 
        toastOptions={{
          classNames: {
            success: "bg-green-600 text-white",
            error: "bg-red-600 text-white",
            info: "bg-blue-600 text-white",
            warning: "bg-yellow-600 text-black",
          },
        }} /> 
    </Router>
  ); //hoho toaster ada warna
}

export default App;
