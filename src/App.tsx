import './App.css'
import { Button } from "@/components/ui/button"
import AppRouter from './AppRouter'
import { useNavigate } from 'react-router'


function App() {

const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-gray-100 p-10 w-full">
        <div className='w-full flex justify-between'>
          <h1 className="text-3xl font-bold text-blue-600">
            Quantic Billing App
          </h1>
          <div className='flex gap-1'>
            <Button variant={'outline'} onClick={() => { navigate("/customers/list")} } className={"cursor-pointer"}>Customer</Button>
            <Button variant={"outline"} onClick={() => { navigate("/invoice/list")} } className={"cursor-pointer"}>Invoice</Button>
          </div>
        </div>
  
      <AppRouter />
    </div>
  )
}

export default App
