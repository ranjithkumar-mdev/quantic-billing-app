import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { customerSchema, type CustomerFormValues } from "@/schema/customerSchema"
import { useState, type SetStateAction } from "react"
import type React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createCustomer } from "./customer_storage"

interface IProps {
    visible: boolean
    setVisible: React.Dispatch<SetStateAction<boolean>>
}

const CustomerCreate = (props: IProps) => {
    const { visible, setVisible } = props
    const [step, setStep] = useState<number>(1)

    const {
        register,
        handleSubmit,
        trigger,
        getValues,
        reset,
        formState: { errors },
    } = useForm<CustomerFormValues>({
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            address: "",
            city: "",
            state: "",
            postalCode: "",
        },
        reValidateMode: "onBlur",
        mode: "onBlur",
        resolver: zodResolver(customerSchema),
    })

    const handleNext = async () => {
        let isValid = false
        debugger;
        if (step === 1) {
            isValid = await trigger(["name", "email", "phone"])
        }

        if (step === 2) {
            isValid = await trigger([
                "address",
                "city",
                "state",
                "postalCode",
            ])
        }

        if (isValid) {
            setStep((currentStep) => currentStep + 1)
        }
    }

    const handlePrevious = () => {
        if (step > 1) {
            setStep((currentStep) => currentStep - 1)
        }
    }

    const onSubmit = async (data: CustomerFormValues) => {
        console.log("Customer:", data)
        await createCustomer(data)
        reset()
        setStep(1)
        setVisible(false)
    }

    return (
        <Dialog open={visible} onOpenChange={setVisible}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Customer</DialogTitle>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6"
                >
                    {step === 1 && (
                        <div className="space-y-4">
                            <h2 className="font-medium">
                                Personal Information
                            </h2>

                            <div>
                                <Input
                                    placeholder="Name"
                                    {...register("name")}
                                />

                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Input
                                    type="email"
                                    placeholder="Email"
                                    {...register("email")}
                                />

                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Input
                                    placeholder="Phone"
                                    {...register("phone")}
                                />

                                {errors.phone && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.phone.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <h2 className="font-medium">
                                Address Information
                            </h2>

                            <div>
                                <Input
                                    placeholder="Address"
                                    {...register("address")}
                                />

                                {errors.address && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.address.message}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Input
                                        placeholder="City"
                                        {...register("city")}
                                    />

                                    {errors.city && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {errors.city.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Input
                                        placeholder="State"
                                        {...register("state")}
                                    />

                                    {errors.state && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {errors.state.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Input
                                    placeholder="Postal Code"
                                    {...register("postalCode")}
                                />

                                {errors.postalCode && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.postalCode.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}


                    {step === 3 && (
                        <div className="space-y-4">
                            <h2 className="font-medium">
                                Review Customer
                            </h2>

                            <div className="space-y-2 rounded-md border p-4 text-sm">
                                <p>
                                    <strong>Name:</strong> {getValues("name")}
                                </p>

                                <p>
                                    <strong>Email:</strong> {getValues("email")}
                                </p>

                                <p>
                                    <strong>Phone:</strong> {getValues("phone")}
                                </p>

                                <p>
                                    <strong>Address:</strong>{" "}
                                    {getValues("address")}
                                </p>

                                <p>
                                    <strong>City:</strong> {getValues("city")}
                                </p>

                                <p>
                                    <strong>State:</strong> {getValues("state")}
                                </p>

                                <p>
                                    <strong>Postal Code:</strong>{" "}
                                    {getValues("postalCode")}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between">
                        <div>
                            {step > 1 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handlePrevious}
                                >
                                    Previous
                                </Button>
                            )}
                        </div>

                        <div>
                            {step === 3 ? (
                                 <Button type="submit" key={"create_customer"}>
                                    Create Customer
                                </Button>
                            ) : (
                               <Button
                                    type="button"
                                    onClick={handleNext}
                                >
                                    Next
                                </Button>
                            )}
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default CustomerCreate;