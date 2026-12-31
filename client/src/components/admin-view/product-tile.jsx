import { Button } from "../ui/button";
import { Card, CardContent, CardFooter } from "../ui/card";

function formatStockMap(stockMap) {
  if (!stockMap || typeof stockMap !== "object") return "";

  return Object.entries(stockMap)
    .map(([option, stock]) => `${option}:${stock}`)
    .join(", ");
}

function formatVariants(variants) {
  if (!Array.isArray(variants)) return "";

  return variants
    .map((variant) => `${variant.size}|${variant.color}:${variant.stock}`)
    .join(", ");
}

function AdminProductTile({
  product,
  setFormData,
  setOpenCreateProductsDialog,
  setCurrentEditedId,
  handleDelete,
}) {
  return (
    <Card className="w-full max-w-sm mx-auto">
      <div>
        <div className="relative">
          <img
            src={product?.image}
            alt={product?.title}
            className="w-full h-[300px] object-cover rounded-t-lg"
          />
        </div>
        <CardContent>
          <h2 className="text-xl font-bold mb-2 mt-2">{product?.title}</h2>
          <p className="text-sm text-muted-foreground">
            Stock: {product?.totalStock ?? 0}
            {product?.sizes?.length
              ? ` | Sizes: ${product.sizes.join(", ")}`
              : product?.size
                ? ` | Size: ${product.size}`
                : ""}
            {product?.colors?.length
              ? ` | Colors: ${product.colors.join(", ")}`
              : product?.color
                ? ` | Color: ${product.color}`
                : ""}
          </p>
          <div className="flex justify-between items-center mb-2">
            <span
              className={`${
                product?.salePrice > 0 ? "line-through" : ""
              } text-lg font-semibold text-primary`}
            >
              RS .{product?.price}
            </span>
            {product?.salePrice > 0 ? (
              <span className="text-lg font-bold">
                RS .{product?.salePrice}
              </span>
            ) : null}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center">
          <Button
            onClick={() => {
              setOpenCreateProductsDialog(true);
              setCurrentEditedId(product?._id);
              setFormData({
                ...product,
                sizes: product?.sizes?.join(", ") || product?.size || "",
                colors: product?.colors?.join(", ") || product?.color || "",
                sizeStock: formatStockMap(product?.sizeStock),
                colorStock: formatStockMap(product?.colorStock),
                variants: formatVariants(product?.variants),
              });
            }}
          >
            Edit
          </Button>
          <Button onClick={() => handleDelete(product?._id)}>Delete</Button>
        </CardFooter>
      </div>
    </Card>
  );
}

export default AdminProductTile;
