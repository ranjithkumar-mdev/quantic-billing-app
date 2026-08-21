import localforage from "localforage"

export interface InvoiceItem {
    itemName: string
    price: number
    taxRate: number
}

export interface Invoice {
    id: string
    customerId: string
    customerName: string
    invoiceDate: string
    dueDate: string
    items: InvoiceItem[]
    total: number
    status: "paid" | "unpaid"
}

const INVOICE_KEY = "invoices"

export const getInvoicesList = async (): Promise<Invoice[]> => {
    return (await localforage.getItem<Invoice[]>(INVOICE_KEY)) || []
}

export const addInvoice = async (invoice: Invoice) => {
    const invoices = await getInvoicesList()

    invoices.push(invoice)

    await localforage.setItem(INVOICE_KEY, invoices)
}