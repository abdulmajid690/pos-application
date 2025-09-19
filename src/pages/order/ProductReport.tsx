import Layout from '@/layout/layout'
import React, { useEffect, useState } from 'react'
import { Card, CardHeader } from '@/components/card'
import { Label } from '@/components/label'
import { Button } from '@/components/button'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from '@/components/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/table'
import { ColorRing, RotatingLines } from 'react-loader-spinner'
import apiCall from '@/config/apiCall'
import { useData } from '@/context/dataContext'

const ProductReport = () => {
  // State for dropdown data
  const [products, setProducts] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [colors, setColors] = useState([])
  const [variations, setVariations] = useState([])
  
  // State for selected values
  const [selectedProduct, setSelectedProduct] = useState('')
  const [selectedSupplier, setSelectedSupplier] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedVariation, setSelectedVariation] = useState('')
  
  // State for orders and loading
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [orderLoading, setOrderLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { branch } = useData()

  // Fetch all products on component mount
  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await apiCall(
        'get',
        '/backend/product',
        {},
        {},
        { 'x-access-token': JSON.parse(sessionStorage.getItem('token')) }
      )
      if (response?.code === 200) {
        setProducts(response.data?.rows || [])
      }
    } catch (error: any) {
      setError(error.message)
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch suppliers based on selected product
  const fetchSuppliers = async (productId: string) => {
    try {
      setLoading(true)
      const response = await apiCall(
        'get',
        `/backend/supplier/getSupplerByProduct/${productId}`,
        {},
        {},
        { 'x-access-token': JSON.parse(sessionStorage.getItem('token')) }
      )
      if (response?.code === 200) {
        setSuppliers(response.data || [])
      } else {
        // If specific endpoint doesn't exist, fetch all suppliers and filter client-side
        const allSuppliersResponse = await apiCall(
          'get',
          '/backend/supplier',
          {},
          {},
          { 'x-access-token': JSON.parse(sessionStorage.getItem('token')) }
        )
        if (allSuppliersResponse?.code === 200) {
          setSuppliers(allSuppliersResponse.data?.rows || [])
        }
      }
    } catch (error: any) {
      console.error('Failed to fetch suppliers:', error)
      // Fallback to fetch all suppliers
      try {
        const allSuppliersResponse = await apiCall(
          'get',
          '/backend/supplier',
          {},
          {},
          { 'x-access-token': JSON.parse(sessionStorage.getItem('token')) }
        )
        if (allSuppliersResponse?.code === 200) {
          setSuppliers(allSuppliersResponse.data?.rows || [])
        }
      } catch (fallbackError: any) {
        console.error('Failed to fetch suppliers (fallback):', fallbackError)
      }
    } finally {
      setLoading(false)
    }
  }

  // Fetch colors and variations based on selected product and supplier
  const fetchColorsAndVariations = async (productId: string, supplierId: string) => {
    try {
      setLoading(true)
      const response = await apiCall(
        'get',
        `/backend/product/getAllColorAndVariationBysupplierId`,
        {},
        { product_id: productId, supplier_id: supplierId },
        { 'x-access-token': JSON.parse(sessionStorage.getItem('token')) }
      )
      if (response?.code === 200) {
        // Assuming the response contains colors and variations arrays
        setColors(response.data?.colors || [])
        setVariations(response.data?.variations || [])
      } else {
        setColors([])
        setVariations([])
      }
    } catch (error: any) {
      console.error('Failed to fetch colors and variations:', error)
      setColors([])
      setVariations([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch orders based on all selected values
  const fetchOrders = async () => {
    if (!selectedProduct ) {
      alert('Please select product')
      return
    }

    try {
      setOrderLoading(true)
      const response = await apiCall(
        'get',
        '/backend/product/getSupplierVarietyColorTotals',
        {},
        {
          supplier_id: selectedSupplier,
          product_id: selectedProduct,
          variation_id: selectedVariation,
          color_id: selectedColor
        },
        { 'x-access-token': JSON.parse(sessionStorage.getItem('token')) }
      )
      if (response?.code === 200) {
        setOrders(response.data || [])
      } else {
        console.log('Report data not found')
        setOrders([])
      }
    } catch (error: any) {
      console.error('Failed to fetch report:', error)
      setOrders([])
    } finally {
      setOrderLoading(false)
    }
  }

  // Handle product selection
  const handleProductChange = (productId: string) => {
    setSelectedProduct(productId)
    setSelectedSupplier('')
    setSelectedColor('')
    setSelectedVariation('')
    setSuppliers([])
    setColors([])
    setVariations([])
    setOrders([])
    
    if (productId) {
      fetchSuppliers(productId)
    }
  }

  // Handle supplier selection
  const handleSupplierChange = (supplierId: string) => {
    setSelectedSupplier(supplierId)
    setSelectedColor('')
    setSelectedVariation('')
    setColors([])
    setVariations([])
    setOrders([])
    
    if (supplierId && selectedProduct) {
      fetchColorsAndVariations(selectedProduct, supplierId)
    }
  }

  console.log(orders,"orders")


  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="border-b border-borderColor p-4">
            <h2 className="text-2xl font-semibold text-primary">Product Report</h2>
          </CardHeader>

          <div className="p-4 flex flex-wrap gap-4 items-end">
            {/* Product Select */}
            <div className="w-48">
              <Label>Product</Label>
              <Select value={selectedProduct} onValueChange={handleProductChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {products.map((product: any) => (
                      <SelectItem
                        key={product.id}
                        value={product.id.toString()}
                        className="bg-white w-full hover:bg-black hover:text-white cursor-pointer rounded-md"
                      >
                        {product.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Supplier Select */}
            <div className="w-48">
              <Label>Supplier</Label>
              <Select 
                value={selectedSupplier} 
                onValueChange={handleSupplierChange}
                disabled={!selectedProduct || suppliers.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {suppliers.map((supplier: any) => (
                      <SelectItem
                        key={supplier.id}
                        value={supplier.id.toString()}
                        className="bg-white w-full hover:bg-black hover:text-white cursor-pointer rounded-md"
                      >
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Color Select */}
            <div className="w-48">
              <Label>Color</Label>
              <Select 
                value={selectedColor} 
                onValueChange={setSelectedColor}
                disabled={!selectedSupplier || colors.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {colors.map((color: any) => (
                      <SelectItem
                        key={color.id}
                        value={color.id.toString()}
                        className="bg-white w-full hover:bg-black hover:text-white cursor-pointer rounded-md"
                      >
                        {color.name || color.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Variation Select */}
            <div className="w-48">
              <Label>Variation</Label>
              <Select 
                value={selectedVariation} 
                onValueChange={setSelectedVariation}
                disabled={!selectedSupplier || variations.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select variation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {variations.map((variation: any) => (
                      <SelectItem
                        key={variation.id}
                        value={variation.id.toString()}
                        className="bg-white w-full hover:bg-black hover:text-white cursor-pointer rounded-md"
                      >
                        {variation.name || variation.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Fetch Report Button */}
            <div>
              <Button 
                className="bg-primary text-white" 
                onClick={fetchOrders}
                disabled={!selectedProduct}
              >
                Generate Report
              </Button>
            </div>
          </div>

          {/* Loading indicator for dropdowns */}
          {loading && (
            <div className="p-4 flex justify-center">
              <ColorRing
                visible={true}
                height="40"
                width="40"
                ariaLabel="color-ring-loading"
                wrapperStyle={{}}
                wrapperClass="color-ring-wrapper"
                colors={[
                  "#0F172A",
                  "#0F172A",
                  "#0F172A",
                  "#0F172A",
                  "#0F172A",
                ]}
              />
            </div>
          )}

          {/* Orders Table */}
          <div className="p-4">
            {orderLoading ? (
              <div className="flex justify-center items-center">
                <RotatingLines
                  strokeColor="grey"
                  strokeWidth="5"
                  animationDuration="0.75"
                  width="50"
                  visible={true}
                />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center text-gray-500 mt-10">
                {selectedProduct && selectedSupplier && selectedColor && selectedVariation 
                  ? 'No report data found for the selected criteria'
                  : 'Select product, supplier, color, and variation to generate report'
                }
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow >
                    <TableHead className='text-center'>Product</TableHead>
                    <TableHead className='text-center'>Supplier</TableHead>
                    <TableHead className='text-center'>Color</TableHead>
                    <TableHead className='text-center'>Variation</TableHead>
                    <TableHead className='text-center'>Total</TableHead>
                    <TableHead className='text-center'>Total Ordered</TableHead>
                      <TableHead className='text-center'>Total Remaining</TableHead>
                       <TableHead className='text-center'>Total Purchased</TableHead>
                            <TableHead className='text-center'>Total Refunded</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
            {orders.map((item: any, index: number) => {
  console.log(item); // Log the item to the console
  return item?.Product_details?.map((details: any, detailIndex: number) => (
    <TableRow key={`${index}-${detailIndex}`} className='text-center'>
      <TableCell>{item.Product || item.product?.title || '--'}</TableCell>
      <TableCell>{details.supplier || '--'}</TableCell>
      <TableCell>{details.color || '--'}</TableCell>
      <TableCell>{details.variety || '--'}</TableCell>
      <TableCell>{details.total || 0}</TableCell>
      <TableCell>{details.totalOrdered || 0}</TableCell>
      <TableCell>{details.remainQuantity || 0}</TableCell>
            <TableCell>{details.totalPurchased || 0}</TableCell>
      <TableCell>{details.totalRefunded || 0}</TableCell>
    </TableRow>
  ));
})}


                </TableBody>
              </Table>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  )
}

export default ProductReport
