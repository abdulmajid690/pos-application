

import { useEffect } from 'react';
import banner from '../../assets/banner2.png'
import logo from '../../assets/logo.png';
import { useData } from '../../context/dataContext';
import Otp from "./Otp";

export default function Pin() {


    const { handleGetPermissions } = useData();

    useEffect(() => {
        handleGetPermissions()
    }, [])

    return (
        <div className="w-screen h-screen grid sm:grid-cols-12 gap-3 ">
            <div className="h-full bg-white-500 sm:col-span-6 sm:block hidden">
                <img className="h-full" src={banner} />
            </div >
            <div className="h-full sm:col-span-6 flex flex-col justify-center items-center">

                <div className="sm:w-[350px] flex flex-col justify-center items-center  ">
                    <img src={logo} />
                    {/* PIN SECTION STARTED */}

                    <div className="">
                        {/* <div className="flex justify-between w-full mb-4">
                            {pin.map((digit, index) => (
                                <div
                                    key={index}
                                    className="mx-1 border-b-4 border-[#DFDFDF] bg-primary w-14 h-14 flex items-center justify-center"
                                >
                                    <input
                                        type="text"
                                        className="w-full text-center bg-transparent  border-none text-white font-bold text-2xl outline-none"
                                        maxLength={1}
                                        value={digit}
                                        readOnly
                                    />
                                </div>
                            ))}
                        </div> */}
                        <Otp />
                    </div>

                    {/* PIN SECTION ENDED */}


                </div>
                <div className="mt-5">
                    <a href="#"><b>Terms of Service | </b></a> <a href="#"><b>Privacy Policy | </b></a> <a href="#"><b>Developers API's | </b></a> <a href="#"><b>Contact us </b></a>
                </div>

                <div className="mt-1">
                    <p>© 2011-2025 Point of Sale, LLC. All Rights Reserved.</p>
                </div>

                <div className="mt-1">
                    <p className="text-primary font-bold">Design & Development by Binary Ops Pvt Ltd</p>
                </div>
            </div>
        </div >
    );
}
