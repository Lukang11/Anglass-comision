import logo from "./logo.svg";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar.jsx";
import CommisionTable from "./Components/CommisionTable/CommisionTable.jsx";
import CreateOrder from "./Pages/CreateOrder";

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<CommisionTable />} />
          <Route path="/create-order" element={<CreateOrder />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
