import React, { useState, useEffect } from 'react';
import Layout from '@/layout/layout';
import apiCall from '@/config/apiCall';
import { Card, CardHeader } from "@/components/card";
import { Label } from "@/components/label";
import { Button } from "@/components/button";
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectGroup,
    SelectItem,
} from "@/components/select";
import { RotatingLines } from "react-loader-spinner";
import { DatePicker } from "@/components/datepicker";
import { useData } from "@/context/dataContext";


const ReturnReport = () => {
    const [branches, setBranches] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedBranch, setSelectedBranch] = useState("");
    const [selectedUser, setSelectedUser] = useState("");

    const today = new Date();
    const [fromDate, setFromDate] = useState(today);
    const [toDate, setToDate] = useState(today);
    const { branch } = useData();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [reportData, setReportData] = useState([]);
    const [reportLoading, setReportLoading] = useState(false);

    const formatDateForAPI = (date: any) => {
        const localDate = new Date(date);
        const year = localDate.getFullYear();
        const month = String(localDate.getMonth() + 1).padStart(2, "0");
        const day = String(localDate.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const fetchReportData = async () => {
        setReportLoading(true);
        try {
            const response = await apiCall(
                "GET",
                "/backend/refund/report",
                {},
                {
                    from_date: formatDateForAPI(fromDate),
                    to_date: formatDateForAPI(toDate),
                    branch_id: selectedBranch,
                    user_id: selectedUser,
                },
                { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
            );

            if (response.code === 200) {
                setReportData(response.data.rows);
            } else {
                console.error("Unexpected response structure:", response);
            }
        } catch (error) {
            console.error("Failed to fetch report data", error);
        } finally {
            setReportLoading(false);
        }
    };


    useEffect(() => {
        (async () => {
            try {
                setLoading(true);

                const branchResponse = await apiCall(
                    "get",
                    "/backend/branch",
                    {},
                    {},
                    {
                        "x-access-token": JSON.parse(sessionStorage.getItem("token")),
                    }
                );

                const userResponse = await apiCall(
                    "get",
                    "/backend/user",
                    {},
                    {},
                    {
                        "x-access-token": JSON.parse(sessionStorage.getItem("token")),
                    }
                );

                if (branchResponse?.code === 200) {
                    if (branch) {
                        setBranches(
                            branchResponse.data?.rows?.filter(
                                (row: any) => row?.id == branch?.id
                            )
                        );
                    } else {
                        setBranches(branchResponse.data?.rows);
                    }
                    if (userResponse?.code === 200) {
                        setLoading(false);
                        if (branch) {
                            setUsers(
                                userResponse.data?.rows?.filter(
                                    (row: any) => row?.id == branch?.branch_user?.user_id
                                )
                            );
                        } else {
                            setUsers(userResponse.data?.rows);
                        }
                    }
                }
            } catch (error: any) {
                setLoading(false);
                setError(error.message);
            }
        })();
    }, []);

    return (
        <Layout>
            <div className="container">
                <Card>
                    <CardHeader className="border-b border-borderColor p-4">
                        <h2 className="text-2xl font-semibold text-primary">Refund Report</h2>
                    </CardHeader>

                    <div className="p-4 flex flex-wrap gap-4 items-end ">
                        <div className="w-32">
                            <Label>Branch</Label>
                            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select branch" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {branches.map((branch: any) => (
                                            <SelectItem
                                                key={branch.id}
                                                value={branch.id}
                                                className="bg-white w-full hover:bg-black hover:text-white cursor-pointer rounded-md"
                                            >
                                                {branch.title}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="w-36">
                            <Label>User</Label>
                            <Select value={selectedUser} onValueChange={setSelectedUser}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select user" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {users.map((user: any) => (
                                            <SelectItem
                                                key={user.id}
                                                value={user.id}
                                                className="bg-white w-full hover:bg-black hover:text-white cursor-pointer rounded-md"
                                            >
                                                {user.first_name} {user.last_name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="w-32">
                            <Label>From Date</Label>
                            <DatePicker width="128px" date={fromDate} setDate={setFromDate} />
                        </div>

                        <div className="w-32">
                            <Label>To Date</Label>
                            <DatePicker width="128px" date={toDate} setDate={setToDate} />
                        </div>

                        <div>
                            <Button className="bg-primary text-white" onClick={fetchReportData}>
                                Search
                            </Button>
                        </div>
                    </div>

                    <div className="p-4">
                        {reportLoading ? (
                            <div className="flex justify-center items-center">
                                <RotatingLines
                                    strokeColor="grey"
                                    strokeWidth="5"
                                    animationDuration="0.75"
                                    width="50"
                                    visible={true}
                                />
                            </div>
                        ) : reportData?.length === 0 ? (
                            <div className="text-center text-gray-500 mt-10">
                                No reports found
                            </div>
                        ) : (
                            <table className="w-full border-none text-sm text-left">
                                <thead className="border-none">
                                    <tr>
                                        <th className="border-b border-gray-300 px-4 py-2">#</th>
                                        <th className="border-b border-gray-300 px-4 py-2">
                                            Reference No
                                        </th>
                                        <th className="border-b border-gray-300 px-4 py-2">
                                            Order Date
                                        </th>
                                        <th className="border-b border-gray-300 px-4 py-2">
                                            Order Status
                                        </th>
                                        <th className="border-b border-gray-300 px-4 py-2">
                                            Discount Amount
                                        </th>
                                        <th className="border-b border-gray-300 px-4 py-2">
                                            Tax Amount
                                        </th>
                                        <th className="border-b border-gray-300 px-4 py-2">
                                            Total Amount
                                        </th>
                                    </tr>
                                </thead>
                                {/* <tbody>
                                    {reportData?.map((row: any, index) => {
                                        return (
                                            <tr key={row?.id}>
                                                <td className="border-b border-gray-300 px-4 py-2">
                                                    {index + 1}
                                                </td>
                                                <td className="border-b border-gray-300 px-4 py-2">
                                                    {row?.reference_no || "TBC"}
                                                </td>
                                                <td className="border-b border-gray-300 px-4 py-2">
                                                    {row?.order_date}
                                                </td>
                                                <td className="border-b border-gray-300 px-4 py-2">
                                                    {row?.order_status}
                                                </td>
                                                <td className="border-b border-gray-300 px-4 py-2">
                                                    {row?.discount_amount || "--"}
                                                </td>
                                                <td className="border-b border-gray-300 px-4 py-2">
                                                    {parseFloat(row?.tax_amount || 0).toFixed(2)}
                                                </td>
                                                <td className="border-b border-gray-300 px-4 py-2">
                                                    {row?.total_amount}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    <tr className="font-bold bg-gray-100">
                                        <td colSpan={6} className="px-4 py-2 text-right text-lg">
                                            Total Amount:
                                        </td>
                                        <td className="px-4 py-2 text-lg">
                                            {reportData
                                                .reduce(
                                                    (sum, row: any) => sum + parseFloat(row?.total_amount || 0),
                                                    0
                                                )
                                                .toFixed(2)}
                                        </td>
                                    </tr>
                                </tbody> */}
                            </table>
                        )}
                    </div>
                </Card>
            </div>
        </Layout>
    )
}

export default ReturnReport