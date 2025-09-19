import React, { useState } from "react";
import SalesmanReport from "../salesmanReport/SalesmanReport";
import SupplierReport from "../supplierReport/SupplierReport";
import OrderReport from "../order/OrderReport";
import ProfitLossReport from "../profitLossReport/ProfitLossReport";
import Layout from "@/layout/layout";
import { Button } from "@/components/button";
import { useData } from "@/context/dataContext";

const Reports = () => {
  const [selectedReport, setSelectedReport] = useState(null);
  const { permissions, isSuper } = useData();

  // Helper function to check permissions
  const hasPermission = (reportName) => {
    const permission = permissions?.find((role) => role?.name === reportName);
    return isSuper || (permission && permission.status && permission.permission.read);
  };

  const handleReportChange = (report) => {
    setSelectedReport(report);
  };

  return (
    <Layout>
      <div className="container">
        <h2 className="text-2xl font-semibold text-primary">Reports</h2>
        <div className="p-4 flex space-x-4">
          {hasPermission("Salesman Report") && (
            <Button
              className={`btn ${
                selectedReport === "salesman"
                  ? "text-white bg-secondary hover:bg-secondary"
                  : "text-white"
              }`}
              onClick={() => handleReportChange("salesman")}
            >
              Salesman Report
            </Button>
          )}
          {hasPermission("Supplier Report") && (
            <Button
              className={`btn ${
                selectedReport === "supplier"
                  ? "text-white bg-secondary hover:bg-secondary"
                  : "text-white"
              }`}
              onClick={() => handleReportChange("supplier")}
            >
              Supplier Report
            </Button>
          )}
          {hasPermission("Order Report") && (
            <Button
              className={`btn ${
                selectedReport === "order"
                  ? "text-white bg-secondary hover:bg-secondary"
                  : "text-white"
              }`}
              onClick={() => handleReportChange("order")}
            >
              Order Report
            </Button>
          )}
          {hasPermission("Profit Loss Report") && (
            <Button
              className={`btn ${
                selectedReport === "profitLoss"
                  ? "text-white bg-secondary hover:bg-secondary"
                  : "text-white"
              }`}
              onClick={() => handleReportChange("profitLoss")}
            >
              Profit and Loss Report
            </Button>
          )}
        </div>

        <div className="p-4">
          {selectedReport === "salesman" && hasPermission("Salesman Report") && <SalesmanReport />}
          {selectedReport === "supplier" && hasPermission("Supplier Report") && <SupplierReport />}
          {selectedReport === "order" && hasPermission("Order Report") && <OrderReport />}
          {selectedReport === "profitLoss" && hasPermission("Profit Loss Report") && <ProfitLossReport />}
        </div>
      </div>
    </Layout>
  );
};

export default Reports;