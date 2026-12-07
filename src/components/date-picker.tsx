"use client";

import { format, parse } from "date-fns";
import { LucideCalendar } from "lucide-react";
import { startTransition, useEffect, useImperativeHandle, useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { _undefined } from "zod/v4/core";


export type imperativeHandleFromDatePicker ={
  reset: () => void;
};

type DatePickerProps = {
  id: string;
  name: string;
  defaultValue?: string | undefined;
  imperativeHandleRef?: React.Ref<imperativeHandleFromDatePicker>;
};

// Static reference date so parse() doesn't call new Date() during prerender
const REFERENCE_DATE = new Date(0);


const DatePicker = ({ 
        id,
        name,
        imperativeHandleRef,
        defaultValue }: DatePickerProps) => {

    const [date, setDate] = useState<Date | undefined>(
            defaultValue ? parse(defaultValue, "yyyy-MM-dd", REFERENCE_DATE) : undefined
    );

    const [open, setOpen] = useState(false);

    useEffect(() => {
    if (!defaultValue) {
      startTransition(() => {
        setDate(new Date());
      });
    }
  }, [defaultValue]);

    useImperativeHandle(imperativeHandleRef, () => ({
      reset: () => setDate(new Date()),
    }));

    // Format sent to the server action / database
    const submitValue = date ? format(date, "yyyy-MM-dd") : "";
    // Format shown to the user in the UI
    const displayValue = date ? format(date, "dd/MM/yyyy") : "Pick a date";

    const handleSelect = (selectedDate: Date | undefined) => {
      setDate(selectedDate);
      setOpen(false);
    };

    //   const formattedStringDate = date ? format(date, "yyyy-MM-dd") : "";

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger id={id} 
                        render={
                              <Button
                                type="button"
                                variant="outline"
                                className="w-full justify-start text-left font-normal"
                              />
                            }    >

            <LucideCalendar className="mr-2 h-4 w-4" />
            {displayValue}
            <input type="hidden" name={name} value={submitValue} />
      
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    );
};

export { DatePicker };