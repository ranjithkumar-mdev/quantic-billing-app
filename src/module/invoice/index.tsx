import { useEffect, useState } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { addInvoice, getInvoicesList, type Invoice } from "./invoice_storage"
import { getCustomersList } from "../customer/customer_storage"

const TAX_RATE_OPTIONS = [0, 5, 10, 18]

const invoiceSchema = z
    .object({
        customerId: z.string().min(1, "Customer is required"),
        invoiceDate: z.string().min(1, "Invoice date is required"),
        dueDate: z.string().min(1, "Due date is required"),
        items: z.array(
            z.object({
                itemName: z.string().min(1, "Item name is required"),
                price: z
                    .number()
                    .min(1, "Price must be greater than 0"),
                taxRate: z.number(),
            }),
        ),
    })
    .refine((data) => data.dueDate >= data.invoiceDate,
        {
            message: "Due date must be after invoice date",
            path: ["dueDate"],
        },
    )

type InvoiceFormValues = z.infer<typeof invoiceSchema>

type CustomerOption = {
    id: string
    label: string
    value: string
}

const DEFAULT_ITEM: InvoiceFormValues["items"][number] = {
    itemName: "",
    price: 0,
    taxRate: 10,
}

const InvoiceList = () => {
    const [customers, setCustomers] = useState<CustomerOption[]>([])
    const [invoices, setInvoices] = useState<Invoice[]>([])

    const {
        control,
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm<InvoiceFormValues>({
        resolver: zodResolver(invoiceSchema),
        mode: "onBlur",
        defaultValues: {
            customerId: "",
            invoiceDate: "",
            dueDate: "",
            items: [DEFAULT_ITEM],
        },
    })

    const { fields, append, remove, } = useFieldArray({
        control,
        name: "items",
    })

    const items = watch("items")

    const subtotal = items.reduce((sum, item) => sum + (item.price || 0), 0)

    const totalTax = items.reduce((sum, item) => sum + (item.price || 0) * ((item.taxRate || 0) / 100), 0)

    const grandTotal = subtotal + totalTax

    const loadInvoiceData = async () => {
        const customerList: CustomerOption[] = await getCustomersList()
        const invoiceList = await getInvoicesList()

        setCustomers(customerList)
        setInvoices(invoiceList)
    }

    useEffect(() => {
        void loadInvoiceData()
    }, [])

    const handleCreateInvoice = async (data: InvoiceFormValues) => {
        const selectedCustomer = customers.find(
            (customer) => customer.value === data.customerId,
        )

        if (!selectedCustomer) {
            return
        }

        const newInvoice: Invoice = {
            id: Date.now().toString(),
            customerId: selectedCustomer.value,
            customerName: selectedCustomer.label,
            invoiceDate: data.invoiceDate,
            dueDate: data.dueDate,
            items: data.items,
            total: grandTotal,
            status: "unpaid",
        }

        await addInvoice(newInvoice)

        const invoiceList = await getInvoicesList()
        setInvoices(invoiceList)

        reset()
    }

    const handleAddItem = () => {
        append({ ...DEFAULT_ITEM })
    }

    return (
        <div className="flex w-full justify-center p-10">
            <div className="w-[60%] rounded-md border p-5 shadow">
                <h1 className="mb-5 text-xl font-bold">
                    Create New Invoice
                </h1>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit(handleCreateInvoice)}>
                    <div>
                        <label>Customer *</label>

                        <Controller
                            name="customerId"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                >
                                    <SelectTrigger className="w-full" onBlur={field.onBlur}>
                                        <SelectValue placeholder="Select customer" />
                                    </SelectTrigger>

                                    <SelectContent>
                                        {customers.map((customer) => (
                                            <SelectItem key={customer.id} value={customer.value}>
                                                {customer.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />

                        {errors.customerId && (
                            <p className="text-sm text-red-500">
                                {errors.customerId.message}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label>Invoice Date *</label>
                            <Input type="date" {...register("invoiceDate")} />
                            {errors.invoiceDate && (
                                <p className="text-sm text-red-500">
                                    {errors.invoiceDate.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label>Due Date *</label>
                            <Input type="date" {...register("dueDate")} />
                            {errors.dueDate && (
                                <p className="text-sm text-red-500">
                                    {errors.dueDate.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <h2 className="mb-2 font-semibold">
                            Items
                        </h2>

                        {fields.map((field, index) => (
                            <div key={field.id} className="mb-2 grid grid-cols-[2fr_1fr_1fr_auto] gap-3 bg-gray-50 p-3">
                                <div>
                                    <label>Item Name *</label>
                                    <Input
                                        placeholder="Service or product name"
                                        {...register(`items.${index}.itemName`,)}
                                    />
                                    {errors.items?.[index]?.itemName && (
                                        <p className="text-xs text-red-500">
                                            {
                                                errors.items[index]?.itemName?.message
                                            }
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label>Price *</label>
                                    <Input
                                        type="number"
                                        {...register(`items.${index}.price`, { valueAsNumber: true, },)}
                                    />
                                    {errors.items?.[index]?.price && (
                                        <p className="text-xs text-red-500">
                                            {
                                                errors.items[index]?.price?.message
                                            }
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label>Tax Rate (%) *</label>

                                    <Controller
                                        name={`items.${index}.taxRate`}
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                value={String(field.value)}
                                                onValueChange={(value) => field.onChange(Number(value))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>

                                                <SelectContent>
                                                    {TAX_RATE_OPTIONS.map((taxRate) => (
                                                        <SelectItem
                                                            key={taxRate}
                                                            value={String(
                                                                taxRate,
                                                            )}
                                                        >
                                                            {taxRate}%
                                                        </SelectItem>
                                                    ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="mt-5 text-red-500"
                                    disabled={fields.length === 1}
                                    onClick={() => remove(index)}
                                >
                                    X
                                </Button>
                            </div>
                        ))}

                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleAddItem}
                        >
                            Add Item
                        </Button>
                    </div>

                    <div className="rounded-md bg-gray-50 p-4">
                        <div className="grid grid-cols-2">
                            <div>
                                <p>Subtotal:</p>
                                <strong>${subtotal.toFixed(2)}</strong>
                            </div>

                            <div>
                                <p>Total Tax:</p>
                                <strong>${totalTax.toFixed(2)}</strong>
                            </div>
                        </div>

                        <hr className="my-3" />

                        <p>Grand Total:</p>
                        <strong className="text-lg">
                            ${grandTotal.toFixed(2)}
                        </strong>
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit">
                            Create Invoice
                        </Button>
                    </div>
                </form>

                <h2 className="mb-3 mt-8 text-xl font-bold">
                    Recent Invoices
                </h2>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Invoice #</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {invoices.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={5}
                                    className="text-center"
                                >
                                    No invoices found
                                </TableCell>
                            </TableRow>
                        ) : (
                            invoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell>
                                        {invoice.id}
                                    </TableCell>

                                    <TableCell>
                                        {invoice.customerName}
                                    </TableCell>

                                    <TableCell>
                                        {invoice.invoiceDate}
                                    </TableCell>

                                    <TableCell>
                                        ${invoice.total.toFixed(2)}
                                    </TableCell>

                                    <TableCell>
                                        <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs">
                                            {invoice.status}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

export default InvoiceList