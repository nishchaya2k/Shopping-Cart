import React, { useState } from "react";

import Input from "../ui/Input";
import TextArea from "../ui/TextArea";
import Button from "../ui/Button";
import FormError from "../ui/FormError";
import ImagePicker from "./ImagePicker";
import useForm from "../../hooks/useForm";
import useCategories from "../../hooks/useCategories";

const EMPTY = {
  title: "",
  description: "",
  category: "",
  price: "",
  compareAtPrice: "",
  stock: "",
};

// A saved product -> form values (numbers become text for the inputs)
const toFormValues = (product) =>
  product
    ? {
        title: product.title,
        description: product.description ?? "",
        category: product.category,
        price: String(product.price),
        compareAtPrice: product.compareAtPrice
          ? String(product.compareAtPrice)
          : "",
        stock: String(product.stock),
      }
    : EMPTY;

/**
 * Add / edit product form. `product` is given when editing.
 * onSubmit(values, imageFile) should save and throw an Error on failure.
 */
const ProductForm = ({ product, onSubmit, submitLabel }) => {
  const { values, onChange } = useForm(toFormValues(product));
  const { categories } = useCategories();
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // Quick checks before calling the server, which checks again
    if (!values.title.trim() || !values.category.trim()) {
      setError("Title and category are required");
      return;
    }
    if (!(Number(values.price) > 0)) {
      setError("Price must be more than 0");
      return;
    }
    if (!product && !imageFile) {
      setError("Please add a product image");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(values, imageFile);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <ImagePicker
        currentUrl={product?.image}
        file={imageFile}
        onPick={(file) => {
          setError("");
          setImageFile(file);
        }}
        onError={setError}
      />

      <Input
        id="title"
        name="title"
        label="Title"
        value={values.title}
        onChange={onChange}
      />
      <TextArea
        id="description"
        name="description"
        label="Description"
        value={values.description}
        onChange={onChange}
      />

      {/* Suggests existing categories; a new one can be typed too */}
      <Input
        id="category"
        name="category"
        label="Category"
        list="category-options"
        placeholder="e.g. women's clothing"
        value={values.category}
        onChange={onChange}
      />
      <datalist id="category-options">
        {categories.map((category) => (
          <option key={category.value} value={category.value} />
        ))}
      </datalist>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input
          id="price"
          name="price"
          label="Price ($)"
          type="number"
          min="0"
          step="0.01"
          value={values.price}
          onChange={onChange}
        />
        <Input
          id="compareAtPrice"
          name="compareAtPrice"
          label="Original price (optional)"
          type="number"
          min="0"
          step="0.01"
          value={values.compareAtPrice}
          onChange={onChange}
        />
        <Input
          id="stock"
          name="stock"
          label="Stock"
          type="number"
          min="0"
          step="1"
          value={values.stock}
          onChange={onChange}
        />
      </div>

      <FormError message={error} />
      <Button type="submit" variant="brand" size="lg" loading={saving}>
        {submitLabel}
      </Button>
    </form>
  );
};

export default ProductForm;
