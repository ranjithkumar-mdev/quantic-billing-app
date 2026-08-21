import { Navigate, Route, Routes } from "react-router"
import CustomerList from "./module/customer"
import InvoiceList from "./module/invoice"

const AppRouter = () => {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/customers/list" replace />} />
            <Route path="/customers/list" element={<CustomerList />} />
            <Route path="/invoice/list" element={<InvoiceList />} />
        </Routes>
    )
}

export default AppRouter