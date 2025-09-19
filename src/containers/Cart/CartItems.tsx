import { Button } from "@/components/button";
import { Input } from "@/components/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/table";
import { useData } from "@/context/dataContext";
import { Plus, Minus } from "lucide-react";
import { useEffect } from "react";

const CartItems = ({ cart, handleDecrease, handleIncrease }: any) => {

   const {
  
      user,
      setUser
    }: any = useData();

    useEffect(()=> {
        const getUser  = JSON.parse(sessionStorage.getItem("user"));
        setUser(getUser)
    },[])

  return (
    <div className="p-4 sm:p-6">
      <div className="overflow-x-auto">
        <Table className="min-w-full text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]">#</TableHead>
              <TableHead>Product</TableHead>
              <TableHead className="w-[160px] text-center">Quantity</TableHead>
              <TableHead className="w-[70px]">Unit</TableHead>
              <TableHead className="w-[100px]">Price</TableHead>
              <TableHead className="w-[100px] text-right">Sub Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cart && cart.length > 0 ? (
              cart.map((item: any, index: number) => {
                return (
                  <TableRow key={item?.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      <div className="whitespace-normal break-words">
                        {item?.title}: {item?.color?.title}:{" "}
                        {item?.variation?.title}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          size="sm"
                          className="bg-red-500 hover:bg-red-600 text-white p-1"
                          onClick={() => handleDecrease(item?.id)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Input
                          className="w-[40px] text-center text-sm"
                          value={item?.quantity}
                          readOnly
                        />
                        <Button
                          size="sm"
                          className="bg-blue-500 hover:bg-blue-600 text-white p-1"
                          onClick={() => handleIncrease(item?.id)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input
                        className="w-[70px] text-center text-sm"
                        value={item?.units * item?.quantity}
                        readOnly
                      />
                    </TableCell>
                    <TableCell>{user?.business?.currency} {" "} {item?.sale_price}</TableCell>
                    <TableCell className="text-right">
                      {user?.business?.currency} {" "} {(item?.sale_price * item?.quantity).toFixed(2)}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-4 text-base font-semibold"
                >
                  No Products Found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default CartItems;
