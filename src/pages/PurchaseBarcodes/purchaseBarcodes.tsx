import Layout from "@/layout/layout";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/card";
import { Button } from "@/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/table";
import { Eye, FileText } from "lucide-react";
import apiCall from "@/config/apiCall";
import { ColorRing } from "react-loader-spinner";
import { useData } from "@/context/dataContext";
import Barcode from "react-barcode";
import { Link, useNavigate } from "react-router-dom";

const purchaseBarcodes = () => {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { permissions, isSuper } = useData();

  const [barcodes, setBarcodes] = useState([]);
  const [barcodePages, setBarcodePages] = useState([]);
  const [previewPurchase, setPreviewPurchase] = useState(null);

  const purchasePermission = permissions?.find(
    (role) => role?.name === "productPurchase"
  );

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/backend/productPurchase",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code == 200) {
          setLoading(false);
          setPurchases(response.data?.rows);
        }
      } catch (error: any) {
        setLoading(false);
        setError(error.message);
      }
    })();
  }, []);

  const navigateCustomBarcodepage = async (purchase: any) => {
    const response = await apiCall(
      "get",
      `/backend/productpurchase/${purchase.id}`,
      {},
      {},
      { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
    );
    if (response?.code === 200) {
      navigate("/purchase/custom-barcode", {
        state: {
          selectedPurchases: response?.data?.productPurchases,
        },
      });
    }
  };

  const handlePreviewBarcodes = async (purchase: any) => {
    try {
      // Get detailed purchase data with products
      const response = await apiCall(
        "get",
        `/backend/productpurchase/${purchase.id}`,
        {},
        {},
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );

      if (response?.code === 200) {
        const purchaseData = response.data;
        const barcodes = [];

        // Generate barcodes from purchase data
        purchaseData?.productPurchases?.forEach((productPurchase: any) => {
          const product = productPurchase.product;
          const quantity = productPurchase.quantity || 1;
          const sku = productPurchase.sku || product?.sku;

          const variation =
            JSON.parse(productPurchase.variation_ids)?.[0] || null;

          let productDisplayName = product?.title || "Unknown Product";

          const colorTitle = product.productColors?.find(
            (color) => color.id === variation?.color_id
          )?.short_name;

          const sizeTitle = product.productVariations?.find(
            (productVariation) => productVariation.id == variation?.variation_id
          )?.short_name;

          if (colorTitle || sizeTitle) {
            const variantInfo = [];
            if (sizeTitle) variantInfo.push(sizeTitle);
            if (colorTitle) variantInfo.push(colorTitle);
            productDisplayName += `-${variantInfo.join("-")}`;
          }

          if (sku) {
            for (let i = 0; i < quantity; i++) {
              barcodes.push({
                code: sku,
                price: productPurchase.sale_price || product?.sale_price || 0,
                product: productDisplayName,
              });
            }
          }
        });

        // Chunk barcodes into pages of 36 (4 columns × 9 rows)
        const barcodePages = [];
        for (let i = 0; i < barcodes.length; i += 36) {
          barcodePages.push(barcodes.slice(i, i + 36));
        }

        // Create barcode preview HTML
        const barcodeHTML = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Barcodes - Purchase #${purchase.id}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
                background-color: #f5f5f5;
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              }
              .page {
                page-break-after: always;
                margin-bottom: 40px;
              }
              .page:last-child {
                page-break-after: avoid;
              }
              .barcode-container {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 15px;
                margin-top: 20px;
                max-width: 100%;
              }
              .barcode-item {
                background: white;
                padding: 8px;
                border-radius: 4px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              
                width: 100%;
                height: auto;
                max-width: 200px;
              }
              .product-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 10px;
                font-size: 12px;
                font-weight: bold;
                color: #000;
              }
              .product-name {
                flex: 1;
                text-align: left;
                line-height: 1.2;
                font-size: 11px;
                margin-left: 10px;
              }
              .product-price {
                font-size: 12px;
                font-weight: bold;
                margin-right: 10px;
              }
              .barcode-svg {
                width: 100%;
                margin: 5px 0;
                text-align: center;
              }
              .barcode-code {
                text-align: center;
                font-size: 10px;
                font-weight: 700;
                margin-top: 5px;
                letter-spacing: 1px;
              }
              .no-barcodes {
                text-align: center;
                color: #666;
                font-style: italic;
                background: white;
                padding: 40px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              }
              @media print {
                body { background: white; padding: 10px; }
                .barcode-container { gap: 8px; }
                .barcode-item { 
                  box-shadow: none; 
                  border: none;
                  margin-bottom: 5px;
                  page-break-inside: avoid;
                  max-width: none;
                }
                .header { display: none; }
                .page { margin-bottom: 0; }
              }
            </style>
            <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          </head>
          <body>
            <div class="header">
              <h1>Purchase Barcodes</h1>
              <p><strong>Purchase ID:</strong> ${purchase.id}</p>
              <p><strong>Branch:</strong> ${
                purchase?.branch?.title || "N/A"
              }</p>
              <p><strong>Total Barcodes:</strong> ${barcodes.length}</p>
              <p><strong>Pages:</strong> ${barcodePages.length}</p>
              <button class="print-btn">Print</button>
            </div>
            
            ${
              barcodes.length > 0
                ? barcodePages
                    .map(
                      (pageItems, pageIndex) => `
              <div class="page">
                <div class="barcode-container">
                  ${pageItems
                    .map((barcode, itemIndex) => {
                      const globalIndex = pageIndex * 36 + itemIndex;
                      return `
                      <div class="barcode-item">
                        <div class="product-header">
                          <div class="product-name">${barcode.product}</div>
                          <div class="product-price">${barcode.price}</div>
                        </div>
                        <div class="barcode-svg">
                          <svg id="barcode-${globalIndex}"></svg>
                        </div>
                        <div class="barcode-code">${barcode.code}</div>
                      </div>
                    `;
                    })
                    .join("")}
                </div>
              </div>
            `
                    )
                    .join("")
                : `
              <div class="no-barcodes">
                <h3>No Barcodes Available</h3>
                <p>This purchase doesn't have any products with valid SKU/barcode information.</p>
              </div>
            `
            }
              
            <script>
              // Generate barcodes after DOM is loaded
              document.addEventListener('DOMContentLoaded', function() {
                ${barcodes
                  .map(
                    (barcode, index) => `
                  JsBarcode("#barcode-${index}", "${barcode.code}", {
                    format: "CODE128",
                    width: 1.2,
                    height: 40,
                    fontSize: 0,
                    margin: 0,
                    displayValue: false
                  });
                `
                  )
                  .join("")}
              });

              const btn = document.querySelector('.print-btn');
              btn.addEventListener('click', () => {
                window.print();
              })
            </script>
          </body>
          </html>
        `;

        // Open in new tab
        const newWindow = window.open("", "_blank");
        if (newWindow) {
          newWindow.document.write(barcodeHTML);
          newWindow.document.close();
        } else {
          alert("Please allow popups to preview barcodes");
        }
      }
    } catch (error) {
      console.error("Error fetching purchase details:", error);
      alert("Failed to load barcode data");
    }
  };

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Purchase Barcodes
            </h2>
            <Button variant="outline" className="text-primary">
              <Link to="/purchase/custom-barcode">Print Custom barcode</Link>
            </Button>
          </CardHeader>
          <div className="p-4">
            {loading ? (
              error ? (
                <div></div>
              ) : (
                <div className="flex justify-center py-5">
                  <ColorRing
                    visible={true}
                    height="80"
                    width="80"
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
              )
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-center">
                        Preview Barcodes
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchases.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-4">
                          No purchases found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      purchases.map((purchase: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>
                            <div>
                              {purchase?.productPurchases[0]?.product?.title}
                              {purchase?.productPurchases?.map(
                                (productPurchase: any, idx: number) => {
                                  const variation = productPurchase.variation;
                                  const color = productPurchase.color;
                                  if (variation || color) {
                                    return (
                                      <div
                                        key={idx}
                                        className="text-sm text-gray-600 mt-1"
                                      >
                                        {variation?.title && (
                                          <span className="font-bold">
                                            (Size: {variation.title})
                                          </span>
                                        )}
                                        {color?.title && (
                                          <span className="font-bold ml-1">
                                            (Color: {color.title})
                                          </span>
                                        )}
                                      </div>
                                    );
                                  }
                                  return null;
                                }
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{purchase?.branch?.title}</TableCell>
                          <TableCell>
                            {
                              purchase?.productPurchases[0]?.product?.brand
                                .title
                            }
                          </TableCell>
                          <TableCell>
                            {
                              purchase?.productPurchases[0]?.product?.category
                                ?.title
                            }
                          </TableCell>
                          <TableCell>
                            <span
                              className={`p-1 rounded text-white ${
                                purchase?.status === 1
                                  ? "bg-green-500"
                                  : "bg-red-500"
                              }`}
                            >
                              {purchase?.status === 1 ? "active" : "inactive"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="btn-container py-2 flex items-center justify-center">
                              <Button
                                variant="outline"
                                className="rounded-full flex items-center w-[40px] h-[33px] mr-2"
                                onClick={() => handlePreviewBarcodes(purchase)}
                                title="Preview Barcodes"
                              >
                                <Eye
                                  color="blue"
                                  className="!w-[18px] !h-[18px]"
                                />
                              </Button>
                              <Button
                                variant="outline"
                                className="rounded-full flex items-center w-[40px] h-[33px]"
                                onClick={() =>
                                  navigateCustomBarcodepage(purchase)
                                }
                              >
                                <FileText
                                  color="green"
                                  className="!w-[18px] !h-[18px]"
                                />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                {previewPurchase && (
                  <div className="p-6 mt-6 bg-white rounded shadow print-area">
                    <div className="flex justify-between items-center border-b pb-2 mb-4">
                      <div>
                        <h2 className="text-xl font-semibold">
                          Purchase Barcodes
                        </h2>
                        <p>
                          <strong>Purchase ID:</strong> {previewPurchase.id}
                        </p>
                        <p>
                          <strong>Branch:</strong>{" "}
                          {previewPurchase?.branch?.title || "N/A"}
                        </p>
                        <p>
                          <strong>Total Barcodes:</strong> {barcodes.length}
                        </p>
                        <p>
                          <strong>Pages:</strong> {barcodePages.length}
                        </p>
                      </div>
                      <Button onClick={() => window.print()}>🖨️ Print</Button>
                    </div>
                    {barcodePages.map((page, pageIndex) => (
                      <div key={pageIndex} className="mb-8 page">
                        <div className="grid grid-cols-4 gap-4">
                          {page.map((barcode, index) => (
                            <div
                              key={index}
                              className="border rounded p-2 barcode-item"
                            >
                              <div className="text-xs font-bold mb-1">
                                {barcode.product}
                              </div>
                              <Barcode
                                value={barcode.code}
                                format="CODE128"
                                width={1.2}
                                height={40}
                                displayValue={false}
                              />
                              <div className="text-[10px] text-center mt-1">
                                {barcode.code}
                              </div>
                              <div className="text-xs font-semibold text-right">
                                {barcode.price}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default purchaseBarcodes;
