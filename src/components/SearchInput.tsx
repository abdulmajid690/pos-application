import { useEffect, useState, useMemo } from "react";
import ProductTable from "./ProductTable";
import { Search } from "lucide-react";

const SearchInput = ({
  onSearch,
  label,
  type,
  options,
  productId,
  setProductId,
  purchasedetails,
  setPurchaseDetails,
  selectedPurchaseDetails,
  discount,
  unit,
}: any) => {
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [singleproduct, setSingleProduct] = useState([]);

  const handleSearch = (e: any) => {
    setQuery(e.target.value);
    if (onSearch) {
      onSearch(e.target.value);
    }
  };

  const handleSelect = (index) => {
    const selectedProduct = filtered[index];
    // let
    setSingleProduct((products) => [
      ...products,
      {
        ...selectedProduct,
        status: selectedProduct?.status == 1 ? true : false,
      },
    ]);
    setQuery("");
    setFiltered([]);
  };
  // console.log('productId', productId)

  useEffect(() => {
    if (query) {
      let filteredProducts = [];

      if (singleproduct?.length > 0) {
        filteredProducts = productId?.filter(
          (product) =>
            product?.title.toLowerCase().includes(query.toLowerCase()) &&
            !singleproduct?.some((selected) => selected.id === product.id)
        );
      } else {
        filteredProducts = productId?.filter((product) =>
          product?.title.toLowerCase().includes(query.toLowerCase())
        );
      }
      setFiltered(filteredProducts);
    }
  }, [query]);

  useEffect(() => {
    if (selectedPurchaseDetails?.length > 0 && type == "update") {
      let products = [];
      selectedPurchaseDetails?.forEach((selected) => {
        let parseIds = JSON.parse(selected?.variation_ids);
        let obj = {
          ...selected?.product,
          sale_price: selected?.sale_price,
          cost_price: selected?.cost_price,
          quantity: selected?.quantity,
          sku: selected?.sku,
          productVariations: selected.product.productVariations.filter(
            (variation) =>
              parseIds.some((id) => id.variation_id == variation.id)
          ),
          productColors: selected.product.productColors.filter((color) =>
            parseIds.some((id) => id.color_id == color.id)
          ),
          status: selected?.status == 1 ? true : false,
        };
        products.push(obj);
      });
      setSingleProduct([...products]);
    }
  }, [selectedPurchaseDetails]);


  // const variant = useMemo(() => {
  //   if (Object.keys(singleproduct)?.length > 0) {
  //     return singleproduct.reduce((acc, product) => {
  //       product?.productVariations?.forEach((variation) => {
  //         product?.productColors?.forEach((color) => {
  //           const key = `${product.id}-${variation.id}-${color.id}`;
  //           const detail_key = `${product.title}-${variation.short_name}-${color.short_name}`;

  //           acc[key] = {
  //             detail_key,
  //             variation_ids: `[{"variation_id": ${variation.id}, "color_id": ${color.id}}]`,
  //             unit: product?.unit_id,
  //             unitObj: product?.unit,
  //             product_id: product.id,
  //             quantity: product?.quantity ? JSON.parse(product?.quantity) : 1,
  //             cost_price: product?.cost_price || 0,
  //             sale_price: product?.sale_price || 0,
  //             sku: /^\d+-\d+-\d+-\d+$/.test(product?.sku) ? product?.sku : "",
  //             total_units: product?.quantity
  //               ? JSON.parse(product?.unit?.operator_value) *
  //               JSON.parse(product?.quantity)
  //               : JSON.parse(product?.unit?.operator_value) * 1,
  //             net_cost: product?.quantity
  //               ? JSON.parse(product?.quantity) * (product?.sale_price || 0)
  //               : 1 * (product?.sale_price || 0),
  //             status: product?.status,
  //             file: null,
  //           };
  //         });
  //       });
  //       return acc;
  //     }, {});
  //   }
  //   return {};
  // }, [singleproduct])

  // // console.log('purchasedetails', purchasedetails);
  // console.log('singleproduct', singleproduct);

  return (
    <>
      <div className="relative">
        <label className="text-gray-700 font-medium">{label}</label>
        <input
          type="text"
          placeholder="Search..."
          value={query}
          options={options}
          productId={productId}
          onChange={handleSearch}
          className="w-full p-2 pl-10 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Search className="w-5 h-5 text-gray-400 absolute top-9 left-2" />
      </div>
      {filtered.length > 0 && (
        <ul className="mt-2 border border-gray-300 rounded-md bg-white shadow-md max-h-60 overflow-y-auto">
          {filtered.map((product, index) => (
            <li
              key={product.id}
              className="p-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => handleSelect(index)}
            >
              {product.title}
            </li>
          ))}
        </ul>
      )}
      {Object.keys(singleproduct)?.length > 0 && (
        <ProductTable
          singleproduct={singleproduct}
          setSingleProduct={setSingleProduct}
          purchasedetails={purchasedetails}
          discount={discount}
          unit={unit}
          setPurchaseDetails={setPurchaseDetails}
        />
      )}
    </>
  );
};

export default SearchInput;
