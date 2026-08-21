import type { CustomerFormValues } from "@/schema/customerSchema"
import localforage from "localforage"

export interface Customer extends CustomerFormValues {
    id: string
}


const customerStore = localforage.createInstance({
    name: "invoice-app",
    storeName: "customers",
})

export const createCustomer = async (data: CustomerFormValues): Promise<Customer> => {
    const customer: Customer = {
        ...data,
        id: crypto.randomUUID(),
    }

    await customerStore.setItem(customer.id, customer)

    return customer
}

export const getCustomers = async (): Promise<Customer[]> => {
    const customers: Customer[] = []

    await customerStore.iterate<Customer, void>((customer) => {
        customers.push(customer)
    })

    return customers
}

export const isCustomerEmailExists = async (email: string): Promise<boolean> => {

    let exists = false

    await customerStore.iterate<Customer, void>((customer) => {
        if (customer.email.trim().toLowerCase() === email) {
            exists = true
        }
    })

    return exists
}

export const getCustomersList = async (): Promise<{label: string, value: string, id: string }[]> => {
    const customers = await getCustomers();
    return customers.reduce((acc: {label: string, value: string, id: string }[], curr: Customer) => {
        return [...acc, {label: curr.name, value: curr.name, id: curr.id}]
     }, [])
}