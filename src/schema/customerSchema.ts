import { isCustomerEmailExists } from "@/module/customer/customer_storage"
import { z } from "zod" 

const customerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Name is required")
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name must not exceed 50 characters"),

    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Enter a valid email address")
        .max(100, "Email must not exceed 100 characters")
        .refine(
            async (email) => {
                const exists =
                    await isCustomerEmailExists(email)

                return !exists
            },
            {
                message: "Customer email already exists",
            },
        ),

    phone: z
        .string()
        .trim()
        .min(1, "Phone is required")
        .regex(/^[0-9]{10}$/, "Phone number must contain exactly 10 digits"),

    address: z
        .string()
        .trim()
        .min(1, "Address is required")
        .min(5, "Address must be at least 5 characters")
        .max(200, "Address must not exceed 200 characters"),

    city: z
        .string()
        .trim()
        .min(1, "City is required")
        .min(2, "City must be at least 2 characters")
        .max(50, "City must not exceed 50 characters"),

    state: z
        .string()
        .trim()
        .min(1, "State is required")
        .min(2, "State must be at least 2 characters")
        .max(50, "State must not exceed 50 characters"),

    postalCode: z
        .string()
        .trim()
        .min(1, "Postal code is required")
})

type CustomerFormValues = z.infer<typeof customerSchema>

export {
    type CustomerFormValues,
    customerSchema
    
}