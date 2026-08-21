import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCallback, useEffect, useState } from "react";
import CustomerCreate from "./CustomerCreate";
import { getCustomers, type Customer } from "./customer_storage";

const CustomerList = () => {
    const [createModal, setCreateModal] = useState(false)
    const [customers, setCustomers] = useState<Customer[]>([])

    const loadCustomers = useCallback(async () => {
        try {
            const data = await getCustomers()

            setCustomers(data)
        } catch (error) {
            console.error("Failed to load customers:", error)
        }
    }, [])

    useEffect(() => {
        loadCustomers()
    }, [loadCustomers, createModal])


    return (
        <div className="w-full p-10 flex flex-col gap-3">
            <div className="flex justify-between">
                <h1 className="text-xl font-bold flex-1 text-black">
                    Customers
                </h1>
                <div className="flex-1 flex justify-end">
                    <Button size={"sm"} variant={"default"} onClick={() => { setCreateModal(true) }}>Create Customer</Button>
                </div>
                {createModal && <CustomerCreate visible={createModal} setVisible={setCreateModal} />}
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>City</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {customers.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={6}
                                className="text-center p-3"
                            >
                                No customers found
                            </TableCell>
                        </TableRow>
                    ) : (
                        customers.map((customer) => (
                            <TableRow key={customer.id}>
                                <TableCell>
                                    {customer.name}
                                </TableCell>

                                <TableCell>
                                    {customer.email}
                                </TableCell>

                                <TableCell>
                                    {customer.phone}
                                </TableCell>

                                <TableCell>
                                    {customer.city}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}

export default CustomerList;