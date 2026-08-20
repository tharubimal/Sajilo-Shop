import { Button } from "../ui/button";
import { Card, CardContent, CardFooter } from "../ui/card";
import { Label } from "../ui/label";

function AddressCard({
  addressInfo,
  handleDeleteAddress,
  handleEditAddress,
  setCurrentSelectedAddress,
  selectedId,
}) {
  const isSelected =
    selectedId?._id === addressInfo?._id;

  return (
    <Card
      onClick={() =>
        setCurrentSelectedAddress?.(addressInfo)
      }
      className={`cursor-pointer transition-all ${
        isSelected
          ? "border-red-600 border-[3px]"
          : "border-gray-300"
      }`}
    >
      <CardContent className="grid gap-3 p-4">
        <Label>
          Address: {addressInfo?.address}
        </Label>

        <Label>
          City: {addressInfo?.city}
        </Label>

        <Label>
          Pincode: {addressInfo?.pincode}
        </Label>

        <Label>
          Phone: {addressInfo?.phone}
        </Label>

        {addressInfo?.notes && (
          <Label>
            Notes: {addressInfo.notes}
          </Label>
        )}
      </CardContent>

      <CardFooter className="flex justify-between gap-2 p-3">
        <Button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleEditAddress(addressInfo);
          }}
        >
          Edit
        </Button>

        <Button
          type="button"
          variant="destructive"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteAddress(addressInfo);
          }}
        >
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}

export default AddressCard;