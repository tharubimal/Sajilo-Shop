import { useEffect, useState } from "react";
import CommonForm from "../common/form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { addressFormControls } from "@/config";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewAddress,
  deleteAddress,
  editaAddress,
  fetchAllAddresses,
} from "@/store/shop/address-slice";
import AddressCard from "./address-card";
import { useToast } from "../ui/use-toast";

const initialAddressFormData = {
  address: "",
  city: "",
  phone: "",
  pincode: "",
  notes: "",
};

function Address({
  setCurrentSelectedAddress,
  selectedId,
}) {
  const [formData, setFormData] = useState(
    initialAddressFormData
  );

  const [currentEditedId, setCurrentEditedId] =
    useState(null);

  const dispatch = useDispatch();

  const { user } = useSelector(
    (state) => state.auth
  );

  const {
    addressList = [],
    isLoading = false,
  } = useSelector(
    (state) => state.shopAddress
  );

  const { toast } = useToast();

  // =====================================================
  // FETCH ADDRESSES
  // =====================================================

  useEffect(() => {
    if (!user?.id) return;

    dispatch(fetchAllAddresses(user.id));
  }, [dispatch, user?.id]);

  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    setFormData(initialAddressFormData);
    setCurrentEditedId(null);
  };

  // =====================================================
  // FORM VALIDATION
  // =====================================================

  const isFormValid = () => {
    const requiredFields = [
      "address",
      "city",
      "phone",
      "pincode",
    ];

    return requiredFields.every(
      (field) =>
        typeof formData[field] === "string" &&
        formData[field].trim() !== ""
    );
  };

  // =====================================================
  // ADD / EDIT ADDRESS
  // =====================================================

  const handleManageAddress = async (event) => {
    event.preventDefault();

    if (!user?.id) {
      toast({
        title: "Please login first",
        description:
          "You need to be logged in to manage addresses.",
        variant: "destructive",
      });

      return;
    }

    // ---------------------------------------------
    // Maximum 3 addresses
    // ---------------------------------------------

    if (
      addressList.length >= 3 &&
      currentEditedId === null
    ) {
      resetForm();

      toast({
        title: "Address limit reached",
        description:
          "You can add a maximum of 3 addresses.",
        variant: "destructive",
      });

      return;
    }

    try {
      // ===========================================
      // EDIT EXISTING ADDRESS
      // ===========================================

      if (currentEditedId !== null) {
        const result = await dispatch(
          editaAddress({
            userId: user.id,
            addressId: currentEditedId,
            formData: {
              address: formData.address.trim(),
              city: formData.city.trim(),
              phone: formData.phone.trim(),
              pincode: formData.pincode.trim(),
              notes: formData.notes.trim(),
            },
          })
        );

        if (
          result?.payload?.success
        ) {
          await dispatch(
            fetchAllAddresses(user.id)
          );

          resetForm();

          toast({
            title:
              "Address updated successfully",
          });
        } else {
          toast({
            title: "Failed to update address",
            description:
              result?.payload?.message ||
              "Something went wrong.",
            variant: "destructive",
          });
        }

        return;
      }

      // ===========================================
      // ADD NEW ADDRESS
      // ===========================================

      const result = await dispatch(
        addNewAddress({
          userId: user.id,
          address: formData.address.trim(),
          city: formData.city.trim(),
          phone: formData.phone.trim(),
          pincode: formData.pincode.trim(),
          notes: formData.notes.trim(),
        })
      );

      if (
        result?.payload?.success
      ) {
        await dispatch(
          fetchAllAddresses(user.id)
        );

        resetForm();

        toast({
          title:
            "Address added successfully",
        });
      } else {
        toast({
          title: "Failed to add address",
          description:
            result?.payload?.message ||
            "Something went wrong.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(
        "Manage address error:",
        error
      );

      toast({
        title: "Something went wrong",
        description:
          "Unable to save the address.",
        variant: "destructive",
      });
    }
  };

  // =====================================================
  // DELETE ADDRESS
  // =====================================================

  const handleDeleteAddress = async (
    currentAddress
  ) => {
    if (!user?.id || !currentAddress?._id) {
      return;
    }

    try {
      const result = await dispatch(
        deleteAddress({
          userId: user.id,
          addressId: currentAddress._id,
        })
      );

      if (
        result?.payload?.success
      ) {
        // If the deleted address was selected
        // for checkout, clear the selection.
        if (
          selectedId === currentAddress._id
        ) {
          setCurrentSelectedAddress(null);
        }

        await dispatch(
          fetchAllAddresses(user.id)
        );

        // If user was editing this address,
        // reset the form.
        if (
          currentEditedId ===
          currentAddress._id
        ) {
          resetForm();
        }

        toast({
          title:
            "Address deleted successfully",
        });
      } else {
        toast({
          title: "Failed to delete address",
          description:
            result?.payload?.message ||
            "Something went wrong.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(
        "Delete address error:",
        error
      );

      toast({
        title: "Something went wrong",
        description:
          "Unable to delete the address.",
        variant: "destructive",
      });
    }
  };

  // =====================================================
  // EDIT ADDRESS
  // =====================================================

  const handleEditAddress = (
    currentAddress
  ) => {
    if (!currentAddress?._id) {
      return;
    }

    setCurrentEditedId(
      currentAddress._id
    );

    setFormData({
      address:
        currentAddress.address || "",
      city:
        currentAddress.city || "",
      phone:
        currentAddress.phone || "",
      pincode:
        currentAddress.pincode || "",
      notes:
        currentAddress.notes || "",
    });

    // Scroll to the form
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth",
    });
  };

  // =====================================================
  // CANCEL EDIT
  // =====================================================

  const handleCancelEdit = () => {
    resetForm();
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <Card>
      {/* ================================================
          SAVED ADDRESSES
      ================================================= */}

      <div className="mb-5 grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
        {addressList.length > 0 ? (
          addressList.map(
            (singleAddressItem) => (
              <AddressCard
                key={singleAddressItem._id}
                selectedId={selectedId}
                handleDeleteAddress={
                  handleDeleteAddress
                }
                addressInfo={
                  singleAddressItem
                }
                handleEditAddress={
                  handleEditAddress
                }
                setCurrentSelectedAddress={
                  setCurrentSelectedAddress
                }
              />
            )
          )
        ) : (
          <div className="col-span-full py-6 text-center text-sm text-muted-foreground">
            No saved addresses yet.
          </div>
        )}
      </div>

      {/* ================================================
          ADDRESS FORM
      ================================================= */}

      <CardHeader>
        <CardTitle>
          {currentEditedId !== null
            ? "Edit Address"
            : "Add New Address"}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <CommonForm
          formControls={addressFormControls}
          formData={formData}
          setFormData={setFormData}
          buttonText={
            currentEditedId !== null
              ? "Update Address"
              : "Add Address"
          }
          onSubmit={
            handleManageAddress
          }
          isBtnDisabled={
            !isFormValid() ||
            isLoading ||
            !user?.id
          }
        />

        {/* Cancel editing */}

        {currentEditedId !== null && (
          <button
            type="button"
            onClick={handleCancelEdit}
            disabled={isLoading}
            className="w-full rounded-md border px-4 py-2 text-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel Editing
          </button>
        )}
      </CardContent>
    </Card>
  );
}

export default Address;