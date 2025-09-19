import { useState, useMemo, useEffect, useRef } from "react";
// import { RxCross2 } from "react-icons/rx";
import { Checkbox } from "./checkbox";
import imageUrl from "@/config/imageUrl";
import { X } from "lucide-react";
import { useData } from "@/context/dataContext";
import Barcode from "react-barcode";
import { toPng } from "html-to-image";
import toast from "react-hot-toast";

const ProductTable = ({
  singleproduct,
  setSingleProduct,
  purchasedetails,
  setPurchaseDetails,
  unit,
}: any) => {
  const [productWithVariants, setProductWithVariants] = useState({});
  const { barcodes, setBarcodes } = useData();
  const barcodeRefs = useRef([]);
  const rowRefs = useRef({});

  const variants = useMemo(() => {
    if (Object.keys(singleproduct)?.length > 0) {
      return singleproduct.reduce((acc, product) => {
        product?.productVariations?.forEach((variation) => {
          product?.productColors?.forEach((color) => {
            const key = `${product.id}-${variation.id}-${color.id}`;
            const detail_key = `${product.title}-${variation.short_name}-${color.short_name}`;

            acc[key] = {
              detail_key,
              variation_ids: `[{"variation_id": ${variation.id}, "color_id": ${color.id}}]`,
              unit: product?.unit_id,
              unitObj: product?.unit,
              product_id: product.id,
              quantity: product?.quantity ? JSON.parse(product?.quantity) : 1,
              cost_price: product?.cost_price || 0,
              sale_price: product?.sale_price || 0,
              sku: /^\d+-\d+-\d+-\d+$/.test(product?.sku) ? product?.sku : "",
              total_units: product?.quantity
                ? JSON.parse(product?.unit?.operator_value) *
                  JSON.parse(product?.quantity)
                : JSON.parse(product?.unit?.operator_value) * 1,
              net_cost: product?.quantity
                ? JSON.parse(product?.quantity) * (product?.sale_price || 0)
                : 1 * (product?.sale_price || 0),
              status: product?.status,
              file: null,
            };
          });
        });
        return acc;
      }, {});
    }
    return {};
  }, [singleproduct]);

  useEffect(() => {
    setProductWithVariants((prev) => ({
      ...prev,
      ...variants,
    }));
  }, [singleproduct]);

  useEffect(() => {
    let quantityArray = [];
    let barcodeArray = [];
    let obj = Object.values(productWithVariants).map((value: any) => {
      const {
        variation_ids,
        product_id,
        quantity,
        cost_price,
        sale_price,
        sku,
        total_units,
        net_cost,
        file,
        detail_key,
      } = value;

      if (value?.sku != "") {
        quantityArray.push({
          quantity: value?.quantity,
          sku: value?.sku,
          price: value?.sale_price,
          product: detail_key,
        });
      }
      return {
        variation_ids,
        product_id,
        quantity,
        cost_price,
        sale_price,
        sku,
        total_units,
        net_cost,
        file,
        status: value?.status ? 1 : 0,
      };
    });
    for (let i = 0; i < quantityArray?.length; i++) {
      for (let a = 0; a < quantityArray[i].quantity; a++) {
        barcodeArray.push({
          code: quantityArray[i].sku,
          price: quantityArray[i].price,
          product: quantityArray[i].product,
        });
      }
    }

    setBarcodes(barcodeArray);

    if (obj.length > 0) {
      setPurchaseDetails(obj);
    }
  }, [productWithVariants]);

  const handleChange = (key, field, value) => {
    setProductWithVariants((prev) => {
      let updatedQuantity =
        field == "quantity"
          ? value != ""
            ? JSON.parse(value)
            : 0
          : prev[key]?.quantity || 1;

      const updatedSalePrice =
        field == "sale_price"
          ? value != ""
            ? value == 0 || value == "00"
              ? 0
              : JSON.parse(value)
            : 0
          : JSON.parse(prev[key]?.sale_price) || 0;

      const updatedNetCost = updatedQuantity * updatedSalePrice;

      const updatedDetails = {
        ...prev,
        [key]: {
          ...prev[key],
          [field]: value,
          quantity: updatedQuantity,
          sale_price: updatedSalePrice,
          total_units:
            JSON.parse(prev[key].unitObj?.operator_value) * updatedQuantity,
          net_cost: updatedNetCost,
        },
      };

      return updatedDetails;
    });
  };

  const handleGeneratePdf = async () => {
    try {
      const barcodeBase64s = [];
      for (let i = 0; i < barcodes.length; i++) {
        const pngDataUrl = await toPng(barcodeRefs.current[i]);
        barcodeBase64s.push(pngDataUrl);
      }
      const pdfPath = await window.electronAPI.generatePdf(barcodeBase64s);
      alert(`PDF created at: ${pdfPath}`);
    } catch (error) {
      console.error("PDF generation failed:", error);
    }
  };

  const setRef = (key) => (el) => {
    if (el) {
      rowRefs.current[key] = el;
    }
  };

  return (
    <div className="overflow-x-auto p-4">
      <table className="w-full border-collapse border border-gray-300 text-sm text-gray-700">
        <thead>
          <tr className="bg-green-600 text-white">
            <th className="p-2">Product Name</th>
            <th className="p-2">Purchase Quantity</th>
            <th className="p-2">Purchase amount</th>

            <th className="p-2">Sale Price</th>

            <th className="p-2">sku</th>
            <th className="p-2">Total purchase amount</th>
            <th className="p-2">status</th>
            <th className="p-2">file</th>
            <th className="p-2">Delete</th>
          </tr>
        </thead>
        <tbody>
          {singleproduct.map((product) => {
            return product?.productVariations?.map((variation) => {
              return product?.productColors?.map((color) => {
                const key = `${product.id}-${variation.id}-${color.id}`;
                return (
                  <tr key={key} ref={setRef(key)} id={key}>
                    <td className="p-2">
                      {product?.title}
                      <br />
                      <span className="font-bold">
                        (Sizes: {variation?.title})
                      </span>
                      <span className="font-bold">(Color: {color?.title})</span>
                      <br />
                    </td>
                    <td className="p-2 flex items-center mt-[14px]">
                      <input
                        type="number"
                        value={productWithVariants[key]?.quantity || ""}
                        onChange={(e) =>
                          handleChange(key, "quantity", e.target.value)
                        }
                        className="w-12 border p-1 mr-3"
                      />
                      <select
                        className="border p-1 w-20"
                        value={productWithVariants[key]?.unit}
                        // onChange={(e) =>
                        //   handleChange(
                        //     key,
                        //     "unit",
                        //     e.target.options[e.target.selectedIndex].text
                        //   )
                        // }
                      >
                        <option value="" selected disabled>
                          select Type
                        </option>
                        {unit?.map((units, index) => {
                          return (
                            <option key={index} value={units.id}>
                              {units.name}
                            </option>
                          );
                        })}
                      </select>
                    </td>
                    <td className="p-2 text-center">
                      <input
                        type="number"
                        value={productWithVariants[key]?.cost_price || ""}
                        onChange={(e) =>
                          handleChange(key, "cost_price", e.target.value)
                        }
                        className="w-16 border p-1"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <input
                        type="text"
                        value={productWithVariants[key]?.sale_price || ""}
                        onChange={(e) =>
                          handleChange(key, "sale_price", e.target.value)
                        }
                        className="w-16 border p-1"
                      />
                    </td>

                    {/* <td className="p-2 text-center">
                      <input
                        type="text"
                        value={productWithVariants[key]?.sku || ""}
                        onChange={(e) =>
                          handleChange(key, "sku", e.target.value)
                        }
                        className="w-16 border p-1"
                      />
                    </td> */}
                    <td className="p-2 text-center">
                      <input
                        type="text"
                        value={productWithVariants[key]?.sku || ""}
                        onChange={(e) => {
                          const newValue = e.target.value;
                          handleChange(key, "sku", newValue);
                        }}
                        className={`w-28 border p-1`} // Optional: Add a red border if invalid
                        placeholder="Enter SKU"
                      />
                      {/* Optional: Display a message if the SKU is invalid */}
                      {/* {!/^\d+-\d+-\d+-\d+$/.test(
                        productWithVariants[key]?.sku
                      ) &&
                        productWithVariants[key]?.sku && (
                          <p className="text-red-500 text-xs">
                            Invalid SKU format
                          </p>
                        )} */}
                    </td>

                    <td className="p-2 text-center">
                      <input
                        type="text"
                        value={productWithVariants[key]?.net_cost || ""}
                        onChange={(e) =>
                          handleChange(key, "net_cost", e.target.value)
                        }
                        className="w-16 border p-1"
                      />
                    </td>
                    <td className="p-2">
                      <Checkbox
                        checked={productWithVariants[key]?.status || ""}
                        onChange={(e) =>
                          handleChange(
                            key,
                            "status",
                            !productWithVariants[key]?.status
                          )
                        }
                      />
                    </td>
                    <td className="p-2">
                      {product?.file ? (
                        <img
                          src={`${imageUrl}/${product?.file}`}
                          alt="Uploaded"
                          className="w-10 h-10 object-contain rounded shadow-xl shadow-gray-300"
                        />
                      ) : (
                        "No Image"
                      )}
                    </td>
                    <td className="p-2 text-center">
                      <button
                        className="text-red-600 text-lg"
                        onClick={() => {
                          toast.success(
                            `${product?.title} (Sizes: ${variation?.title}) (Color: ${color?.title}) remove in purchase table`,
                            {
                              duration: 3000,
                            }
                          );
                          setProductWithVariants((prev) => {
                            const newDetails = { ...prev };
                            const el = rowRefs.current[key];
                            if (el) {
                              el.remove();
                            }
                            delete newDetails[key];
                            if (Object.keys(newDetails)?.length === 0) {
                              setSingleProduct([]);
                            }
                            return newDetails;
                          });
                        }}
                      >
                        <X />
                      </button>
                    </td>
                  </tr>
                );
              });
            });
          })}
        </tbody>
      </table>
      {/* {barcodes?.length > 0 && (
        <div className="btn-container mt-5 flex justify-end relative">
          <div
            style={{ position: "absolute", top: "-9999px", left: "-9999px" }}
          >
            {barcodes.map((value, index) => (
              <div key={index} ref={(el) => (barcodeRefs.current[index] = el)}>
                <div className="flex justify-between px-4">
                  <span className="text-sm font-bold">{value?.product}</span>
                  <span className="text-sm font-bold">{value?.price}</span>
                </div>
                <Barcode
                  value={value?.code}
                  height={45}
                  fontSize={16}
                  marginTop={-1}
                  marginLeft={15}
                  marginRight={15}
                />
              </div>
            ))}
          </div>
          <button
            className="bg-primary text-[14px] text-white p-2 rounded"
            onClick={handleGeneratePdf}
          >
            Make Print Barcode
          </button>
        </div>
      )} */}
      <div className="my-5 border-t border-gray-300"></div>
    </div>
  );
};

export default ProductTable;
