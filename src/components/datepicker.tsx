"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/button"
import { Calendar } from "@/components/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/popover"
import moment from "moment" 

interface DatePickerProps {
  width?: string; 
  date : any;
  setDate: any
}

export function DatePicker({ width = "280px", date, setDate }: DatePickerProps) {


  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            `w-[${width}] justify-start text-left font-normal`, 
            !date && "text-muted-foreground"
          )}
        >
          <CalendarIcon />
          {moment(date).format("DD-MM-YYYY")} 
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="bg-white"
        />
      </PopoverContent>
    </Popover>
  )
}