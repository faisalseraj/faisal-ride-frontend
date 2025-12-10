"use client";

import DialogComponent, { MainFooter } from "@/components/Modal/DialogComponent";

import ButtonComponent from "@/components/Buttons/Button";
import { TowCompanyAdditionForm } from "../Forms/TowCompanyAddition";
import { toaster } from "@/components/ui/toaster";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

export const AddNewTowCompany = ({
  afterSubmit,

  setNewRecords,
}: any) => {
  const [formData, setFormData] = useState<any>({
    id:
      Math.random().toString(36)?.substring(2, 10) +
      (Math.floor(Math.random() * 10000000) + 1).toString(36),
  });

  const [id] = useState(); // Ensure _id is available for the mutation
  const [errorField, setErrorField] = useState<any>("");

  const onSubmit = async () => {
    handleAddEmployee();
  };

  const { mutate: handleAddEmployee, isPending } = useMutation({
    mutationFn: async () => {
      setNewRecords((prev: any) => [
        ...prev,
        {
          company: formData,
        },
      ]);
      return "added successfully"; // Simulating successful response
    },
    onSuccess: () => {
      if (afterSubmit) {
        afterSubmit();
      }
      toaster.create({
        title: "Success",
        description: "New Tow Company added successfully:  ",
        type: "success",
        duration: 10000,
      });
    },
    onError: (error) => {
      toaster.create({
        title: "Error",
        description:
          "Something went wrong while adding new tow company :" + error,
        type: "error",
        duration: 10000,
      });
      console.error("Failed to add Cos");
    },
  });

  return (
    <DialogComponent
      size="xl"
      isOpen={true}
      onOpenChange={() => {
        if (isPending) return;

        afterSubmit({});
      }}
      title="Add new TOW company"
    >
      <TowCompanyAdditionForm
        //  key={time}
        formData={formData}
        setFormData={setFormData}
        errorField={errorField}
        setErrorField={setErrorField}
      />

      <MainFooter>
        <ButtonComponent
          className="gradient-btn"
          bg="blue.500 !important"
          onClick={onSubmit}
          isLoading={isPending}
        >
          Add New Tow Company
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
